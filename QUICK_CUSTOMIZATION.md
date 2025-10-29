# ⚡ Быстрая Кастомизация

## 🎨 Изменить цвет пола
Откройте: `src/config/assetManifest.ts`

Найдите:
```typescript
{
  id: "floor_default",
  tileType: "floor",
  color: 0x1e293b,  // ← Измените это
}
```

**Популярные цвета:**
- `0xff0066` - Неоново-розовый (Hotline Miami)
- `0x00ffff` - Неоново-голубой
- `0x9d00ff` - Неоново-фиолетовый
- `0x1a1a1a` - Тёмно-серый

## 🧱 Изменить цвет стен
```typescript
{
  id: "wall_default",
  tileType: "wall",
  color: 0x0f172a,  // ← Измените это
}
```

## 🎭 Изменить цвет NPC

**Key NPCs (важные персонажи):**
```typescript
{
  id: "npc_key_default",
  npcType: "key",
  fallbackColor: 0xf59e0b,  // ← Измените это (оранжевый)
}
```

**Crowd NPCs (толпа):**
```typescript
{
  id: "npc_crowd_default",
  npcType: "crowd",
  fallbackColor: 0x22c55e,  // ← Измените это (зелёный)
}
```

## 🌈 Изменить ambient цвет зоны

```typescript
zoneStyles: {
  main_hall: {
    ambientColor: 0xec4899,  // ← Розовый неон для главного зала
    lightingLevel: 0.8,      // ← Яркость (0.0 - 1.0)
  },
}
```

## 📁 Добавить текстуру

**1. Поместите файл:**
```
public/assets/textures/my_floor.png
```

**2. Зарегистрируйте:**
```typescript
assets: [
  {
    id: "my_floor",
    type: "texture",
    path: "/assets/textures/my_floor.png",
    pixelArt: true,
  },
]
```

**3. Привяжите к тайлу:**
```typescript
tileMaterials: [
  {
    id: "floor_default",
    tileType: "floor",
    textureId: "my_floor",  // ← Укажите ID
    color: 0x1e293b,        // Fallback
  },
]
```

## 🎮 Hot-swap в игре (F12 Console)

```javascript
// Изменить цвет пола
AssetManager.getInstance().updateTileMaterial("floor_default", {
  color: 0xff0066
});

// Изменить цвет NPC
AssetManager.getInstance().updateNPCSprite("npc_key_default", {
  fallbackColor: 0x00ff00
});
```

## 🎨 Hotline Miami палитра

```typescript
// Используйте эти цвета для аутентичного стиля
const COLORS = {
  // Neon
  NEON_PINK: 0xff0066,
  NEON_BLUE: 0x00ffff,
  NEON_PURPLE: 0x9d00ff,
  NEON_GREEN: 0x00ff00,
  NEON_YELLOW: 0xffff00,
  NEON_ORANGE: 0xff6600,
  
  // Dark
  PURE_BLACK: 0x000000,
  DARK_GREY: 0x1a1a1a,
  MID_GREY: 0x333333,
  
  // Blood
  BLOOD_RED: 0xff0000,
  DARK_RED: 0x8b0000,
};
```

## 📋 Чек-лист после изменений

- [ ] Сохранил `assetManifest.ts`
- [ ] Перезагрузил страницу (Ctrl+R)
- [ ] Проверил консоль на ошибки (F12)
- [ ] Визуально проверил изменения в игре

## 🚨 Если что-то не работает

1. Проверьте **синтаксис** (запятые, скобки)
2. Проверьте **формат цвета** (должен начинаться с `0x`)
3. Откройте **консоль браузера** (F12) и посмотрите ошибки
4. Убедитесь, что файл **сохранён**

---

**Полная документация:** См. `ASSETS_GUIDE.md`
