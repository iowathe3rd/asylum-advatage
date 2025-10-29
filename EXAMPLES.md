# 📚 Примеры использования Asset System

## 🎨 Изменение цветов

### Пример 1: Неоновая дискотека
```typescript
// В assetManifest.ts
tileMaterials: [
  {
    id: "floor_disco",
    tileType: "floor",
    color: 0xff0066,  // Неоново-розовый пол
    opacity: 1.0,
  },
  {
    id: "wall_disco",
    tileType: "wall",
    color: 0x000000,  // Чёрные стены
    opacity: 1.0,
  },
]
```

### Пример 2: Тёмный подвал
```typescript
tileMaterials: [
  {
    id: "floor_basement",
    tileType: "floor",
    color: 0x0a0a0a,  // Почти чёрный
    opacity: 1.0,
  },
  {
    id: "wall_basement",
    tileType: "wall",
    color: 0x1a1a1a,  // Тёмно-серый
    opacity: 1.0,
  },
]

zoneStyles: {
  basement: {
    floorMaterialId: "floor_basement",
    wallMaterialId: "wall_basement",
    ambientColor: 0x8b0000,  // Тёмно-красный свет
    lightingLevel: 0.2,       // Очень тёмно
  },
}
```

### Пример 3: Цветные NPC по ролям
```typescript
npcSprites: [
  {
    id: "bartender_sprite",
    npcType: "key",
    fallbackColor: 0x00ffff,  // Бармен - циан
  },
  {
    id: "security_sprite",
    npcType: "key",
    fallbackColor: 0xff0000,  // Охрана - красный
  },
  {
    id: "dj_sprite",
    npcType: "key",
    fallbackColor: 0xff00ff,  // DJ - пурпурный
  },
]
```

## 🖼️ Работа с текстурами

### Пример 4: Добавление текстуры пола
```typescript
// 1. Положи файл в public/assets/textures/neon_floor.png

// 2. Зарегистрируй в assetManifest.ts
assets: [
  {
    id: "neon_floor_tex",
    type: "texture",
    path: "/assets/textures/neon_floor.png",
    pixelArt: true,
    scale: 1,
  },
]

// 3. Привяжи к материалу
tileMaterials: [
  {
    id: "floor_neon",
    tileType: "floor",
    textureId: "neon_floor_tex",  // ← Ссылка на текстуру
    color: 0xff0066,               // Fallback если не загрузится
    opacity: 1.0,
  },
]
```

### Пример 5: Анимированный пол
```typescript
// Создай несколько фреймов: floor_1.png, floor_2.png, floor_3.png

assets: [
  {
    id: "floor_frame_1",
    type: "texture",
    path: "/assets/textures/floor_1.png",
    pixelArt: true,
  },
  {
    id: "floor_frame_2",
    type: "texture",
    path: "/assets/textures/floor_2.png",
    pixelArt: true,
  },
  {
    id: "floor_frame_3",
    type: "texture",
    path: "/assets/textures/floor_3.png",
    pixelArt: true,
  },
]

tileMaterials: [
  {
    id: "floor_animated",
    tileType: "floor",
    animated: true,
    frames: ["floor_frame_1", "floor_frame_2", "floor_frame_3"],
    color: 0xff0066,
  },
]
```

## 🎭 NPC спрайты

### Пример 6: Spritesheet с анимацией
```typescript
// Создай spritesheet: character.png (128x128, 4 фрейма по 32x32)
// Раскладка:
// [0][1][2][3]
// Idle Walk Walk Walk

assets: [
  {
    id: "character_sheet",
    type: "sprite",
    path: "/assets/sprites/character.png",
    pixelArt: true,
  },
]

npcSprites: [
  {
    id: "bartender_animated",
    npcType: "key",
    spriteSheetId: "character_sheet",
    idleFrames: [0, 1],        // Фреймы для idle анимации
    walkFrames: [2, 3, 2, 3],  // Фреймы для ходьбы
    scale: 2.0,                 // Увеличить в 2 раза
    tint: 0xffffff,             // Без оттенка
    fallbackColor: 0x00ffff,
  },
]
```

### Пример 7: Цветные вариации одного спрайта
```typescript
npcSprites: [
  {
    id: "guard_red",
    npcType: "key",
    spriteSheetId: "guard_sheet",
    tint: 0xff0000,  // Красный оттенок
  },
  {
    id: "guard_blue",
    npcType: "key",
    spriteSheetId: "guard_sheet",
    tint: 0x0000ff,  // Синий оттенок
  },
  {
    id: "guard_green",
    npcType: "key",
    spriteSheetId: "guard_sheet",
    tint: 0x00ff00,  // Зелёный оттенок
  },
]
```

## 🌈 Зоны и освещение

### Пример 8: Разные стили для разных зон
```typescript
zoneStyles: {
  // Уличный вход - холодный синий
  street_entrance: {
    id: "street_entrance",
    floorMaterialId: "floor_concrete",
    wallMaterialId: "wall_brick",
    ambientColor: 0x4a90e2,  // Холодный синий
    lightingLevel: 0.7,
  },
  
  // Главный зал - неоново-розовый
  main_hall: {
    id: "main_hall",
    floorMaterialId: "floor_neon",
    wallMaterialId: "wall_dark",
    ambientColor: 0xff0066,  // Горячий розовый
    lightingLevel: 0.9,
  },
  
  // VIP - фиолетовый полумрак
  vip: {
    id: "vip",
    floorMaterialId: "floor_carpet",
    wallMaterialId: "wall_velvet",
    ambientColor: 0x9d00ff,  // Неоново-фиолетовый
    lightingLevel: 0.3,       // Тусклый свет
  },
}
```

