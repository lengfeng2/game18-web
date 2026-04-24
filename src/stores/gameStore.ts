import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Task {
  id: string
  type: 'trash' | 'drag' | 'stain' | 'vacuum' | 'furniture' | 'decor'
  name: string
  completed: boolean
  position: { x: number; y: number }
  targetPosition?: { x: number; y: number }
  size?: { width: number; height: number }
  icon?: string
  color?: string
}

export interface Level {
  id: number
  name: string
  description: string
  tasks: Task[]
  unlocked: boolean
  completed: boolean
  stars: number
  bestTime: number
  bestScore: number
}

const createDefaultLevels = (): Level[] => [
  {
    id: 1,
    name: '卧室整理',
    description: '整理你的卧室，让它焕然一新！',
    unlocked: true,
    completed: false,
    stars: 0,
    bestTime: 0,
    bestScore: 0,
    tasks: [
      { id: 't1', type: 'trash', name: '纸团', completed: false, position: { x: 150, y: 300 }, size: { width: 40, height: 40 }, icon: '📄', color: '#ffffff' },
      { id: 't2', type: 'trash', name: '香蕉皮', completed: false, position: { x: 600, y: 400 }, size: { width: 50, height: 40 }, icon: '🍌', color: '#FFE135' },
      { id: 'd1', type: 'drag', name: '书本', completed: false, position: { x: 300, y: 200 }, targetPosition: { x: 700, y: 150 }, size: { width: 60, height: 40 }, icon: '📚', color: '#8B4513' },
      { id: 'd2', type: 'drag', name: '衣服', completed: false, position: { x: 500, y: 350 }, targetPosition: { x: 200, y: 100 }, size: { width: 50, height: 60 }, icon: '👕', color: '#87CEEB' },
      { id: 's1', type: 'stain', name: '污渍', completed: false, position: { x: 400, y: 450 }, size: { width: 80, height: 60 }, icon: '💧', color: '#8B4513' },
      { id: 'v1', type: 'vacuum', name: '灰尘', completed: false, position: { x: 250, y: 500 }, size: { width: 100, height: 50 }, icon: '✨', color: '#D3D3D3' },
      { id: 'f1', type: 'furniture', name: '椅子', completed: false, position: { x: 450, y: 250 }, targetPosition: { x: 100, y: 350 }, size: { width: 60, height: 70 }, icon: '🪑', color: '#A0522D' },
      { id: 'de1', type: 'decor', name: '相框', completed: false, position: { x: 650, y: 100 }, targetPosition: { x: 350, y: 80 }, size: { width: 50, height: 40 }, icon: '🖼️', color: '#DEB887' },
    ]
  },
  {
    id: 2,
    name: '客厅大扫除',
    description: '客厅太乱了，快来整理一下！',
    unlocked: false,
    completed: false,
    stars: 0,
    bestTime: 0,
    bestScore: 0,
    tasks: [
      { id: 't1', type: 'trash', name: '易拉罐', completed: false, position: { x: 200, y: 280 }, size: { width: 35, height: 50 }, icon: '🥤', color: '#C0C0C0' },
      { id: 't2', type: 'trash', name: '塑料袋', completed: false, position: { x: 550, y: 380 }, size: { width: 45, height: 35 }, icon: '🛍️', color: '#FFA500' },
      { id: 't3', type: 'trash', name: '纸巾', completed: false, position: { x: 380, y: 450 }, size: { width: 40, height: 40 }, icon: '🧻', color: '#FFFFFF' },
      { id: 'd1', type: 'drag', name: '遥控器', completed: false, position: { x: 420, y: 220 }, targetPosition: { x: 180, y: 200 }, size: { width: 50, height: 25 }, icon: '📺', color: '#333333' },
      { id: 'd2', type: 'drag', name: '抱枕', completed: false, position: { x: 600, y: 300 }, targetPosition: { x: 280, y: 280 }, size: { width: 60, height: 50 }, icon: '🛋️', color: '#FFB6C1' },
      { id: 'd3', type: 'drag', name: '杂志', completed: false, position: { x: 500, y: 150 }, targetPosition: { x: 120, y: 180 }, size: { width: 55, height: 45 }, icon: '📖', color: '#4169E1' },
      { id: 's1', type: 'stain', name: '咖啡渍', completed: false, position: { x: 300, y: 400 }, size: { width: 70, height: 55 }, icon: '☕', color: '#654321' },
      { id: 's2', type: 'stain', name: '果汁渍', completed: false, position: { x: 650, y: 480 }, size: { width: 60, height: 50 }, icon: '🍹', color: '#FF6347' },
      { id: 'v1', type: 'vacuum', name: '地毯灰尘', completed: false, position: { x: 400, y: 520 }, size: { width: 120, height: 60 }, icon: '🧹', color: '#D3D3D3' },
      { id: 'f1', type: 'furniture', name: '茶几', completed: false, position: { x: 200, y: 350 }, targetPosition: { x: 350, y: 350 }, size: { width: 80, height: 60 }, icon: '🪴', color: '#8B4513' },
      { id: 'de1', type: 'decor', name: '花瓶', completed: false, position: { x: 550, y: 120 }, targetPosition: { x: 700, y: 100 }, size: { width: 40, height: 50 }, icon: '🌺', color: '#FF69B4' },
      { id: 'de2', type: 'decor', name: '时钟', completed: false, position: { x: 150, y: 80 }, targetPosition: { x: 500, y: 60 }, size: { width: 50, height: 50 }, icon: '🕐', color: '#FFD700' },
    ]
  },
  {
    id: 3,
    name: '厨房清理',
    description: '厨房脏乱差，急需清理！',
    unlocked: false,
    completed: false,
    stars: 0,
    bestTime: 0,
    bestScore: 0,
    tasks: [
      { id: 't1', type: 'trash', name: '蛋壳', completed: false, position: { x: 180, y: 320 }, size: { width: 40, height: 35 }, icon: '🥚', color: '#FFF8DC' },
      { id: 't2', type: 'trash', name: '烂菜叶', completed: false, position: { x: 520, y: 420 }, size: { width: 45, height: 40 }, icon: '🥬', color: '#228B22' },
      { id: 't3', type: 'trash', name: '罐头', completed: false, position: { x: 680, y: 300 }, size: { width: 35, height: 50 }, icon: '🥫', color: '#CD853F' },
      { id: 't4', type: 'trash', name: '骨头', completed: false, position: { x: 350, y: 480 }, size: { width: 50, height: 30 }, icon: '🍖', color: '#DEB887' },
      { id: 'd1', type: 'drag', name: '盘子', completed: false, position: { x: 450, y: 250 }, targetPosition: { x: 200, y: 220 }, size: { width: 55, height: 20 }, icon: '🍽️', color: '#FFFFFF' },
      { id: 'd2', type: 'drag', name: '杯子', completed: false, position: { x: 580, y: 180 }, targetPosition: { x: 150, y: 150 }, size: { width: 35, height: 45 }, icon: '🥛', color: '#87CEFA' },
      { id: 'd3', type: 'drag', name: '刀具', completed: false, position: { x: 300, y: 350 }, targetPosition: { x: 600, y: 180 }, size: { width: 45, height: 15 }, icon: '🔪', color: '#C0C0C0' },
      { id: 's1', type: 'stain', name: '油污', completed: false, position: { x: 400, y: 380 }, size: { width: 90, height: 70 }, icon: '🧴', color: '#8B4513' },
      { id: 's2', type: 'stain', name: '水渍', completed: false, position: { x: 250, y: 450 }, size: { width: 75, height: 60 }, icon: '💦', color: '#4682B4' },
      { id: 'v1', type: 'vacuum', name: '地面垃圾', completed: false, position: { x: 550, y: 520 }, size: { width: 110, height: 55 }, icon: '🗑️', color: '#696969' },
      { id: 'f1', type: 'furniture', name: '餐凳', completed: false, position: { x: 150, y: 400 }, targetPosition: { x: 350, y: 400 }, size: { width: 50, height: 65 }, icon: '🪑', color: '#8B4513' },
      { id: 'de1', type: 'decor', name: '绿植', completed: false, position: { x: 650, y: 80 }, targetPosition: { x: 100, y: 80 }, size: { width: 45, height: 55 }, icon: '🌿', color: '#32CD32' },
    ]
  }
]

