<template>
  <div class="page result-page">
    <div class="card result-card">
      <h1>🎉 关卡完成！</h1>
      
      <div class="level-info">
        <h2>{{ gameStore.currentLevel?.name }}</h2>
      </div>
      
      <div class="stars-container">
        <span v-for="i in 3" :key="i" :class="['star', i <= gameStore.stars ? 'filled' : 'empty']">★</span>
      </div>
      
      <div class="result-details">
        <div class="result-item">
          <span class="label">⏱️ 用时:</span>
          <span class="value">{{ gameStore.formatTime(gameStore.gameTime) }}</span>
        </div>
        <div class="result-item">
          <span class="label">💰 得分:</span>
          <span class="value">{{ gameStore.score }}分</span>
        </div>
        <div class="result-item" v-if="gameStore.errors > 0">
          <span class="label">❌ 错误次数:</span>
          <span class="value">{{ gameStore.errors }}次</span>
        </div>
        <div class="result-item" v-if="gameStore.hintsUsed > 0">
          <span class="label">💡 使用提示:</span>
          <span class="value">{{ gameStore.hintsUsed }}次</span>
        </div>
      </div>
      
      <div class="evaluation">
        <p v-if="gameStore.stars === 3">🏆 完美通关！你真是个清洁小能手！</p>
        <p v-else-if="gameStore.stars === 2">👍 做得很好！再接再厉可以做得更快哦！</p>
        <p v-else>💪 完成了！下次尝试减少错误和时间来获得更多星星！</p>
      </div>
      
      <div class="button-group">
        <button class="btn btn-primary" @click="playAgain">再玩一次</button>
        <button class="btn btn-secondary" @click="goToLevelSelect">选择关卡</button>
        <button class="btn btn-secondary" @click="nextLevel" v-if="hasNextLevel">下一关</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'

const gameStore = useGameStore()

const hasNextLevel = computed(() => {
  return gameStore.currentLevelId < gameStore.levels.length
})

function playAgain() {
  gameStore.restartGame()
}

function goToLevelSelect() {
  gameStore.setPage('levelSelect')
}

function nextLevel() {
  if (hasNextLevel.value) {
    gameStore.selectLevel(gameStore.currentLevelId + 1)
  }
}
</script>

<style scoped>
.result-page {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
}

.result-card {
  animation: scaleIn 0.5s ease;
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.level-info {
  text-align: center;
  margin-bottom: 20px;
}

.level-info h2 {
  font-size: 24px;
  color: #666;
}

.stars-container {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin: 20px 0;
}

.stars-container .star {
  font-size: 50px;
  transition: all 0.3s ease;
}

.stars-container .star.filled {
  color: #ffd700;
  text-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
  animation: starPop 0.5s ease;
}

.stars-container .star.empty {
  color: #ccc;
}

@keyframes starPop {
  0% {
    transform: scale(0);
  }
  50% {
    transform: scale(1.3);
  }
  100% {
    transform: scale(1);
  }
}

.result-details {
  background: #f8f9fa;
  border-radius: 15px;
  padding: 20px;
  margin: 20px 0;
}

.result-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #e0e0e0;
}

.result-item:last-child {
  border-bottom: none;
}

.result-item .label {
  font-size: 16px;
  color: #666;
}

.result-item .value {
  font-size: 18px;
  font-weight: 700;
  color: #333;
}

.evaluation {
  text-align: center;
  margin: 20px 0;
}

.evaluation p {
  font-size: 18px;
  color: #666;
  margin: 0;
}

.button-group {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 20px;
}
</style>
