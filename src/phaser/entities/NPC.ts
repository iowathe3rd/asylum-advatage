import Phaser from 'phaser';

import type { NPCState, NPCType, Position } from '@/types/game';
import type { NPCTemplate } from '@/data/npcs';

const WANDER_INTERVAL = 2200;
const WANDER_SPEED = 55;

export class NPC extends Phaser.Physics.Arcade.Sprite {
  public id!: string;
  public npcType!: NPCType;
  private template!: NPCTemplate;
  private wanderRadius = 0;
  private originPosition!: Position;
  private wanderTimer = 0;
  private currentTarget?: Position;
  private behavior: 'idle' | 'wander' = 'idle';
  private paused = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'npc-temp');
    this.setDepth(6);

    scene.physics.add.existing(this);
    const body = this.getBody();
    body.setCircle(12, 4, 4);
    body.setCollideWorldBounds(true);
    body.setAllowGravity(false);
  }

  public configure(template: NPCTemplate, spawn: Position, behavior: 'idle' | 'wander' = 'idle', wanderRadius = 0): void {
    this.template = template;
    this.id = template.id;
    this.npcType = template.type;
    this.behavior = behavior;
    this.originPosition = { ...spawn };
    this.wanderRadius = wanderRadius;
    this.setPosition(spawn.x, spawn.y);
    this.enableBody(true, spawn.x, spawn.y, true, true);
    const body = this.getBody();
    body.setImmovable(behavior !== 'wander');
    this.paused = false;

    if (!this.scene.textures.exists('npc-temp')) {
      const graphics = this.scene.add.graphics();
      graphics.fillStyle(0xfacc15, 0.95);
      graphics.fillCircle(12, 12, 12);
      graphics.generateTexture('npc-temp', 24, 24);
      graphics.destroy();
    }

    this.setTexture('npc-temp');
    this.setTint(behavior === 'wander' ? 0xf97316 : 0x22d3ee);

    if (behavior === 'wander') {
      this.wanderTimer = 0;
      this.pickNewTarget();
    } else {
      body.setVelocity(0, 0);
      this.currentTarget = undefined;
    }
  }

  public update(_time: number, delta: number): void {
    if (!this.active) {
      return;
    }

    if (this.paused) {
      this.getBody().setVelocity(0, 0);
      return;
    }

    if (this.behavior === 'wander' && !this.currentTarget) {
      this.pickNewTarget();
    }

    if (!this.currentTarget) {
      return;
    }

    this.wanderTimer -= delta;
    if (this.wanderTimer <= 0) {
      this.pickNewTarget();
      return;
    }

    const body = this.getBody();
    if (!this.currentTarget) {
      return;
    }

    const direction = new Phaser.Math.Vector2(
      this.currentTarget.x - this.x,
      this.currentTarget.y - this.y
    );

    if (direction.lengthSq() < 4) {
      this.pickNewTarget();
      return;
    }

    direction.normalize().scale(WANDER_SPEED);
    body.setVelocity(direction.x, direction.y);
  }

  public exportState(): NPCState {
    return {
      id: this.template.id,
      name: this.template.name,
      type: this.template.type,
      position: { x: this.x, y: this.y },
      dialogue: this.template.dialogue,
      questId: this.template.questId,
      path: undefined,
    };
  }

  private pickNewTarget(): void {
    if (this.paused || this.wanderRadius <= 0 || this.behavior !== 'wander') {
      this.getBody().setVelocity(0, 0);
      this.currentTarget = undefined;
      return;
    }

    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const distance = Phaser.Math.FloatBetween(this.wanderRadius * 0.2, this.wanderRadius);
    const target = {
      x: this.originPosition.x + Math.cos(angle) * distance,
      y: this.originPosition.y + Math.sin(angle) * distance,
    };

    this.currentTarget = target;
    this.wanderTimer = WANDER_INTERVAL;
  }

  public deactivate(): void {
    const body = this.getBody();
    body.setVelocity(0, 0);
    this.disableBody(true, true);
    this.currentTarget = undefined;
    this.paused = false;
  }

  public stopMovement(): void {
    this.paused = true;
    this.getBody().setVelocity(0, 0);
    this.currentTarget = undefined;
  }

  public resumeBehavior(): void {
    this.paused = false;
    if (this.behavior === 'wander') {
      this.pickNewTarget();
    } else {
      this.getBody().setVelocity(0, 0);
    }
  }

  private getBody(): Phaser.Physics.Arcade.Body {
    return this.body as Phaser.Physics.Arcade.Body;
  }
}
