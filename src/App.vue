<template>
  <div id="app">
    <StartPage v-if="gameStore.currentPage === 'start'" />
    <LevelSelectPage v-else-if="gameStore.currentPage === 'levelSelect'" />
    <GamePage v-else-if="gameStore.currentPage === 'game'" />
    <ResultPage v-else-if="gameStore.currentPage === 'result'" />
  </div>
</template>

<script setup lang="ts">
import { useGameStore } from './stores/gameStore'
import StartPage from './components/StartPage.vue'
import LevelSelectPage from './components/LevelSelectPage.vue'
import GamePage from './components/GamePage.vue'
import ResultPage from './components/ResultPage.vue'

const gameStore = useGameStore()
</script>
