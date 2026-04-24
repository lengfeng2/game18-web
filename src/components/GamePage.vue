<template>
  <div class="game-page">
    <div class="hud-overlay" v-if="!gameStore.isPaused">
      <div class="hud-top-row">
        <div class="hud-left-section">
          <div class="hud-item time">
            ⏱️ {{ gameStore.formatTime(gameStore.gameTime) }}
          </div>
          <div class="hud-item score">
            💰 {{ gameStore.score }}分
          </div>
        </div>
        
        <div class="hud-progress-section">
          <div class="progress-label">任务进度</div>
          <div class="progress-wrapper">
            <div class="progress-bar">
              <div class="progress-fill" :style="{ width: gameStore.progress + '%' }"></div>
            </div>
            <span class="progress-value">{{ gameStore.progress }}%</span>
          </div>
        </div>
        
        <div class="hud-right-section">
          <button class="hud-btn hint" @click="handleHintClick">💡 提示</button>
          <button class="hud-btn pause" @click="handlePauseClick">⏸️ 暂停</button>
        </div>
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
          <button class="btn btn-primary" @click="handlePauseClick">继续游戏</button>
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

function handleHintClick() {
  console.log('提示按钮被点击')
  gameStore.useHint()
}

function handlePauseClick() {
  console.log('暂停按钮被点击')
  gameStore.togglePause()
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
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
}

.hud-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  pointer-events: none;
}

.hud-top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.3), transparent);
  pointer-events: none;
}

.hud-left-section,
.hud-right-section {
  display: flex;
  gap: 10px;
  pointer-events: auto;
}

.hud-progress-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 180px;
  pointer-events: none;
}

.progress-label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.progress-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.hud-item {
  background: rgba(255, 255, 255, 0.95);
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
  pointer-events: auto;
}

.hud-item.time {
  color: #667eea;
}

.hud-item.score {
  color: #764ba2;
}

.hud-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.2s ease;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
  pointer-events: auto;
}

.hud-btn.hint {
  background: linear-gradient(135deg, #ffd700 0%, #ffaa00 100%);
  color: #333;
}

.hud-btn.hint:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(255, 215, 0, 0.4);
}

.hud-btn.hint:active {
  transform: translateY(0);
}

.hud-btn.pause {
  background: rgba(255, 255, 255, 0.95);
  color: #333;
  border: 2px solid #e0e0e0;
}

.hud-btn.pause:hover {
  background: #f0f0f0;
  transform: translateY(-1px);
}

.hud-btn.pause:active {
  transform: translateY(0);
}

.progress-bar {
  flex: 1;
  height: 16px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.2);
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  transition: width 0.3s ease;
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(102, 126, 234, 0.5);
}

.progress-value {
  font-size: 13px;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  min-width: 36px;
  text-align: center;
}

.hint-toast {
  position: fixed;
  top: 80px;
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

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 20px;
  padding: 40px;
  max-width: 400px;
  width: 90%;
  text-align: center;
  animation: modalIn 0.3s ease;
}

@keyframes modalIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.modal-buttons {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 20px;
}

.toast {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.85);
  color: white;
  padding: 15px 30px;
  border-radius: 10px;
  font-size: 18px;
  font-weight: 600;
  z-index: 2000;
  animation: toastIn 0.3s ease;
}

@keyframes toastIn {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.8);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}
</style>
