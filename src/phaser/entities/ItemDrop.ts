import Phaser from 'phaser';

import type { InventoryItem } from '@/types/game';

export class ItemDrop extends Phaser.Physics.Arcade.Sprite {
  private itemData?: InventoryItem;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'item-drop');
  }

  public spawn(item: InventoryItem, x: number, y: number): void {
    this.itemData = { ...item };
    this.setTexture('item-drop');
    this.setPosition(x, y);
    this.setDepth(6);
    this.setActive(true);
    this.setVisible(true);

    const body = this.body as Phaser.Physics.Arcade.Body | undefined;
    if (body) {
      body.setEnable(true);
      body.setCircle(6, 2, 2);
      body.setAllowGravity(false);
      body.setImmovable(true);
      body.moves = false;
    }
  }

  public pickup(): InventoryItem | null {
    if (!this.itemData) {
      return null;
    }

    const item = { ...this.itemData };
    this.itemData = undefined;
    this.disableBody(true, true);
    return item;
  }

  public hasItem(): boolean {
    return Boolean(this.itemData);
  }

  public getPromptLabel(): string {
    return this.itemData ? `Подобрать ${this.itemData.name}` : 'Подобрать';
  }
}
