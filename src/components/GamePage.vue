<template>
  <div class="game-page">
    <div class="hud-top" v-if="!gameStore.isPaused">
      <div class="hud-left">
        <div class="hud-item">
          ⏱️ {{ gameStore.formatTime(gameStore.gameTime) }}
        </div>
        <div class="hud-item">
          💰 {{ gameStore.score }}分
        </div>
      </div>
      <div class="hud-right">
        <button class="hud-btn hint" @click="gameStore.useHint">💡 提示</button>
        <button class="hud-btn pause" @click="gameStore.togglePause">⏸️ 暂停</button>
      </div>
    </div>
    <div class="hud-bottom" v-if="!gameStore.isPaused">
      <div class="progress-container">
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: gameStore.progress + '%' }"></div>
        </div>
        <span class="progress-text">进度: {{ gameStore.progress }}%</span>
      </div>
    </div>
    
    <div ref="gameContainer" class="game-container"></div>
    
    <div v-if="gameStore.showHint" class="hint-toast">
      💡 {{ gameStore.currentHint }}
    </div>
    
    <div v-if="gameStore.showErrorFeedback" class="error-feedback">
      ❌ {{ gameStore.errorMessage }}
    </div>
    
    <div v-if="gameStore.showToast" class="toast">
      {{ gameStore.toastMessage }}
    </div>
    
    <div v-if="gameStore.isPaused" class="modal-overlay">
      <div class="modal">
        <h2>⏸️ 游戏暂停</h2>
        <div class="modal-buttons">
          <button class="btn btn-primary" @click="gameStore.togglePause">继续游戏</button>
          <button class="btn btn-secondary" @click="restartGame">重新开始</button>
          <button class="btn btn-secondary" @click="goToLevelSelect">返回关卡</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { GameEngine } from '../game/GameEngine'

const gameStore = useGameStore()
const gameContainer = ref<HTMLElement | null>(null)
let gameEngine: GameEngine | null = null
let timerInterval: number | null = null

onMounted(() => {
  if (gameContainer.value) {
    gameEngine = new GameEngine(gameContainer.value)
    gameEngine.init(gameStore.tasks, (taskId: string) => {
      gameStore.completeTask(taskId)
    }, (message: string) => {
      gameStore.showError(message)
    })
  }
  
  startTimer()
  
  watch(() => gameStore.isPaused, (isPaused) => {
    if (gameEngine) {
      gameEngine.setPaused(isPaused)
    }
  })
  
  watch(() => gameStore.tasks, (newTasks) => {
    if (gameEngine) {
      gameEngine.updateTasks(newTasks)
    }
  }, { deep: true })
})

onUnmounted(() => {
  if (gameEngine) {
    gameEngine.destroy()
  }
  if (timerInterval) {
    clearInterval(timerInterval)
  }
})

function startTimer() {
  timerInterval = window.setInterval(() => {
    if (!gameStore.isPaused) {
      gameStore.startTimer()
    }
  }, 1000)
}

function restartGame() {
  gameStore.restartGame()
}

function goToLevelSelect() {
  gameStore.togglePause()
  gameStore.setPage('levelSelect')
}
</script>

<style scoped>
.game-page {
  width: 100%;
  height: 100%;
  position: relative;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.game-container {
  width: 100%;
  height: 100%;
}

.hud-top {
  position: absolute;
  top: 20px;
  left: 20px;
  right: 20px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  z-index: 100;
  pointer-events: none;
}

.hud-left {
  display: flex;
  gap: 10px;
  pointer-events: auto;
}

.hud-right {
  display: flex;
  gap: 10px;
  pointer-events: auto;
}

.hud-bottom {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 100;
  pointer-events: none;
}

.progress-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: rgba(255, 255, 255, 0.9);
  padding: 10px 30px;
  border-radius: 15px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.progress-container .progress-bar {
  width: 200px;
  height: 12px;
  margin: 0;
}

.progress-text {
  font-size: 12px;
  color: #666;
  margin-top: 5px;
  font-weight: 600;
}

.hint-toast {
  position: fixed;
  top: 100px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #ffd700 0%, #ffaa00 100%);
  color: #333;
  padding: 15px 30px;
  border-radius: 10px;
  font-size: 18px;
  font-weight: 600;
  z-index: 2000;
  animation: slideDown 0.3s ease;
  box-shadow: 0 4px 15px rgba(255, 215, 0, 0.4);
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.error-feedback {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%);
  color: white;
  padding: 20px 40px;
  border-radius: 15px;
  font-size: 20px;
  font-weight: 600;
  z-index: 2000;
  animation: shake 0.5s ease;
  box-shadow: 0 4px 15px rgba(255, 107, 107, 0.4);
}

@keyframes shake {
  0%, 100% { transform: translate(-50%, -50%); }
  25% { transform: translate(-50%, -50%) translateX(-10px); }
  75% { transform: translate(-50%, -50%) translateX(10px); }
}

.modal-buttons {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 20px;
}
</style>
