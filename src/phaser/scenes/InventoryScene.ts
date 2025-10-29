import Phaser from 'phaser';

import type { GameState, InventoryItem } from '@/types/game';

const PANEL_WIDTH = 360;
const PANEL_HEIGHT = 320;
const SLOT_SIZE = 70;
const SLOT_PADDING = 12;
const SLOTS_PER_ROW = 4;
const SLOT_ROWS = 3;

export class InventoryScene extends Phaser.Scene {
  public static readonly KEY = 'InventoryScene';
  private gameState!: GameState;
  private panel!: Phaser.GameObjects.Container;
  private slots: { background: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text }[] = [];
  private isVisible = false;
  private descriptionText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: InventoryScene.KEY });
  }

  init(data: { gameState: GameState }) {
    this.gameState = data.gameState;
  }

  create() {
    this.scene.bringToTop();
    this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');

    const { width, height } = this.scale;
    this.panel = this.add.container(width / 2, height / 2);

    const bg = this.add.rectangle(0, 0, PANEL_WIDTH, PANEL_HEIGHT, 0x050816, 0.94)
      .setStrokeStyle(2, 0x38bdf8, 1)
      .setOrigin(0.5);

    const title = this.add.text(0, -PANEL_HEIGHT / 2 + 32, 'ИНВЕНТАРЬ', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '24px',
      color: '#38bdf8',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5, 0.5);

    const hint = this.add.text(0, PANEL_HEIGHT / 2 - 36, 'I — закрыть | ENTER — использовать | TAB — след. слот', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '14px',
      color: '#94a3b8',
    }).setOrigin(0.5, 0.5);

    this.descriptionText = this.add.text(0, PANEL_HEIGHT / 2 - 70, '', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '14px',
      color: '#e2e8f0',
      wordWrap: { width: PANEL_WIDTH - 60 },
      align: 'center',
    }).setOrigin(0.5);

    this.panel.add([bg, title, hint, this.descriptionText]);

    // Build slots grid
    const startX = -((SLOTS_PER_ROW - 1) * (SLOT_SIZE + SLOT_PADDING)) / 2;
    const startY = -((SLOT_ROWS - 1) * (SLOT_SIZE + SLOT_PADDING)) / 2;

    for (let row = 0; row < SLOT_ROWS; row++) {
      for (let col = 0; col < SLOTS_PER_ROW; col++) {
        const x = startX + col * (SLOT_SIZE + SLOT_PADDING);
        const y = startY + row * (SLOT_SIZE + SLOT_PADDING);

        const slotBg = this.add.rectangle(x, y, SLOT_SIZE, SLOT_SIZE, 0x0b1220, 0.85)
          .setStrokeStyle(2, 0x1e293b)
          .setOrigin(0.5);

        const label = this.add.text(x, y, '', {
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '12px',
          color: '#e2e8f0',
          wordWrap: { width: SLOT_SIZE - 10 },
          align: 'center',
        }).setOrigin(0.5);

        this.panel.add([slotBg, label]);
        this.slots.push({ background: slotBg, label });
      }
    }

    this.panel.setVisible(false);

    const mainScene = this.scene.get('MainScene');
    mainScene.events.on('inventoryToggle', this.handleToggle, this);
    mainScene.events.on('inventoryUpdated', this.refresh, this);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      mainScene.events.off('inventoryToggle', this.handleToggle, this);
      mainScene.events.off('inventoryUpdated', this.refresh, this);
    });

    this.refresh();
  }

  private handleToggle(open: boolean) {
    if (open === this.isVisible) {
      return;
    }

    this.isVisible = open;
    this.panel.setVisible(open);
    this.cameras.main.fadeEffect.reset();

    if (open) {
      this.refresh();
      this.panel.setAlpha(0);
      this.panel.setScale(0.9);
      this.tweens.add({
        targets: this.panel,
        alpha: { from: 0, to: 1 },
        scale: { from: 0.9, to: 1 },
        ease: Phaser.Math.Easing.Cubic.Out,
        duration: 150,
      });
    }
  }

  private refresh() {
    const items = this.gameState.player.inventory;
    const activeIndex = this.gameState.player.activeInventoryIndex ?? 0;

    let description = 'Пусто';

    this.slots.forEach((slot, index) => {
      const item = items[index];
      if (item) {
        const isActive = index === activeIndex && !item.consumed;
        slot.background.setStrokeStyle(2, isActive ? 0x38bdf8 : 0x1e293b, item.consumed ? 0.2 : 1);
        slot.background.setFillStyle(item.consumed ? 0x111827 : 0x0b1220, item.consumed ? 0.5 : 0.85);
        slot.label.setText(item.consumed ? `${item.name}\n(исп.)` : item.name);
        slot.label.setAlpha(1);
        if (index === activeIndex) {
          description = item.consumed ? 'Предмет уже использован' : this.describeItem(item);
        }
      } else {
        slot.background.setStrokeStyle(2, 0x1e293b, 1);
        slot.background.setFillStyle(0x0b1220, 0.4);
        slot.label.setText('');
        slot.label.setAlpha(0.35);
      }
    });

    this.descriptionText.setText(description);
  }

  private describeItem(item: InventoryItem): string {
    const effects = item.effects
      .map((effect) => `${effect.stat}: ${effect.value > 0 ? '+' : ''}${effect.value}`)
      .join(', ');
    return `${item.name} — ${effects}`;
  }
}
