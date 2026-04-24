import * as PIXI from 'pixi.js'
import type { Task } from '../stores/gameStore'

export interface GameTask extends Task {
  sprite?: PIXI.Sprite
  targetSprite?: PIXI.Graphics
  isDragging?: boolean
  dragOffset?: { x: number; y: number }
}

export class GameEngine {
  private app: PIXI.Application | null = null
  private container: HTMLElement
  private tasks: GameTask[] = []
  private onTaskComplete: (taskId: string) => void
  private onError: (message: string) => void
  private isPaused: boolean = false
  private draggedTask: GameTask | null = null

  constructor(container: HTMLElement) {
    this.container = container
    this.onTaskComplete = () => {}
    this.onError = () => {}
  }

  init(
    tasks: Task[],
    onComplete: (taskId: string) => void,
    onError: (message: string) => void
  ): void {
    this.onTaskComplete = onComplete
    this.onError = onError
    this.tasks = tasks.map(t => ({ ...t }))

    this.app = new PIXI.Application({
      width: this.container.clientWidth,
      height: this.container.clientHeight,
      backgroundColor: 0xf5f7fa,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true
    })

    this.container.appendChild(this.app.view as HTMLCanvasElement)
    this.createRoomBackground()
    this.createTasks()

    window.addEventListener('resize', this.onResize.bind(this))
  }

  private onResize(): void {
    if (this.app) {
      this.app.renderer.resize(
        this.container.clientWidth,
        this.container.clientHeight
      )
    }
  }

  private createRoomBackground(): void {
    if (!this.app) return

    const background = new PIXI.Graphics()
    const width = this.app.screen.width
    const height = this.app.screen.height

    background.beginFill(0xe8e4dc)
    background.drawRect(0, 0, width, height)
    background.endFill()

    const floorY = height * 0.7
    background.beginFill(0x8B7355)
    background.drawRect(0, floorY, width, height - floorY)
    background.endFill()

    const skirtingHeight = 30
    background.beginFill(0x654321)
    background.drawRect(0, floorY - skirtingHeight, width, skirtingHeight)
    background.endFill()

    const wallPattern = new PIXI.Graphics()
    for (let x = 0; x < width; x += 80) {
      for (let y = 0; y < floorY - skirtingHeight; y += 80) {
        wallPattern.lineStyle(1, 0xd4cfc6, 0.3)
        wallPattern.moveTo(x, y)
        wallPattern.lineTo(x + 80, y)
        wallPattern.moveTo(x, y)
        wallPattern.lineTo(x, y + 80)
      }
    }
    background.addChild(wallPattern)

    const windowGraphics = new PIXI.Graphics()
    windowGraphics.beginFill(0x87CEEB)
    windowGraphics.drawRect(width * 0.4, height * 0.08, 200, 150)
    windowGraphics.endFill()
    
    windowGraphics.lineStyle(8, 0x8B4513)
    windowGraphics.drawRect(width * 0.4, height * 0.08, 200, 150)
    windowGraphics.lineStyle(4, 0x8B4513)
    windowGraphics.moveTo(width * 0.4 + 100, height * 0.08)
    windowGraphics.lineTo(width * 0.4 + 100, height * 0.08 + 150)
    windowGraphics.moveTo(width * 0.4, height * 0.08 + 75)
    windowGraphics.lineTo(width * 0.4 + 200, height * 0.08 + 75)
    
    background.addChild(windowGraphics)

    const trashBin = this.createTrashBin()
    trashBin.x = 100
    trashBin.y = floorY - 60
    background.addChild(trashBin)

    this.app.stage.addChild(background)
  }

  private createTrashBin(): PIXI.Container {
    const container = new PIXI.Container()
    
    const bin = new PIXI.Graphics()
    bin.beginFill(0x666666)
    bin.drawRoundedRect(0, 10, 50, 50, 5)
    bin.endFill()
    
    bin.beginFill(0x555555)
    bin.drawRoundedRect(-5, 0, 60, 15, 3)
    bin.endFill()
    
    bin.beginFill(0x777777)
    bin.drawRect(10, 20, 30, 3)
    bin.drawRect(10, 28, 30, 3)
    bin.drawRect(10, 36, 30, 3)
    bin.endFill()
    
    container.addChild(bin)
    
    const label = new PIXI.Text('垃圾桶', {
      fontSize: 12,
      fill: 0x333333,
      fontWeight: 'bold'
    })
    label.x = (60 - label.width) / 2
    label.y = 65
    container.addChild(label)
    
    return container
  }

  private createTasks(): void {
    if (!this.app) return

    this.tasks.forEach((task) => {
      if (!task.completed) {
        this.createTaskSprite(task)
      }
    })
  }

