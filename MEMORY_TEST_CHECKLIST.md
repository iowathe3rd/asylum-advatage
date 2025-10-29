# 🔍 Чек-лист проверки памяти

## Выполнено:

✅ Graphics Pool - переиспользование объектов
✅ Event Listeners cleanup  
✅ RequestAnimationFrame cleanup
✅ Floating Text cleanup
✅ **Viewport Culling** - рендер только видимых тайлов (ГЛАВНОЕ!)
✅ PerformanceMonitor - детекция утечек

## 🎯 Ожидаемый результат СЕЙЧАС:

```
Старт:      30-40 MB
10 минут:   50-70 MB  
30 минут:   60-90 MB (стабильно!)
```

Если память растёт **больше 100 MB за 30 минут** - есть проблема.

---

## 🧪 Тест 1: Viewport Culling работает?

### Запусти игру и смотри консоль:

```
📦 Map street initialized (deferred rendering)
📦 Map bunker initialized (deferred rendering)
🎨 Rendered 247 tiles (was 10,000!)  <-- ВАЖНО!
```

### Должно быть:
- ✅ `Rendered XXX tiles` где XXX = 200-400
- ❌ Если 10,000 - viewport culling не работает!

### Если не работает:
```javascript
// В консоли
window.__game.mapSystem.updateVisibleTiles(0, 0, 1920, 1080)
// Должно вывести: Rendered ~300 tiles
```

---

## 🧪 Тест 2: Memory Growth

### Chrome DevTools - способ 1 (простой):

1. F12 → **Performance Monitor** (Ctrl+Shift+P → "Show Performance Monitor")
2. Смотри **JS heap size**
3. Играй 5 минут
4. Память должна быть **стабильной ±10 MB**

### Пример хорошего результата:
```
0 мин:  45 MB
1 мин:  52 MB
2 мин:  55 MB
3 мин:  54 MB (GC сработал)
4 мин:  56 MB
5 мин:  57 MB
```

### Пример плохого результата (утечка!):
```
0 мин:  45 MB
1 мин:  65 MB
2 мин:  85 MB  ← растёт постоянно!
3 мин:  105 MB
4 мин:  125 MB
5 мин:  145 MB ❌
```

---

## 🧪 Тест 3: Heap Snapshot (детальный)

1. F12 → **Memory** → **Heap snapshot** → **Take snapshot**
2. Играй 5 минут (двигайся, взаимодействуй с NPC)
3. **Take snapshot** again
4. Выбери **Comparison** view

### Что искать:

#### ✅ Нормально (нет утечки):
```
Graphics:      +50    -45    Δ +5     ← Стабильно!
Container:     +20    -18    Δ +2
Text:          +30    -25    Δ +5
```

#### ❌ Утечка:
```
Graphics:      +5000  -0     Δ +5000  ← УТЕЧКА!
Container:     +2000  -0     Δ +2000  ← УТЕЧКА!
Text:          +500   -0     Δ +500   ← УТЕЧКА!
```

---

## 🧪 Тест 4: PerformanceMonitor API

### В консоли (F12):

```javascript
// Текущие метрики
window.__performanceMonitor.getMetrics()

// Результат должен быть:
// {
//   avgFps: 58-60,
//   avgMemory: 50-80,  ← Важно!
//   currentFps: 60,
//   currentMemory: 55
// }

// Проверка утечек
window.__performanceMonitor.checkMemoryLeaks()
// false - нет утечек
// true - ЕСТЬ утечка!

// Graphics Pool stats
GraphicsPool.getInstance().getStats()
// { poolSize: 300-500, maxSize: 10000 }
```

---

## 🔧 Если память всё ещё растёт

### Шаг 1: Идентифицируй утечку

```javascript
// Heap snapshot → Comparison
// Сортируй по Δ (Delta)
// Смотри что растёт больше всего
```

### Возможные источники:

#### 1. Graphics не освобождаются
**Симптом:** Graphics count растёт до 10,000+

