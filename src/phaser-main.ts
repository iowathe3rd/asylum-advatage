import Phaser from 'phaser';
import { BootScene } from '@/phaser/scenes/BootScene';
import { MainScene } from '@/phaser/scenes/MainScene';
import { UIScene } from '@/phaser/scenes/UIScene';
import { InventoryScene } from '@/phaser/scenes/InventoryScene';

/**
 * Phaser 3 Game Configuration
 * Оптимизированный для Hotline Miami стиля
 */
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#020617',
  parent: 'app',
  scene: [BootScene, MainScene, UIScene, InventoryScene],
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false, // Set to true for debugging
    }
  },
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  render: {
    pixelArt: true, // Hotline Miami pixel-perfect rendering!
    antialias: false,
    roundPixels: true,
  },
  fps: {
    target: 60,
    forceSetTimeOut: false
  },
  // Автоматическая оптимизация памяти
  autoFocus: true,
  disableContextMenu: true,
};

// Create game instance
const game = new Phaser.Game(config);

// Handle window resize
window.addEventListener('resize', () => {
  game.scale.resize(window.innerWidth, window.innerHeight);
});

// Expose game for debugging
if (import.meta.env.DEV) {
  (window as any).__phaserGame = game;
  console.log('🎮 Phaser Game initialized');
  console.log('📊 Memory will be automatically managed by Phaser');
  console.log('🔍 Access game via window.__phaserGame');
}

export default game;