  private createTaskTexture(task: GameTask): PIXI.RenderTexture {
    if (!this.app) return PIXI.RenderTexture.EMPTY

    const container = new PIXI.Container()
    
    const background = new PIXI.Graphics()
    const size = task.size ? Math.max(task.size.width, task.size.height) : 50
    const color = task.color ? parseInt(task.color.replace('#', ''), 16) : 0xffffff
    
    background.beginFill(color, 0.9)
    background.lineStyle(3, 0x333333, 0.5)
    
    if (task.type === 'stain') {
      background.drawEllipse(0, 0, size / 2, size / 3)
    } else if (task.type === 'vacuum') {
      background.drawRoundedRect(-size / 2, -size / 4, size, size / 2, 10)
    } else {
      background.drawRoundedRect(-size / 2, -size / 2, size, size, 10)
    }
    
    background.endFill()
    container.addChild(background)

    if (task.icon) {
      const iconText = new PIXI.Text(task.icon, {
        fontSize: size * 0.6,
        align: 'center'
      })
      iconText.anchor.set(0.5)
      container.addChild(iconText)
    }

    return this.app.renderer.generateTexture(container)
  }

  private createTaskSprite(task: GameTask): void {
    if (!this.app) return

    const texture = this.createTaskTexture(task)
    const sprite = new PIXI.Sprite(texture)
    
    sprite.x = task.position.x
    sprite.y = task.position.y
    sprite.anchor.set(0.5)
    
    sprite.eventMode = 'static'
    
    if (task.type === 'trash' || task.type === 'stain' || task.type === 'vacuum') {
      sprite.cursor = 'pointer'
    } else {
      sprite.cursor = 'grab'
    }

    task.sprite = sprite

    if (task.targetPosition && (task.type === 'drag' || task.type === 'furniture' || task.type === 'decor')) {
      this.createTargetIndicator(task)
    }

    this.setupTaskInteraction(task)

    this.app.stage.addChild(sprite)
  }

  private createTargetIndicator(task: GameTask): void {
    if (!this.app || !task.targetPosition) return

    const graphics = new PIXI.Graphics()
    const size = task.size ? Math.max(task.size.width, task.size.height) : 50
    
    graphics.lineStyle(3, 0x00ff00, 0.6)
    graphics.drawRoundedRect(-size / 2, -size / 2, size, size, 10)
    graphics.beginFill(0x00ff00, 0.1)
    graphics.drawRoundedRect(-size / 2, -size / 2, size, size, 10)
    graphics.endFill()
    
    graphics.x = task.targetPosition.x
    graphics.y = task.targetPosition.y
    graphics.alpha = 0
    graphics.visible = false

    task.targetSprite = graphics
    this.app.stage.addChild(graphics)
  }

  private setupTaskInteraction(task: GameTask): void {
    const sprite = task.sprite
    if (!sprite) return

    if (task.type === 'trash' || task.type === 'stain' || task.type === 'vacuum') {
      sprite.on('pointerdown', () => {
        if (this.isPaused) return
        this.handleClickTask(task)
      })
    } else if (task.type === 'drag' || task.type === 'furniture' || task.type === 'decor') {
      sprite.on('pointerdown', (event: PIXI.FederatedPointerEvent) => {
        if (this.isPaused) return
        event.stopPropagation()
        this.startDrag(task, event)
      })

      sprite.on('pointerup', (event: PIXI.FederatedPointerEvent) => {
        if (this.isPaused) return
        event.stopPropagation()
        this.endDrag(task)
      })

      sprite.on('pointerupoutside', (event: PIXI.FederatedPointerEvent) => {
        if (this.isPaused) return
        event.stopPropagation()
        this.endDrag(task)
      })

      sprite.on('pointerover', () => {
        if (this.isPaused) return
        this.showTargetIndicator(task)
      })

      sprite.on('pointerout', () => {
        if (this.isPaused || task.isDragging) return
        this.hideTargetIndicator(task)
      })
    }
  }

  private handleClickTask(task: GameTask): void {
    if (!task.sprite) return

    const originalScale = task.sprite.scale.x

    const animateClick = () => {
      if (!task.sprite) return
      
      if (task.type === 'trash') {
        task.sprite.alpha -= 0.1
        task.sprite.y += 2
        task.sprite.scale.x *= 0.95
        task.sprite.scale.y *= 0.95
        
        if (task.sprite.alpha > 0) {
          requestAnimationFrame(animateClick)
        } else {
          this.completeTask(task)
        }
      } else if (task.type === 'stain') {
        task.sprite.alpha -= 0.15
        
        if (task.sprite.alpha > 0) {
          requestAnimationFrame(animateClick)
        } else {
          this.completeTask(task)
        }
      } else if (task.type === 'vacuum') {
        task.sprite.alpha -= 0.1
        task.sprite.scale.x *= 0.98
        task.sprite.scale.y *= 0.98
        
        if (task.sprite.alpha > 0) {
          requestAnimationFrame(animateClick)
        } else {
          this.completeTask(task)
        }
      }
    }

    task.sprite.scale.x = originalScale * 0.9
    task.sprite.scale.y = originalScale * 0.9
    
    setTimeout(() => {
      if (task.sprite) {
        task.sprite.scale.x = originalScale * 1.1
        task.sprite.scale.y = originalScale * 1.1
        
        setTimeout(() => {
          if (task.sprite) {
            task.sprite.scale.x = originalScale
            task.sprite.scale.y = originalScale
          }
          animateClick()
        }, 100)
      }
    }, 50)
  }