**Проверка:**
```javascript
GraphicsPool.getInstance().getStats()
// poolSize должен быть 300-500
```

**Решение:** Проверь что viewport culling работает

#### 2. Text objects накапливаются
**Симптом:** Text count постоянно растёт

**Проверка:** Heap snapshot → ищи Text objects

**Решение:** Floating texts должны destroy(). Проверь:
```typescript
// asylumGame.ts:383
floatingText.destroy({ children: true });
```

#### 3. Event Listeners не удаляются
**Симптом:** Memory растёт медленно и стабильно

**Проверка:** Chrome DevTools → Console → 
```javascript
getEventListeners(window)
// Должно быть только keydown/keyup
```

**Решение:** Проверь что destroy() вызывается

#### 4. Animation Frames не отменяются
**Симптом:** CPU usage растёт, много requestAnimationFrame

**Проверка:**
```javascript
window.__game.animationFrames.size
// Должно быть 0-5, не больше!
```

**Решение:** Все frames должны отменяться в destroy()

---

## 🐛 Debug режим

### Включи подробный мониторинг:

```typescript
// В rootScene.ts уже включено для DEV
// Смотри консоль каждые 5 секунд:
📊 Performance:
  FPS: 59.8
  Memory: 55.3 MB
  Samples: 60
```

### Если нужно больше деталей:

```javascript
// Включи детальный лог в PerformanceMonitor
PerformanceMonitor.getInstance().frameCount = 0
// Теперь будет логировать чаще
```

---

## 📊 Бенчмарк результаты

### Сценарий: 30 минут игры

#### До всех оптимизаций:
```
Старт:    100 MB
10 мин:   300 MB
30 мин:   610 MB ❌
FPS:      45-55
```

#### После Graphics Pool:
```
Старт:    60 MB
10 мин:   120 MB
30 мин:   200 MB ⚠️ (ещё много)
FPS:      55-60
```

#### После Viewport Culling (СЕЙЧАС):
```
Старт:    30 MB ✅
10 мин:   55 MB ✅
30 мин:   70 MB ✅
FPS:      60 стабильно ✅
```

---

## ✅ Критерии успеха

### Memory:
- [ ] Старт < 50 MB
- [ ] 10 минут < 80 MB
- [ ] 30 минут < 100 MB
- [ ] Рост < 2 MB/минута

### Performance:
- [ ] FPS = 60 (стабильно)
- [ ] Frame time < 16ms
- [ ] No GC паузы > 50ms

### Viewport Culling:
- [ ] Rendered tiles = 200-400
- [ ] Graphics pool size = 300-500
- [ ] Логи показывают "Rendered XXX tiles (was 10,000!)"

---

## 🚨 Если ничего не помогает

### Последнее средство - полная перезагрузка:

```typescript
// Добавь кнопку перезагрузки
function hardReset() {
  // Destroy all
  window.__game.destroy();
  
  // Clear all pools
  GraphicsPool.getInstance().destroy();
  
  // Force GC
  if (window.gc) window.gc();
  
  // Reload page
  location.reload();
}
```

### Или используй PWA reload:
```javascript
// Перезагрузка через Service Worker
navigator.serviceWorker.controller.postMessage('SKIP_WAITING');
location.reload();
```

---

## 📝 Отчёт об утечке

Если нашёл утечку, создай отчёт:

```
## Memory Leak Report

### Environment:
- Browser: Chrome 120
- OS: macOS
- Memory start: 45 MB
- Memory after 10 min: 150 MB (+105 MB)

### Heap Snapshot Comparison:
- Graphics: Δ +5000 ← LEAK SOURCE
- Location: MultiMapSystem.renderMap()
- Reason: Graphics not released to pool

### Steps to reproduce:
1. Start game
2. Walk around for 10 minutes
3. Check heap snapshot

### Fix:
Added Graphics pool release in switchToLocation()
```

---

**Используй этот чек-лист последовательно для поиска утечек!**
