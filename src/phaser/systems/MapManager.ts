import Phaser from 'phaser';

import { MAP_HEIGHT, MAP_WIDTH, TILE_SIZE } from '@/game/config/constants';
import { LOCATION_DEFINITIONS, type LocationDefinition, type TransitionDefinition } from '@/game/data/locations';
import type { MapLocation, Position, Zone } from '@/types/game';

const TILE_VOID = 0;
const TILE_FLOOR = 1;
const TILE_WALL = 2;
const TILE_TRANSITION = 3;

type ZoneMap = (Zone | null)[][];

/**
 * MapManager - управление картами и переходами между локациями.
 */
export class MapManager {
  private scene: Phaser.Scene;
  private map?: Phaser.Tilemaps.Tilemap;
  private layer?: Phaser.Tilemaps.TilemapLayer;
  private definition: LocationDefinition;
  private zoneMap: ZoneMap = [];
  private transitions: TransitionDefinition[] = [];
  private transitionMap: Map<string, TransitionDefinition> = new Map();
  private borderGraphics?: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, initialLocation: MapLocation = 'street') {
    this.scene = scene;
    this.definition = LOCATION_DEFINITIONS[initialLocation];
    this.loadLocation(initialLocation);
  }

  public loadLocation(location: MapLocation): void {
    if (!LOCATION_DEFINITIONS[location]) {
      throw new Error(`Unknown location: ${location}`);
    }

    this.definition = LOCATION_DEFINITIONS[location];
    this.transitions = [...this.definition.transitions];
    this.transitionMap = new Map(
      this.transitions.map((transition) => [`${transition.position.x},${transition.position.y}`, transition])
    );

    const { data, zoneMap } = this.generateMapData(this.definition);
    this.zoneMap = zoneMap;

    // Destroy previous layers/map to prevent leaks
    if (this.layer) {
      this.layer.destroy();
      this.layer = undefined;
    }
    if (this.map) {
      this.map.destroy();
      this.map = undefined;
    }
    if (this.borderGraphics) {
      this.borderGraphics.destroy();
      this.borderGraphics = undefined;
    }

    this.createTilesetTexture();

    this.map = this.scene.make.tilemap({
      data,
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE,
    });

    const tileset = this.map.addTilesetImage('tileset-temp', 'tileset-temp', TILE_SIZE, TILE_SIZE, 0, 0, 0);
    if (!tileset) {
      throw new Error('Failed to create tileset-temp');
    }

    this.layer = this.map.createLayer(0, tileset, 0, 0) ?? undefined;
    if (!this.layer) {
      throw new Error('Failed to create tile layer');
    }

    // Walls collide, other tiles are walkable
    this.layer.setCollision([TILE_WALL]);

    this.applyTileStyles();

    // Update physics world bounds to match tilemap size
    this.scene.physics.world.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);

    // Draw borders for visual clarity
    this.drawBorders();

    console.log(`✅ Map loaded: ${this.definition.name}`);
  }

  public switchTo(location: MapLocation): void {
    this.loadLocation(location);
  }

  public getCurrentLocation(): LocationDefinition {
    return this.definition;
  }

  public getCurrentLocationId(): MapLocation {
    return this.definition.id;
  }

  public getCollisionLayer(): Phaser.Tilemaps.TilemapLayer | undefined {
    return this.layer;
  }

  public getSpawnWorldPosition(): Phaser.Math.Vector2 {
    const spawn = this.definition.spawn;
    const { x, y } = this.tileToWorld(spawn);
    return new Phaser.Math.Vector2(x, y);
  }

  public tileToWorld(tile: Position): Position {
    return {
      x: tile.x * TILE_SIZE + TILE_SIZE / 2,
      y: tile.y * TILE_SIZE + TILE_SIZE / 2,
    };
  }

  public worldToTile(world: Position): Position {
    return {
      x: Phaser.Math.Clamp(Math.floor(world.x / TILE_SIZE), 0, MAP_WIDTH - 1),
      y: Phaser.Math.Clamp(Math.floor(world.y / TILE_SIZE), 0, MAP_HEIGHT - 1),
    };
  }

  public getTransitionAt(tile: Position): TransitionDefinition | undefined {
    return this.transitionMap.get(`${tile.x},${tile.y}`);
  }

  public getZoneAt(tile: Position): Zone | null {
    return this.zoneMap[tile.y]?.[tile.x] ?? null;
  }

  public getTransitions(): TransitionDefinition[] {
    return this.transitions;
  }

  public destroy(): void {
    if (this.layer) {
      this.layer.destroy();
      this.layer = undefined;
    }
    if (this.map) {
      this.map.destroy();
      this.map = undefined;
    }
    if (this.borderGraphics) {
      this.borderGraphics.destroy();
      this.borderGraphics = undefined;
    }
  }

  private generateMapData(definition: LocationDefinition): { data: number[][]; zoneMap: ZoneMap } {
    const data: number[][] = Array.from({ length: MAP_HEIGHT }, () => Array(MAP_WIDTH).fill(TILE_VOID));
    const zoneMap: ZoneMap = Array.from({ length: MAP_HEIGHT }, () => Array(MAP_WIDTH).fill(null));
    const doorwayLookup = new Map<string, Zone>();

    definition.doorways?.forEach((doorway) => {
      doorwayLookup.set(`${doorway.position.x},${doorway.position.y}`, doorway.zone);
    });

    definition.zones.forEach((zone) => {
      const startX = Phaser.Math.Clamp(zone.rect.x, 0, MAP_WIDTH - 1);
      const startY = Phaser.Math.Clamp(zone.rect.y, 0, MAP_HEIGHT - 1);
      const endX = Phaser.Math.Clamp(zone.rect.x + zone.rect.width - 1, 0, MAP_WIDTH - 1);
      const endY = Phaser.Math.Clamp(zone.rect.y + zone.rect.height - 1, 0, MAP_HEIGHT - 1);

      for (let y = startY; y <= endY; y++) {
        for (let x = startX; x <= endX; x++) {
          const key = `${x},${y}`;
          const doorwayZone = doorwayLookup.get(key);
          const isDoorway = doorwayZone !== undefined;
          const isBorder = zone.border && (x === startX || x === endX || y === startY || y === endY);
          const walkable = (zone.walkable && !isBorder) || isDoorway;

          data[y][x] = walkable ? TILE_FLOOR : TILE_WALL;
          zoneMap[y][x] = isDoorway ? doorwayZone : zone.id;
        }
      }
    });

    // Apply transitions (they remain walkable)
    definition.transitions.forEach((transition) => {
      const { x, y } = transition.position;
      if (x >= 0 && x < MAP_WIDTH && y >= 0 && y < MAP_HEIGHT) {
        data[y][x] = TILE_TRANSITION;
      }
    });

    return { data, zoneMap };
  }

  private createTilesetTexture(): void {
    const key = 'tileset-temp';
    if (this.scene.textures.exists(key)) {
      this.scene.textures.remove(key);
    }

    const tileConfigs = [
      { index: TILE_VOID, color: 0x020617, alpha: 0.35, grid: false },
      { index: TILE_FLOOR, color: 0x1e293b, alpha: 1, grid: true },
      { index: TILE_WALL, color: 0x0f172a, alpha: 1, grid: true },
      { index: TILE_TRANSITION, color: 0x8b5cf6, alpha: 1, grid: true },
    ];

    const canvasTexture = this.scene.textures.createCanvas(key, TILE_SIZE * tileConfigs.length, TILE_SIZE);
    if (!canvasTexture) {
      throw new Error('Failed to create canvas texture');
    }

    const ctx = canvasTexture.context;

    tileConfigs.forEach((config, idx) => {
      const color = Phaser.Display.Color.IntegerToRGB(config.color);
      ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${config.alpha})`;
      ctx.fillRect(idx * TILE_SIZE, 0, TILE_SIZE, TILE_SIZE);

      if (config.grid) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
        ctx.lineWidth = 1;
        ctx.strokeRect(idx * TILE_SIZE, 0, TILE_SIZE, TILE_SIZE);
      }
    });

    canvasTexture.refresh();
  }

  private applyTileStyles(): void {
    if (!this.layer) {
      return;
    }

    this.layer.forEachTile((tile) => {
      if (tile.index === TILE_VOID) {
        tile.alpha = 0.35;
      }
    });

    this.definition.zones.forEach((zone) => {
      const startX = Phaser.Math.Clamp(zone.rect.x, 0, MAP_WIDTH - 1);
      const startY = Phaser.Math.Clamp(zone.rect.y, 0, MAP_HEIGHT - 1);
      const endX = Phaser.Math.Clamp(zone.rect.x + zone.rect.width - 1, 0, MAP_WIDTH - 1);
      const endY = Phaser.Math.Clamp(zone.rect.y + zone.rect.height - 1, 0, MAP_HEIGHT - 1);

      for (let y = startY; y <= endY; y++) {
        for (let x = startX; x <= endX; x++) {
          const tile = this.layer!.getTileAt(x, y);
          if (!tile) {
            continue;
          }
          const isBorder = zone.border && (x === startX || x === endX || y === startY || y === endY);
          if (isBorder && zone.wallTint && tile.index === TILE_WALL) {
            tile.tint = zone.wallTint;
          } else if (!isBorder && tile.index === TILE_FLOOR) {
            tile.tint = zone.floorTint;
          }
        }
      }
    });

    this.transitions.forEach((transition) => {
      const tile = this.layer!.getTileAt(transition.position.x, transition.position.y);
      if (tile) {
        tile.tint = 0x8b5cf6;
        tile.alpha = 0.95;
      }
    });
  }

  private drawBorders(): void {
    if (!this.map) {
      return;
    }

    const graphics = this.scene.add.graphics();
    graphics.setScrollFactor(1);
    graphics.setDepth((this.layer?.depth ?? 0) + 0.5);

    // Outer world border
    graphics.lineStyle(2, 0x38bdf8, 0.4);
    graphics.strokeRect(0, 0, this.map.widthInPixels, this.map.heightInPixels);

    // Highlight walkable zones
    graphics.lineStyle(1, 0xffffff, 0.25);
    this.definition.zones.forEach((zone) => {
      const x = zone.rect.x * TILE_SIZE;
      const y = zone.rect.y * TILE_SIZE;
      const w = zone.rect.width * TILE_SIZE;
      const h = zone.rect.height * TILE_SIZE;
      graphics.strokeRect(x, y, w, h);
    });

    this.borderGraphics = graphics;
  }
}
