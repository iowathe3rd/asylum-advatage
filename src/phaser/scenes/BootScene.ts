import Phaser from 'phaser';

/**
 * BootScene - Загрузка ассетов и инициализация
 */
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
    progressBox.fillStyle(0x0f172a, 0.8);
    progressBox.fillRect(width/2 - 160, height/2 - 25, 320, 50);
    
    const loadingText = this.add.text(width/2, height/2 - 50, 'ASYLUM NEON', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '32px',
      color: '#38bdf8',
    });
    loadingText.setOrigin(0.5, 0.5);
    
    const percentText = this.add.text(width/2, height/2, '0%', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '18px',
      color: '#ffffff',
    });
    percentText.setOrigin(0.5, 0.5);
    
    this.load.on('progress', (value: number) => {
      percentText.setText(Math.floor(value * 100) + '%');
      progressBar.clear();
      progressBar.fillStyle(0x38bdf8, 1);
      progressBar.fillRect(width/2 - 150, height/2 - 15, 300 * value, 30);
    });
    
    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
      percentText.destroy();
    });
    
    // Загрузка ассетов (когда будут)
    // this.load.image('player', 'assets/player.png');
    // this.load.spritesheet('npc', 'assets/npc.png', {
    //   frameWidth: 32,
    //   frameHeight: 32
    // });
  }

  create() {
    console.log('🎮 BootScene: Assets loaded, starting MainScene');
    this.scene.start('MainScene');
  }
}
