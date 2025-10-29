# 🎨 Asset Management System - Hotline Miami Style

Система управления визуальными материалами для быстрой кастомизации игры в стиле Hotline Miami.

## 📁 Структура

```
src/
├── types/
│   └── assets.ts              # Типы для системы ассетов
├── config/
│   └── assetManifest.ts       # Главный конфиг материалов
├── core/
│   └── managers/
│       └── AssetManager.ts    # Менеджер загрузки и управления
```

## 🚀 Быстрый старт

### 1. Добавление текстур для тайлов (пол, стены)

**Шаг 1:** Добавьте изображение в `public/assets/textures/`
```
public/
└── assets/
    └── textures/
        ├── floor_neon.png
        └── wall_brick.png
```

**Шаг 2:** Зарегистрируйте ассет в `src/config/assetManifest.ts`:
```typescript
assets: [
  {
    id: "floor_neon",
    type: "texture",
    path: "/assets/textures/floor_neon.png",
    pixelArt: true,
  },
]
```

**Шаг 3:** Привяжите к материалу тайла:
```typescript
tileMaterials: [
  {
    id: "floor_default",
    tileType: "floor",
    textureId: "floor_neon",  // ← Укажите id текстуры
    color: 0x1e293b,           // Fallback цвет
  },
]
```

### 2. Добавление спрайтов для NPC

**Шаг 1:** Добавьте spritesheet в `public/assets/sprites/`
```
public/
└── assets/
    └── sprites/
        └── character_sheet.png
```

**Шаг 2:** Зарегистрируйте в манифесте:
```typescript
assets: [
  {
    id: "char_sheet",
    type: "sprite",
    path: "/assets/sprites/character_sheet.png",
    pixelArt: true,
  },
]
```

**Шаг 3:** Настройте конфиг NPC:
```typescript
npcSprites: [
  {
    id: "npc_key_bartender",
    npcType: "key",
    spriteSheetId: "char_sheet",
    idleFrames: [0, 1],
    walkFrames: [2, 3, 4, 5],
    scale: 2.0,
    fallbackColor: 0xf59e0b,
  },
]
```

### 3. Изменение цветов без текстур

Просто измените `color` в `tileMaterials`:
```typescript
{
  id: "floor_default",
  tileType: "floor",
  textureId: undefined,      // Не указываем текстуру
  color: 0xff0066,          // ← Меняем цвет (розовый неон)
  opacity: 1.0,
}
```

### 4. Стили для разных зон

Каждая зона может иметь свой визуальный стиль:
```typescript
zoneStyles: {
  main_hall: {
    id: "main_hall",
    floorMaterialId: "floor_neon",       // Кастомный пол
    wallMaterialId: "wall_brick",        // Кастомные стены
    ambientColor: 0xec4899,              // Розовый ambient
    lightingLevel: 0.8,
  },
}
```

## 🎮 Горячая замена материалов (Hot-swap)

Меняйте материалы прямо во время игры через консоль браузера:

```javascript
// Получить AssetManager
const am = AssetManager.getInstance();

// Изменить цвет пола
am.updateTileMaterial("floor_default", {
  color: 0xff0066  // Розовый
});

// Изменить цвет NPC
am.updateNPCSprite("npc_key_default", {
  fallbackColor: 0x00ff00  // Зелёный
});
```

## 📝 Рекомендации для Hotline Miami стиля

### Цветовая палитра
```typescript
// Neon colors
const NEON_PINK = 0xff0066;
const NEON_BLUE = 0x00ffff;
const NEON_PURPLE = 0x9d00ff;
const NEON_GREEN = 0x00ff00;

// Dark backgrounds
const DARK_GREY = 0x1a1a1a;
const PURE_BLACK = 0x000000;
```

### Pixel Art настройки
- Всегда используйте `pixelArt: true` для текстур
- Размер тайлов: 16x16 или 32x32 пикселей
- Размер спрайтов: 32x32 или 64x64 пикселей
- Используйте чёткие контуры
- Ограниченная палитра цветов

