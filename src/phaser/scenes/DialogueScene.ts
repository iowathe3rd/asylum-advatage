import Phaser from 'phaser';

import type { DialoguePayload } from '@/phaser/systems/NPCInteractionManager';
import type { NPCInteractionManager } from '@/phaser/systems/NPCInteractionManager';

const PANEL_WIDTH = 520;
const PANEL_HEIGHT = 220;
const OPTION_GAP = 28;

export class DialogueScene extends Phaser.Scene {
  public static readonly KEY = 'DialogueScene';

  private manager!: NPCInteractionManager;
  private container!: Phaser.GameObjects.Container;
  private nameText!: Phaser.GameObjects.Text;
  private bodyText!: Phaser.GameObjects.Text;
  private optionTexts: Phaser.GameObjects.Text[] = [];
  private optionArrow!: Phaser.GameObjects.Text;
  private active = false;

  constructor() {
    super({ key: DialogueScene.KEY });
  }

  init(data: { manager: NPCInteractionManager }) {
    this.manager = data.manager;
  }

  create(): void {
    this.scene.bringToTop();
    this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');

    const { width, height } = this.scale;
    this.container = this.add.container(width / 2, height - PANEL_HEIGHT / 2 - 40).setVisible(false).setDepth(2000);

    const bg = this.add.rectangle(0, 0, PANEL_WIDTH, PANEL_HEIGHT, 0x050816, 0.94)
      .setStrokeStyle(2, 0x38bdf8, 1)
      .setOrigin(0.5);

    this.nameText = this.add.text(-PANEL_WIDTH / 2 + 24, -PANEL_HEIGHT / 2 + 20, '', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '18px',
      color: '#38bdf8',
    }).setOrigin(0, 0.5);

    this.bodyText = this.add.text(-PANEL_WIDTH / 2 + 24, -PANEL_HEIGHT / 2 + 60, '', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '16px',
      color: '#f8fafc',
      wordWrap: { width: PANEL_WIDTH - 48 },
      lineSpacing: 6,
    }).setOrigin(0, 0);

    this.optionArrow = this.add.text(-PANEL_WIDTH / 2 + 10, 0, '➤', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '16px',
      color: '#38bdf8',
    }).setOrigin(0, 0.5);

    this.container.add([bg, this.nameText, this.bodyText, this.optionArrow]);

    this.manager.on('dialogue:open', (payload: DialoguePayload) => this.open(payload));
    this.manager.on('dialogue:update', (payload: DialoguePayload) => this.updateNode(payload));
    this.manager.on('dialogue:close', () => this.hide());

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.manager.off('dialogue:open');
      this.manager.off('dialogue:update');
      this.manager.off('dialogue:close');
    });
  }

  private open(payload: DialoguePayload): void {
    this.active = true;
    this.container.setVisible(true);
    this.updateNode(payload);
  }

  private updateNode(payload: DialoguePayload): void {
    if (!this.active) {
      this.container.setVisible(true);
      this.active = true;
    }

    this.nameText.setText(payload.npcName);
    this.bodyText.setText(payload.text);

    this.optionTexts.forEach((text) => text.destroy());
    this.optionTexts = [];

    const options = payload.options.length ? payload.options : [{ text: '...', nextId: undefined }];

    options.forEach((option, index) => {
      const text = this.add.text(-PANEL_WIDTH / 2 + 32, -20 + index * OPTION_GAP, option.text, {
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: '16px',
        color: '#cbd5f5',
      }).setOrigin(0, 0.5);
      this.optionTexts.push(text);
      this.container.add(text);
    });

    const offset = Math.min(payload.selectedIndex, this.optionTexts.length - 1) * OPTION_GAP;
    this.optionArrow.setY(-20 + offset);
  }

  private hide(): void {
    this.active = false;
    this.container.setVisible(false);
  }
}