export const useGameStore = defineStore('game', () => {
  const currentPage = ref<'start' | 'levelSelect' | 'game' | 'result'>('start')
  const currentLevelId = ref<number>(1)
  const levels = ref<Level[]>(createDefaultLevels())
  const isPaused = ref<boolean>(false)
  const gameTime = ref<number>(0)
  const score = ref<number>(0)
  const tasks = ref<Task[]>([])
  const errors = ref<number>(0)
  const hintsUsed = ref<number>(0)
  const showHint = ref<boolean>(false)
  const currentHint = ref<string>('')
  const showErrorFeedback = ref<boolean>(false)
  const errorMessage = ref<string>('')
  const showToast = ref<boolean>(false)
  const toastMessage = ref<string>('')

  const currentLevel = computed(() => {
    return levels.value.find(l => l.id === currentLevelId.value)
  })

  const progress = computed(() => {
    if (tasks.value.length === 0) return 0
    const completed = tasks.value.filter(t => t.completed).length
    return Math.round((completed / tasks.value.length) * 100)
  })

  const allTasksCompleted = computed(() => {
    return tasks.value.length > 0 && tasks.value.every(t => t.completed)
  })

  const stars = computed(() => {
    const baseStars = 1
    const timeBonus = gameTime.value < 120 ? 1 : 0
    const errorBonus = errors.value < 3 ? 1 : 0
    return Math.min(3, baseStars + timeBonus + errorBonus)
  })

  function setPage(page: 'start' | 'levelSelect' | 'game' | 'result') {
    currentPage.value = page
  }

  function selectLevel(levelId: number) {
    const level = levels.value.find(l => l.id === levelId)
    if (level && level.unlocked) {
      currentLevelId.value = levelId
      setPage('game')
      initGame()
    }
  }

  function initGame() {
    if (currentLevel.value) {
      tasks.value = JSON.parse(JSON.stringify(currentLevel.value.tasks))
    }
    gameTime.value = 0
    score.value = 0
    errors.value = 0
    hintsUsed.value = 0
    isPaused.value = false
    showHint.value = false
    showErrorFeedback.value = false
    showToast.value = false
  }

  function startTimer() {
    if (!isPaused.value) {
      gameTime.value++
    }
  }

  function togglePause() {
    isPaused.value = !isPaused.value
  }

  function completeTask(taskId: string) {
    const task = tasks.value.find(t => t.id === taskId)
    if (task && !task.completed) {
      task.completed = true
      score.value += 100
      showToastMessage(`${task.name} 完成！+100分`)
      
      if (allTasksCompleted.value) {
        finishGame()
      }
    }
  }

  function addError() {
    errors.value++
    score.value = Math.max(0, score.value - 10)
  }

  function useHint() {
    const incompleteTask = tasks.value.find(t => !t.completed)
    if (incompleteTask) {
      hintsUsed.value++
      showHint.value = true
      currentHint.value = getHintForTask(incompleteTask)
      setTimeout(() => {
        showHint.value = false
      }, 5000)
    }
  }

  function getHintForTask(task: Task): string {
    switch (task.type) {
      case 'trash':
        return `点击 ${task.name} 把它扔进垃圾桶！`
      case 'drag':
        return `把 ${task.name} 拖到指定位置！`
      case 'stain':
        return `点击 ${task.name} 进行擦拭！`
      case 'vacuum':
        return `点击 ${task.name} 用吸尘器清理！`
      case 'furniture':
        return `拖动 ${task.name} 到正确位置！`
      case 'decor':
        return `把 ${task.name} 放到合适的位置装饰房间！`
      default:
        return '继续完成任务！'
    }
  }

  function showError(message: string) {
    showErrorFeedback.value = true
    errorMessage.value = message
    addError()
    setTimeout(() => {
      showErrorFeedback.value = false
    }, 2000)
  }

  function showToastMessage(message: string) {
    showToast.value = true
    toastMessage.value = message
    setTimeout(() => {
      showToast.value = false
    }, 2000)
  }

  function finishGame() {
    if (currentLevel.value) {
      currentLevel.value.completed = true
      currentLevel.value.stars = Math.max(currentLevel.value.stars, stars.value)
      currentLevel.value.bestTime = currentLevel.value.bestTime === 0 || gameTime.value < currentLevel.value.bestTime 
        ? gameTime.value 
        : currentLevel.value.bestTime
      currentLevel.value.bestScore = Math.max(currentLevel.value.bestScore, score.value)
      
      const nextLevel = levels.value.find(l => l.id === currentLevelId.value + 1)
      if (nextLevel) {
        nextLevel.unlocked = true
      }
    }
    
    setPage('result')
  }

  function restartGame() {
    initGame()
    setPage('game')
  }

  function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return {
    currentPage,
    currentLevelId,
    levels,
    isPaused,
    gameTime,
    score,
    tasks,
    errors,
    hintsUsed,
    showHint,
    currentHint,
    showErrorFeedback,
    errorMessage,
    showToast,
    toastMessage,
    currentLevel,
    progress,
    allTasksCompleted,
    stars,
    setPage,
    selectLevel,
    initGame,
    startTimer,
    togglePause,
    completeTask,
    addError,
    useHint,
    showError,
    showToastMessage,
    finishGame,
    restartGame,
    formatTime
  }
})