### Структура spritesheet
```
[0][1][2][3]  ← Idle frames (стоит)
[4][5][6][7]  ← Walk frames (ходьба)
[8][9][10][11] ← Attack frames (атака)
```

## 🔧 API AssetManager

### Получение материалов
```typescript
const am = AssetManager.getInstance();

// Получить материал по типу тайла
const floorMat = am.getTileMaterial("floor");

// Получить конфиг NPC
const npcSprite = am.getNPCSprite("key");

// Получить стиль зоны
const style = am.getZoneStyle("main_hall");

// Получить текстуру
const texture = am.getTexture("floor_neon");
```

### Обновление материалов
```typescript
// Обновить материал тайла
am.updateTileMaterial("floor_default", {
  color: 0xff0066,
  opacity: 0.8,
  animated: true
});

// Обновить спрайт NPC
am.updateNPCSprite("npc_key_default", {
  scale: 2.0,
  tint: 0xff0000,
  fallbackColor: 0x00ff00
});
```

### Получение всех материалов
```typescript
// Все материалы тайлов
const allTiles = am.getAllTileMaterials();

// Все спрайты NPC
const allSprites = am.getAllNPCSprites();
```

## 📦 Формат файлов

### Поддерживаемые форматы
- **Текстуры:** PNG, JPG, WEBP
- **Spritesheets:** PNG (с прозрачностью)
- **Tilesets:** PNG

### Рекомендуемые размеры
- **Tile texture:** 32x32px
- **Character sprite:** 32x32px или 64x64px
- **Spritesheet:** 128x128px, 256x256px, 512x512px

## 🎯 Примеры использования

### Пример 1: Неоновый пол с анимацией
```typescript
{
  id: "floor_neon_animated",
  tileType: "floor",
  textureId: undefined,
  color: 0xff0066,
  opacity: 1.0,
  animated: true,
  frames: ["floor_1", "floor_2", "floor_3"]
}
```

### Пример 2: Кастомный NPC
```typescript
{
  id: "npc_bouncer",
  npcType: "key",
  spriteSheetId: "bouncer_sheet",
  idleFrames: [0, 1],
  walkFrames: [2, 3, 4, 5],
  scale: 2.0,
  tint: 0xff0000,  // Красный оттенок
  fallbackColor: 0xff0000
}
```

### Пример 3: Тёмная VIP зона
```typescript
vip: {
  id: "vip",
  floorMaterialId: "floor_dark",
  wallMaterialId: "wall_velvet",
  ambientColor: 0x7c3aed,  // Фиолетовый
  lightingLevel: 0.3        // Тёмное освещение
}
```

## 🐛 Отладка

### Проверка загрузки
```typescript
const am = AssetManager.getInstance();

// Проверить статус загрузки
console.log(am.isLoaded());

// Получить детали загрузки
console.log(am.getLoadState());

// Проверить режим pixel art
console.log(am.isPixelArtMode());
```

### Типичные проблемы

**Текстура не загружается:**
- Проверьте путь к файлу
- Убедитесь, что файл в `public/assets/`
- Проверьте консоль браузера на ошибки

**Цвета не применяются:**
- Убедитесь, что `textureId: undefined` для fallback
- Проверьте hex формат цвета (0x123456)

**Спрайты размытые:**
- Добавьте `pixelArt: true` в конфиг
- Проверьте размер текстуры (должен быть степенью 2)

## 🎨 Workflow для художника

1. **Создайте ассет** в редакторе (Aseprite, Photoshop)
2. **Экспортируйте** в PNG
3. **Поместите** в `public/assets/textures/` или `public/assets/sprites/`
4. **Добавьте** в `assetManifest.ts`
5. **Перезагрузите** игру
6. **Тестируйте** через hot-swap в консоли

## 📚 Дополнительно

- Система поддерживает fallback на цвета при отсутствии текстур
- Все изменения в манифесте требуют перезагрузки страницы
- Hot-swap работает только с уже загруженными материалами
- Используйте Browser DevTools для live-редактирования цветов

---

**Совет:** Начните с настройки цветов, затем постепенно добавляйте текстуры и спрайты.
