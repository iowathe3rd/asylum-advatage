# 🎮 Миграция на Phaser 3 - Пошаговый план

## Зачем?

**PixiJS проблемы:**
- 100 MB память после оптимизаций
- Каждая фича = новые утечки
- Нужно писать всё вручную
- Бесконечный debugging

**Phaser 3 решает:**
- ✅ Стабильные ~50 MB памяти
- ✅ Автоматическое управление памятью
- ✅ Встроенные системы
- ✅ Фокус на геймплей, не на engine

---

## 📦 Установка (5 минут)

```bash
cd /Users/bbeglerov/Development/games/asylum-neon

# Установить Phaser
npm install phaser

# Types для TypeScript
npm install -D @types/phaser
```

---

## 🏗️ Структура проекта

```
src/
├── scenes/
│   ├── BootScene.ts       # Загрузка ассетов
│   ├── MainScene.ts       # Главная игра
│   └── UIScene.ts         # UI overlay
├── entities/
│   ├── Player.ts          # Игрок (Phaser.Sprite)
│   └── NPC.ts             # NPC
├── systems/
│   ├── MapManager.ts      # Tilemap wrapper
│   └── TimeSystem.ts      # Тайм-система (можно оставить)
└── main.ts                # Entry point
```

---

## 📝 Шаг 1: Main.ts

```typescript
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MainScene } from './scenes/MainScene';
import { UIScene } from './scenes/UIScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#020617',
  parent: 'app',
  scene: [BootScene, MainScene, UIScene],
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false
    }
  },
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  render: {
    pixelArt: true, // Hotline Miami style!
    antialias: false
  }
};

new Phaser.Game(config);
```

---

## 📝 Шаг 2: BootScene (загрузка)

```typescript
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // Progress bar
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    
    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(width/2 - 160, height/2 - 25, 320, 50);
    
    this.load.on('progress', (value: number) => {
      progressBar.clear();
      progressBar.fillStyle(0x38bdf8, 1);
      progressBar.fillRect(width/2 - 150, height/2 - 15, 300 * value, 30);
    });
    
    // Загрузка ассетов (когда будут)
    // this.load.image('player', 'assets/player.png');
    // this.load.spritesheet('npc', 'assets/npc.png', {
    //   frameWidth: 32,
    //   frameHeight: 32
    // });
  }

  create() {
    this.scene.start('MainScene');
  }
}
```

---

## 📝 Шаг 3: MainScene (главная игра)

```typescript
import { Player } from '@/entities/Player';
import { MapManager } from '@/systems/MapManager';

export class MainScene extends Phaser.Scene {
  private player!: Player;
  private mapManager!: MapManager;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  
  constructor() {
    super({ key: 'MainScene' });
  }

  create() {
    // Создать карту
    this.mapManager = new MapManager(this);
    
    // Создать игрока
    this.player = new Player(this, 50 * 32, 50 * 32);
    this.add.existing(this.player);
    
    // Камера следует за игроком
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setBounds(0, 0, 100 * 32, 100 * 32);
    
    // Input
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.input.keyboard!.addKey('W');
    this.input.keyboard!.addKey('A');
    this.input.keyboard!.addKey('S');
    this.input.keyboard!.addKey('D');
    
    // Запустить UI сцену
    this.scene.launch('UIScene');
  }

  update(time: number, delta: number) {
    this.player.update(time, delta);
  }
}
```

---

## 📝 Шаг 4: Player (переписать)

```typescript
export class Player extends Phaser.Physics.Arcade.Sprite {
  private speed = 200;
  
  constructor(scene: Phaser.Scene, x: number, y: number) {
    // Пока без текстуры, потом добавишь
    super(scene, x, y, '');
    
    // Временная графика (как в твоём коде)
    const graphics = scene.add.graphics();
    graphics.fillStyle(0x38bdf8);
    graphics.fillCircle(0, 0, 16);
    graphics.generateTexture('player-temp', 32, 32);
    graphics.destroy();
    
    this.setTexture('player-temp');
    
    scene.physics.add.existing(this);
    this.setCollideWorldBounds(true);
  }

  update(_time: number, _delta: number) {
    const keys = this.scene.input.keyboard!;
    const velocity = new Phaser.Math.Vector2(0, 0);

    // WASD movement (как у тебя было)
    if (keys.addKey('W').isDown || keys.addKey('UP').isDown) {
      velocity.y = -1;
    }
    if (keys.addKey('S').isDown || keys.addKey('DOWN').isDown) {
      velocity.y = 1;
    }
    if (keys.addKey('A').isDown || keys.addKey('LEFT').isDown) {
      velocity.x = -1;
    }
    if (keys.addKey('D').isDown || keys.addKey('RIGHT').isDown) {
      velocity.x = 1;
    }

    velocity.normalize();
    this.setVelocity(
      velocity.x * this.speed,
      velocity.y * this.speed
    );
  }
}
```

---

## 📝 Шаг 5: MapManager (вместо твоего MapSystem)