### Пример 9: Динамическое освещение по времени суток
```typescript
// В коде игры (например в TimeSystem)
function updateZoneLighting(hour: number) {
  const assetManager = AssetManager.getInstance();
  
  // Ночь (23:00 - 6:00) - яркое освещение
  if (hour >= 23 || hour < 6) {
    // Делаем зоны ярче
  }
  
  // День (6:00 - 18:00) - тусклее
  else if (hour >= 6 && hour < 18) {
    // Делаем зоны темнее
  }
}
```

## 🎮 Hot-swap в реальном времени

### Пример 10: Изменение через консоль
```javascript
// Открой консоль браузера (F12)

// Получить AssetManager
const am = AssetManager.getInstance();

// Изменить цвет пола на розовый
am.updateTileMaterial("floor_default", {
  color: 0xff0066,
  opacity: 1.0
});

// Изменить цвет стен на чёрный
am.updateTileMaterial("wall_default", {
  color: 0x000000
});

// Сделать NPC зелёными
am.updateNPCSprite("npc_crowd_default", {
  fallbackColor: 0x00ff00
});

// Сделать key NPC жёлтыми
am.updateNPCSprite("npc_key_default", {
  fallbackColor: 0xffff00,
  scale: 1.5  // Ещё и увеличить
});
```

### Пример 11: Тестирование цветов в цикле
```javascript
// В консоли браузера
const colors = [0xff0066, 0x00ffff, 0x9d00ff, 0x00ff00, 0xffff00];
let i = 0;

setInterval(() => {
  AssetManager.getInstance().updateTileMaterial("floor_default", {
    color: colors[i % colors.length]
  });
  i++;
}, 1000);  // Меняет цвет каждую секунду
```

## 🎨 Полные пресеты

### Пример 12: Hotline Miami стиль
```typescript
// Используй готовый пресет
import { hotlineMiamiPreset } from "@/config/hotlineMiamiPreset";

// В asylumGame.ts
assetManager.loadManifest(hotlineMiamiPreset);
```

### Пример 13: Киберпанк стиль
```typescript
export const cyberpunkPreset: AssetManifest = {
  version: "1.0.0-cyberpunk",
  pixelArtMode: true,
  
  assets: [],
  
  tileMaterials: [
    {
      id: "floor_cyber",
      tileType: "floor",
      color: 0x0a0a1a,  // Тёмно-синий
    },
    {
      id: "wall_cyber",
      tileType: "wall",
      color: 0x000000,  // Чёрный
    },
  ],
  
  zoneStyles: {
    main_hall: {
      ambientColor: 0x00ffff,  // Циан
      lightingLevel: 0.8,
    },
  },
};
```

### Пример 14: Минималистичный стиль
```typescript
export const minimalPreset: AssetManifest = {
  version: "1.0.0-minimal",
  pixelArtMode: true,
  
  assets: [],
  
  tileMaterials: [
    {
      id: "floor_minimal",
      tileType: "floor",
      color: 0xffffff,  // Белый пол
    },
    {
      id: "wall_minimal",
      tileType: "wall",
      color: 0x000000,  // Чёрные стены
    },
  ],
  
  npcSprites: [
    {
      id: "npc_minimal",
      npcType: "key",
      fallbackColor: 0x000000,  // Чёрные силуэты
    },
  ],
};
```

## 🔧 Расширенное использование

### Пример 15: Кастомная загрузка ассетов
```typescript
// Создай свой загрузчик
class CustomAssetLoader {
  async loadCustomAssets() {
    const am = AssetManager.getInstance();
    
    // Загрузи все PNG из папки
    const textures = await this.loadTexturesFromFolder("/assets/textures");
    
    // Обнови манифест
    textures.forEach(tex => {
      am.updateTileMaterial(tex.id, {
        textureId: tex.id,
        color: tex.fallbackColor
      });
    });
  }
}
```

### Пример 16: Процедурная генерация цветов
```typescript
function generateRandomPalette() {
  const am = AssetManager.getInstance();
  
  // Генерируй случайные неоновые цвета
  const hue = Math.random() * 360;
  const neonColor = hslToHex(hue, 100, 50);
  
  am.updateTileMaterial("floor_default", {
    color: neonColor
  });
}

function hslToHex(h: number, s: number, l: number): number {
  // Конвертация HSL в HEX
  // ... реализация
}
```

## 📱 Debug и тестирование

### Пример 17: Визуализация всех материалов
```javascript
// В консоли
const am = AssetManager.getInstance();

console.log("=== ALL TILE MATERIALS ===");
am.getAllTileMaterials().forEach(mat => {
  console.log(`${mat.id}: #${mat.color.toString(16)}`);
});

console.log("=== ALL NPC SPRITES ===");
am.getAllNPCSprites().forEach(sprite => {
  console.log(`${sprite.id}: #${sprite.fallbackColor?.toString(16)}`);
});
```

### Пример 18: Проверка загрузки
```javascript
const am = AssetManager.getInstance();

console.log("Loaded:", am.isLoaded());
console.log("Pixel Art Mode:", am.isPixelArtMode());
console.log("Load State:", am.getLoadState());
```

---

**Совет:** Копируй эти примеры и адаптируй под свои нужды! Все изменения в `assetManifest.ts` требуют перезагрузки страницы.
