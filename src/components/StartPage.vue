<template>
  <div class="page start-page">
    <div class="card">
      <h1>🧹 房间清洁整理</h1>
      <p>
        欢迎来到房间清洁整理小游戏！<br>
        在这里，你将扮演一位勤劳的小管家，<br>
        完成各种清洁任务，让房间焕然一新！<br><br>
        <strong>游戏玩法：</strong><br>
        • 点击清理垃圾和污渍<br>
        • 拖动物品到正确位置<br>
        • 完成所有任务即可通关
      </p>
      <div class="button-group">
        <button class="btn btn-primary" @click="startGame">开始游戏</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from '../stores/gameStore'

const gameStore = useGameStore()

function startGame() {
  gameStore.setPage('levelSelect')
}
</script>

<style scoped>
.start-page {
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

.button-group {
  display: flex;
  justify-content: center;
  margin-top: 10px;
}
</style>
