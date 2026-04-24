<template>
  <div class="page level-select-page">
    <div class="card">
      <h1>🎮 选择关卡</h1>
      <p>选择一个关卡开始你的清洁之旅！</p>
      
      <div class="level-grid">
        <div 
          v-for="level in gameStore.levels" 
          :key="level.id"
          :class="['level-item', { locked: !level.unlocked }]"
          @click="selectLevel(level)"
        >
          <div class="level-number">{{ level.unlocked ? level.id : '🔒' }}</div>
          <div class="level-name">{{ level.name }}</div>
          <div class="level-stars" v-if="level.completed">
            <span v-for="i in 3" :key="i" :class="['star', i <= level.stars ? 'filled' : 'empty']">★</span>
          </div>
        </div>
      </div>
      
      <button class="btn btn-secondary" @click="goBack">返回</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '../stores/gameStore'
import type { Level } from '../stores/gameStore'

const gameStore = useGameStore()

function selectLevel(level: Level) {
  if (level.unlocked) {
    gameStore.selectLevel(level.id)
  }
}

function goBack() {
  gameStore.setPage('start')
}
</script>

<style scoped>
.level-select-page {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
}

.card {
  animation: fadeInUp 0.6s ease;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.level-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

.level-item {
  aspect-ratio: 1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 15px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  color: white;
  padding: 10px;
}

.level-item:hover:not(.locked) {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.5);
}

.level-item.locked {
  background: #ccc;
  cursor: not-allowed;
}

.level-number {
  font-size: 32px;
  font-weight: 700;
}

.level-name {
  font-size: 12px;
  margin-top: 5px;
  text-align: center;
}

.level-stars {
  margin-top: 5px;
}

.level-stars .star {
  font-size: 14px;
}

.level-stars .star.filled {
  color: #ffd700;
}

.level-stars .star.empty {
  color: rgba(255, 255, 255, 0.5);
}
</style>
