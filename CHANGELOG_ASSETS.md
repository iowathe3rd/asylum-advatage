# 🎨 Changelog: Asset Management System

## ✨ Что добавлено

### 1. Система управления материалами (AssetManager)
- **Файл:** `src/core/managers/AssetManager.ts`
- **Функции:**
  - Централизованное управление текстурами и спрайтами
  - Поддержка pixel-perfect рендеринга (Hotline Miami стиль)
  - Fallback на цвета при отсутствии текстур
  - Hot-swap материалов в реальном времени
  - Кэширование ассетов

### 2. Конфигурация материалов
- **Файл:** `src/config/assetManifest.ts`
- **Включает:**
  - Материалы для всех типов тайлов (floor, wall, door, decor, void, transition)
  - Конфигурацию спрайтов для NPC (key, crowd)
  - Стили для каждой зоны игры с ambient цветами
  - Подробные комментарии на русском

### 3. Типы для TypeScript
- **Файл:** `src/types/assets.ts`
- **Типы:**
  - `AssetConfig` - конфигурация отдельного ассета
  - `TileMaterial` - материал для тайлов
  - `NPCSpriteConfig` - конфигурация спрайтов NPC
  - `ZoneStyle` - визуальный стиль зоны
  - `AssetManifest` - полный манифест ассетов

### 4. Интеграция в существующие системы

#### MapSystem
- **Изменения:** Использует AssetManager для рендеринга тайлов
- **Возможности:**
  - Поддержка текстур (когда будут добавлены)
  - Fallback на цветные прямоугольники
  - Hotline Miami стиль сетки
  - Анимированные тайлы (transition)

#### NPCSystem
- **Изменения:** Использует AssetManager для создания спрайтов
- **Возможности:**
  - Поддержка spritesheets с анимацией
  - Fallback на пиксель-арт круги
  - Конфигурируемый масштаб и tint
  - Улучшенные визуальные индикаторы для key NPCs

### 5. Документация
- **ASSETS_GUIDE.md** - Полное руководство по системе (на русском)
- **QUICK_CUSTOMIZATION.md** - Быстрая справка для изменения цветов
- **CHANGELOG_ASSETS.md** - Этот файл

## 🎯 Как это работает сейчас

### Режим Fallback (текущий)
Пока ассеты не добавлены, игра использует:
- ✅ Цвета из `assetManifest.ts` для тайлов
- ✅ Цвета для NPC (оранжевые key NPCs, зелёные crowd)
- ✅ Ambient цвета для зон
- ✅ Hotline Miami стиль визуала (контуры, сетка)

### С текстурами (когда добавишь)
После добавления PNG файлов:
- 🎨 Текстуры для полов и стен
- 🎭 Спрайты для персонажей с анимацией
- 🖼️ Pixel-perfect рендеринг

## 🔄 Что изменилось в коде

### Новые файлы
```
src/
├── types/
│   └── assets.ts                    [NEW]
├── config/
│   └── assetManifest.ts            [NEW]
├── core/
│   └── managers/
│       └── AssetManager.ts         [NEW]

ASSETS_GUIDE.md                     [NEW]
QUICK_CUSTOMIZATION.md              [NEW]
CHANGELOG_ASSETS.md                 [NEW]
```

### Изменённые файлы
```
src/core/systems/MapSystem.ts       [MODIFIED]
- Добавлена интеграция с AssetManager
- Новый метод createTileDisplay()
- Поддержка текстур и fallback

src/core/systems/NPCSystem.ts       [MODIFIED]  
- Добавлена интеграция с AssetManager
- Улучшенный метод createNPCSprite()
- Поддержка spritesheets

src/core/scenes/asylumGame.ts       [MODIFIED]
- Добавлена инициализация AssetManager
- Загрузка манифеста при старте
```

## 🎨 Текущая цветовая схема

### Тайлы
- **Floor:** `0x1e293b` (тёмный сине-серый)
- **Wall:** `0x0f172a` (почти чёрный сине-чёрный)
- **Door:** `0x475569` (средний серо-синий)
- **Decor:** `0x334155` (тёмный серый)
- **Void:** `0x020617` (почти чёрный, 30% прозрачность)
- **Transition:** `0x8b5cf6` (фиолетовый индикатор)

### NPC
- **Key NPCs:** `0xf59e0b` (оранжевый)
- **Crowd NPCs:** `0x22c55e` (зелёный)

### Зоны (Ambient)
- **Street Entrance:** `0x4a5568` (серый)
- **Corridor:** `0x312e81` (тёмно-фиолетовый)
- **Main Hall:** `0xec4899` (горячий розовый - neon!)
- **Bar:** `0x06b6d4` (циан - neon!)
- **VIP:** `0x7c3aed` (фиолетовый)
- **Backstage:** `0xef4444` (красный)
- **Chill:** `0x10b981` (изумрудный)
- **Roof:** `0x0ea5e9` (небесный голубой)

## 🚀 Следующие шаги

### Для добавления текстур:
1. Создай папку `public/assets/textures/`
2. Добавь PNG файлы (32x32px, pixel art)
3. Зарегистрируй в `assetManifest.ts` секции `assets`
4. Укажи `textureId` в `tileMaterials`
5. Перезагрузи игру

### Для добавления спрайтов NPC:
1. Создай папку `public/assets/sprites/`
2. Добавь spritesheet (128x128px, 256x256px)
3. Зарегистрируй в `assetManifest.ts` секции `assets`
4. Укажи `spriteSheetId` в `npcSprites`
5. Настрой frame номера для idle/walk анимаций

## 💡 Советы

### Для быстрого тестирования цветов:
Открой консоль браузера (F12) и используй:
```javascript
AssetManager.getInstance().updateTileMaterial("floor_default", {
  color: 0xff0066  // Неоново-розовый
});
```

### Для создания Hotline Miami стиля:
- Используй яркие неоновые цвета на тёмном фоне
- Ограниченная палитра (4-6 основных цветов)
- Чёткие контуры и outline
- Пиксель-арт с низким разрешением
- Высокий контраст

## 📊 Производительность

- ✅ Lazy loading текстур (загружаются по требованию)
- ✅ Кэширование в памяти
- ✅ Fallback на Graphics (быстрее чем текстуры)
- ✅ Singleton pattern для AssetManager
- ✅ Минимальная нагрузка без текстур

## 🐛 Известные особенности

1. **Hot-swap требует перерисовки** - изменения через консоль не обновляют уже отрисованные объекты автоматически
2. **Fallback mode** - сейчас система работает без реальных ассетов (это нормально!)
3. **Анимация transition тайлов** - пока только alpha, позже можно добавить пульсацию

## ✅ Проверено

- [x] TypeScript компиляция без ошибок
- [x] Игра запускается
- [x] MapSystem рендерит тайлы
- [x] NPCSystem создаёт персонажей
- [x] AssetManager инициализируется
- [x] Fallback цвета применяются
- [x] Pixel art режим активен
- [x] Документация создана

---

**Автор изменений:** Asset Management System v1.0  
**Дата:** 2025-10-29  
**Статус:** ✅ Готово к использованию