  private startDrag(task: GameTask, event: PIXI.FederatedPointerEvent): void {
    if (!task.sprite || !this.app) return

    task.isDragging = true
    this.draggedTask = task
    
    const localPosition = event.global
    task.dragOffset = {
      x: task.sprite.x - localPosition.x,
      y: task.sprite.y - localPosition.y
    }
    
    task.sprite.cursor = 'grabbing'
    
    this.showTargetIndicator(task)

    this.app.stage.eventMode = 'static'
    this.app.stage.on('pointermove', this.handleDragMove, this)
  }

  private handleDragMove(event: PIXI.FederatedPointerEvent): void {
    if (!this.draggedTask || !this.draggedTask.sprite || !this.draggedTask.dragOffset) return

    const newPosition = event.global
    this.draggedTask.sprite.x = newPosition.x + this.draggedTask.dragOffset.x
    this.draggedTask.sprite.y = newPosition.y + this.draggedTask.dragOffset.y
  }

  private endDrag(task: GameTask): void {
    if (!task.sprite || !task.isDragging || !this.app) return

    task.isDragging = false
    this.draggedTask = null
    task.sprite.cursor = 'grab'

    this.app.stage.off('pointermove', this.handleDragMove, this)

    if (task.targetPosition) {
      const distance = Math.sqrt(
        Math.pow(task.sprite.x - task.targetPosition.x, 2) +
        Math.pow(task.sprite.y - task.targetPosition.y, 2)
      )

      const tolerance = 80
      
      if (distance <= tolerance) {
        const animateToTarget = () => {
          if (!task.sprite || !task.targetPosition) return
          
          const dx = task.targetPosition.x - task.sprite.x
          const dy = task.targetPosition.y - task.sprite.y
          
          if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
            task.sprite.x = task.targetPosition.x
            task.sprite.y = task.targetPosition.y
            this.completeTask(task)
            return
          }
          
          task.sprite.x += dx * 0.2
          task.sprite.y += dy * 0.2
          
          requestAnimationFrame(animateToTarget)
        }
        animateToTarget()
      } else {
        this.onError('没有放到正确的位置，再试一次！')
        
        const originalX = task.position.x
        const originalY = task.position.y
        const startX = task.sprite.x
        const startY = task.sprite.y
        
        let progress = 0
        const animateBack = () => {
          if (!task.sprite) return
          
          progress += 0.1
          if (progress >= 1) {
            task.sprite.x = originalX
            task.sprite.y = originalY
            return
          }
          
          const easeProgress = 1 - Math.pow(1 - progress, 3)
          task.sprite.x = startX + (originalX - startX) * easeProgress
          task.sprite.y = startY + (originalY - startY) * easeProgress
          
          requestAnimationFrame(animateBack)
        }
        animateBack()
      }
    }

    this.hideTargetIndicator(task)
  }

  private showTargetIndicator(task: GameTask): void {
    if (task.targetSprite) {
      task.targetSprite.visible = true
      this.animateTargetIndicator(task.targetSprite, true)
    }
  }

  private hideTargetIndicator(task: GameTask): void {
    if (task.targetSprite) {
      this.animateTargetIndicator(task.targetSprite, false)
    }
  }

  private animateTargetIndicator(graphics: PIXI.Graphics, show: boolean): void {
    const targetAlpha = show ? 1 : 0
    const animate = () => {
      if (show) {
        graphics.alpha += 0.1
        if (graphics.alpha < targetAlpha) {
          requestAnimationFrame(animate)
        }
      } else {
        graphics.alpha -= 0.1
        if (graphics.alpha > targetAlpha) {
          requestAnimationFrame(animate)
        } else {
          graphics.visible = false
        }
      }
    }
    animate()
  }

  private completeTask(task: GameTask): void {
    task.completed = true
    
    if (task.sprite && this.app) {
      this.app.stage.removeChild(task.sprite)
    }
    
    if (task.targetSprite && this.app) {
      this.app.stage.removeChild(task.targetSprite)
    }

    this.onTaskComplete(task.id)
  }

  setPaused(paused: boolean): void {
    this.isPaused = paused
  }

  updateTasks(newTasks: Task[]): void {
    this.tasks = newTasks.map(t => ({ ...t }))
  }

  destroy(): void {
    if (this.app) {
      this.app.stage.off('pointermove', this.handleDragMove, this)
      this.app.destroy(true)
      this.app = null
    }
    window.removeEventListener('resize', this.onResize.bind(this))
  }
}
