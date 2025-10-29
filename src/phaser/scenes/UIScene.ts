import Phaser from 'phaser';
import type { GameState } from '@/types/game';
import type { LocationDefinition } from '@/game/data/locations';

/**
 * UIScene - UI overlay (всегда сверху)
 */
export class UIScene extends Phaser.Scene {
  private gameState!: GameState;
  private locationText!: Phaser.GameObjects.Text;
  private timeText!: Phaser.GameObjects.Text;
  private energyText!: Phaser.GameObjects.Text;
  private moodText!: Phaser.GameObjects.Text;
  private intoxText!: Phaser.GameObjects.Text;
  
  // Кэш для оптимизации (обновляем только при изменении)
  private lastEnergy = -1;
  private lastMood = -1;
  private lastIntox = -1;
  private lastTime = '';
  private lastLocation = '';

  constructor() {
    super({ key: 'UIScene' });
  }

  init(data: { gameState: GameState }) {
    this.gameState = data.gameState;
  }

  create() {
    // UI всегда сверху
    this.scene.bringToTop();

    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Location display
    this.locationText = this.add.text(20, 20, 'Улица', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '22px',
      color: '#38bdf8',
      stroke: '#000000',
      strokeThickness: 4
    });

    // Time display
    this.timeText = this.add.text(20, 50, '23:00', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '28px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4
    });

    // Stats panel
    const statsPanel = this.add.graphics();
    statsPanel.fillStyle(0x0f172a, 0.9);
    statsPanel.lineStyle(2, 0x38bdf8);
    statsPanel.fillRoundedRect(width - 220, 20, 200, 140, 8);

    // Stats texts
    this.energyText = this.add.text(width - 200, 40, 'ЭНЕРГИЯ: 100', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '14px',
      color: '#22d3ee'
    });

    this.moodText = this.add.text(width - 200, 70, 'НАСТРОЙ: 50', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '14px',
      color: '#fbbf24'
    });

    this.intoxText = this.add.text(width - 200, 100, 'ОПЬЯНЕНИЕ: 0', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '14px',
      color: '#ec4899'
    });

    // Controls hint
    this.add.text(20, height - 40, 'WASD - Move | E - Interact | I - Inventory', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '14px',
      color: '#94a3b8'
    });

    // Listen for game state updates from MainScene
    const mainScene = this.scene.get('MainScene');
    mainScene.events.on('gameStateUpdate', (state: GameState) => {
      this.gameState = state;
    });

    mainScene.events.on('locationChanged', (_locationId: string, locationDef: LocationDefinition) => {
      this.updateLocationText(locationDef.name);
    });

    console.log('✅ UIScene created');
  }

  update() {
    if (!this.gameState) return;

    // Update ONLY if values changed (оптимизация!)
    const energy = Math.round(this.gameState.player.energy);
    const mood = Math.round(this.gameState.player.mood);
    const intox = Math.round(this.gameState.player.intoxication);
    const timeStr = `${this.gameState.time.hour.toString().padStart(2, '0')}:${this.gameState.time.minute.toString().padStart(2, '0')}`;
    const locationName = this.getLocationName(this.gameState.player.currentLocation);

    if (energy !== this.lastEnergy) {
      this.energyText.setText(`ЭНЕРГИЯ: ${energy}`);
      this.lastEnergy = energy;
    }

    if (mood !== this.lastMood) {
      this.moodText.setText(`НАСТРОЙ: ${mood}`);
      this.lastMood = mood;
    }

    if (intox !== this.lastIntox) {
      this.intoxText.setText(`ОПЬЯНЕНИЕ: ${intox}`);
      this.lastIntox = intox;
    }

    if (timeStr !== this.lastTime) {
      this.timeText.setText(timeStr);
      this.lastTime = timeStr;
    }

    if (locationName !== this.lastLocation) {
      this.updateLocationText(locationName);
    }
  }

  private updateLocationText(name: string): void {
    this.locationText.setText(name.toUpperCase());
    this.lastLocation = name;
  }

  private getLocationName(location: GameState['player']['currentLocation']): string {
    switch (location) {
      case 'street':
        return 'Улица';
      case 'bunker':
        return 'Бункер';
      default:
        return location;
    }
  }
}
