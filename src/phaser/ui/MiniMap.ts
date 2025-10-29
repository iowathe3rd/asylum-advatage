import Phaser from 'phaser';

import { MAP_HEIGHT, MAP_WIDTH, TILE_SIZE } from '@/game/config/constants';
import type { LocationDefinition, ZoneDefinition, TransitionDefinition } from '@/game/data/locations';
import type { Position } from '@/types/game';

const MINIMAP_PADDING = 6;
const MINIMAP_BACKGROUND = 0x020617;
const MINIMAP_BORDER = 0x38bdf8;
const PLAYER_COLOR = 0xffffff;
const PLAYER_SIZE = 4;
const TRANSITION_COLOR = 0x8b5cf6;
const TRANSITION_SIZE = 4;

export class MiniMap extends Phaser.GameObjects.Container {
  private readonly mapWidth: number;
  private readonly mapHeight: number;
  private readonly background: Phaser.GameObjects.Graphics;
  private readonly mapGraphics: Phaser.GameObjects.Graphics;
  private readonly transitionGraphics: Phaser.GameObjects.Graphics;
  private readonly playerGraphics: Phaser.GameObjects.Graphics;
  private mapScaleX = 1;
  private mapScaleY = 1;

  constructor(scene: Phaser.Scene, x: number, y: number, width: number, height: number) {
    super(scene, x, y);

    this.mapWidth = width;
    this.mapHeight = height;

    this.background = scene.add.graphics();
    this.mapGraphics = scene.add.graphics();
    this.transitionGraphics = scene.add.graphics();
    this.playerGraphics = scene.add.graphics();

    this.add([this.background, this.mapGraphics, this.transitionGraphics, this.playerGraphics]);

    this.drawBackground();

    // Pre-draw player marker
    this.playerGraphics.fillStyle(PLAYER_COLOR, 1);
    this.playerGraphics.fillCircle(0, 0, PLAYER_SIZE);
  }

  public setLocation(location: LocationDefinition): void {
    this.mapGraphics.clear();
    this.transitionGraphics.clear();

    const usableWidth = this.mapWidth - MINIMAP_PADDING * 2;
    const usableHeight = this.mapHeight - MINIMAP_PADDING * 2;

    this.mapScaleX = usableWidth / MAP_WIDTH;
    this.mapScaleY = usableHeight / MAP_HEIGHT;

    location.zones.forEach((zone) => this.drawZone(zone));
    location.transitions.forEach((transition) => this.drawTransition(transition));
  }

  public updatePlayerPosition(worldPosition: Position): void {
    const tileX = Phaser.Math.Clamp(worldPosition.x / TILE_SIZE, 0, MAP_WIDTH - 1);
    const tileY = Phaser.Math.Clamp(worldPosition.y / TILE_SIZE, 0, MAP_HEIGHT - 1);

    const drawX = MINIMAP_PADDING + tileX * this.mapScaleX;
    const drawY = MINIMAP_PADDING + tileY * this.mapScaleY;

    this.playerGraphics.setPosition(drawX, drawY);
  }

  private drawBackground(): void {
    this.background.clear();
    this.background.lineStyle(2, MINIMAP_BORDER, 0.8);
    this.background.fillStyle(MINIMAP_BACKGROUND, 0.9);
    this.background.fillRoundedRect(0, 0, this.mapWidth, this.mapHeight, 8);
    this.background.strokeRoundedRect(0, 0, this.mapWidth, this.mapHeight, 8);
  }

  private drawZone(zone: ZoneDefinition): void {
    const startX = MINIMAP_PADDING + zone.rect.x * this.mapScaleX;
    const startY = MINIMAP_PADDING + zone.rect.y * this.mapScaleY;
    const width = zone.rect.width * this.mapScaleX;
    const height = zone.rect.height * this.mapScaleY;

    this.mapGraphics.fillStyle(zone.floorTint, 0.9);
    this.mapGraphics.fillRoundedRect(startX, startY, width, height, 3);

    if (zone.border && zone.wallTint) {
      this.mapGraphics.lineStyle(1, zone.wallTint, 0.8);
      this.mapGraphics.strokeRoundedRect(startX, startY, width, height, 3);
    }
  }

  private drawTransition(transition: TransitionDefinition): void {
    const drawX = MINIMAP_PADDING + transition.position.x * this.mapScaleX;
    const drawY = MINIMAP_PADDING + transition.position.y * this.mapScaleY;

    this.transitionGraphics.fillStyle(TRANSITION_COLOR, 1);
    this.transitionGraphics.fillCircle(drawX, drawY, TRANSITION_SIZE);
  }
}