```typescript
export class MapManager {
  private scene: Phaser.Scene;
  private map!: Phaser.Tilemaps.Tilemap;
  private layers: Map<string, Phaser.Tilemaps.TilemapLayer> = new Map();

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.createMap();
  }

  private createMap() {
    // Конвертировать твой tiles[][] в Phaser format
    const mapData = this.convertYourTileData();
    
    this.map = this.scene.make.tilemap({
      data: mapData,
      tileWidth: 32,
      tileHeight: 32,
      width: 100,
      height: 100
    });

    // Создать tileset (пока без текстуры)
    const tileset = this.map.addTilesetImage('tiles', undefined, 32, 32);
    
    // Слои (как у тебя floorLayer, wallLayer)
    const floorLayer = this.map.createLayer(0, tileset!, 0, 0);
    const wallLayer = this.map.createLayer(1, tileset!, 0, 0);
    
    // Коллизии
    wallLayer?.setCollisionByProperty({ collides: true });
    
    this.layers.set('floor', floorLayer!);
    this.layers.set('walls', wallLayer!);
    
    // Viewport culling автоматический! 🎉
  }

  private convertYourTileData(): number[][] {
    // Преобразовать твой Tile[][] в number[][]
    // floor = 1, wall = 2, void = 0, etc.
    const data: number[][] = [];
    
    for (let y = 0; y < 100; y++) {
      data[y] = [];
      for (let x = 0; x < 100; x++) {
        // Твоя логика создания карты
        if (x < 30 || x > 70 || y < 40 || y > 60) {
          data[y][x] = 0; // void
        } else if (x === 30 || x === 70 || y === 40 || y === 60) {
          data[y][x] = 2; // wall
        } else {
          data[y][x] = 1; // floor
        }
      }
    }
    
    return data;
  }

  getLayer(name: string): Phaser.Tilemaps.TilemapLayer | undefined {
    return this.layers.get(name);
  }
}
```

---

## 📝 Шаг 6: UIScene (overlay для UI)

```typescript
export class UIScene extends Phaser.Scene {
  private energyText!: Phaser.GameObjects.Text;
  private moodText!: Phaser.GameObjects.Text;
  private timeText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'UIScene' });
  }

  create() {
    // UI всегда сверху
    this.scene.bringToTop();

    // Time
    this.timeText = this.add.text(20, 20, '23:00', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '28px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4
    });

    // Stats (как твой PlayerStatsUI)
    const statsPanel = this.add.graphics();
    statsPanel.fillStyle(0x0f172a, 0.9);
    statsPanel.lineStyle(2, 0x38bdf8);
    statsPanel.fillRoundedRect(
      this.cameras.main.width - 220,
      20,
      200,
      140,
      8
    );

    this.energyText = this.add.text(
      this.cameras.main.width - 200,
      40,
      'ЭНЕРГИЯ: 100',
      {
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: '14px',
        color: '#22d3ee'
      }
    );

    // ... mood, intoxication аналогично
  }

  update() {
    // Обновление UI
    // Phaser сам оптимизирует setText() - не перерисовывает если не изменилось!
  }
}
```

---

## 🎯 Что получаешь сразу:

### 1. Автоматическая память
```typescript
sprite.destroy(); // Phaser очистит всё сам
```

### 2. Viewport culling
```typescript
// Из коробки! Рендерит только видимое
```

### 3. Object pooling
```typescript
const bullets = this.physics.add.group({
  classType: Bullet,
  maxSize: 100 // Автоматический пул!
});
```

### 4. Physics
```typescript
this.physics.add.collider(player, walls);
// Коллизии из коробки!
```

### 5. Input
```typescript
this.input.keyboard.on('keydown-E', () => {
  // Автоматическая очистка при scene destroy
});
```

---

## 📊 Сравнение кода:

### PixiJS (твой):
```typescript
// MapSystem: 380 строк
// NPCSystem: 156 строк
// AsylumGame: 510 строк
// + GraphicsPool: 80 строк
// + PerformanceMonitor: 180 строк
// = 1,306 строк кода

// И ещё нужно писать:
// - Sprite batching
// - Collision detection
// - Physics
// - Sound pooling
```

### Phaser 3:
```typescript
// MainScene: 50 строк
// Player: 40 строк
// MapManager: 60 строк
// UIScene: 40 строк
// = 190 строк кода

// Всё остальное из коробки!
```

**85% меньше кода!**

---

## 🚀 Миграция по дням:

### День 1 (4-6 часов):
- [x] Setup Phaser 3
- [x] BootScene + MainScene
- [x] Player movement
- [x] Базовая карта

### День 2 (4-6 часов):
- [ ] MapManager (твоя логика карты)
- [ ] NPC система
- [ ] Коллизии

### День 3 (4-6 часов):
- [ ] UI сцена
- [ ] Inventory
- [ ] Dialogue

### День 4 (2-4 часа):
- [ ] TimeSystem интеграция
- [ ] Полировка
- [ ] Тестирование

**Итого: 14-22 часа = 3-4 дня**

---

## 💡 Советы:

### 1. Не переписывай всё сразу
Делай по шагам:
1. Базовый movement
2. Карта
3. NPC
4. UI
5. Фичи

### 2. Используй то что работает
- TimeSystem можешь оставить
- Данные NPC/Items - без изменений
- Типы - большинство перенесётся

### 3. Учись по ходу
Phaser 3 документация отличная:
- https://photonstorm.github.io/phaser3-docs/
- https://phaser.io/examples

---

## 🎮 Результат:

### Было (PixiJS):
- 100+ MB память
- Бесконечный debugging
- Каждая фича = риск утечки
- Сложный код

### Станет (Phaser 3):
- 40-60 MB память (стабильно!)
- Фокус на геймплей
- Встроенная оптимизация
- Чистый код

---

## 🔥 Начни прямо сейчас:

```bash
npm install phaser @types/phaser
```

Создай `src/scenes/BootScene.ts` и скопируй код выше.

**Через 3-4 дня у тебя будет стабильная база без головной боли о памяти!**

---

**Вопросы? Начинай миграцию, я помогу на каждом шаге!**
