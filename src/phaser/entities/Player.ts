import Phaser from 'phaser';

/**
 * Player - Игрок с физикой и управлением
 */
export class Player extends Phaser.Physics.Arcade.Sprite {
  private speed = 200;
  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    UP: Phaser.Input.Keyboard.Key;
    DOWN: Phaser.Input.Keyboard.Key;
    LEFT: Phaser.Input.Keyboard.Key;
    RIGHT: Phaser.Input.Keyboard.Key;
  };
  
  constructor(scene: Phaser.Scene, x: number, y: number) {
    // Создать временную текстуру для игрока
    const graphics = scene.add.graphics();
    graphics.fillStyle(0x38bdf8);
    graphics.fillCircle(16, 16, 14);
    graphics.lineStyle(2, 0xffffff, 0.8);
    graphics.strokeCircle(16, 16, 14);
    graphics.generateTexture('player-temp', 32, 32);
    graphics.destroy();
    
    super(scene, x, y, 'player-temp');

    // Центрируем спрайт, чтобы координаты совпадали с сеткой
    this.setOrigin(0.5, 0.5);

    // Добавить физику
    scene.physics.add.existing(this);
    this.setCollideWorldBounds(true);

    const body = this.body as Phaser.Physics.Arcade.Body | undefined;
    if (body) {
      body.setCircle(12, 4, 4);
      body.offset.set(4, 4);
    }

    this.setDepth(10);
    
    // Setup input
    this.keys = scene.input.keyboard!.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
      UP: Phaser.Input.Keyboard.KeyCodes.UP,
      DOWN: Phaser.Input.Keyboard.KeyCodes.DOWN,
      LEFT: Phaser.Input.Keyboard.KeyCodes.LEFT,
      RIGHT: Phaser.Input.Keyboard.KeyCodes.RIGHT,
    }) as any;
    
    console.log('✅ Player created at', x, y);
  }

  update(_time: number, _delta: number) {
    const velocity = new Phaser.Math.Vector2(0, 0);

    // WASD + Arrow keys movement
    if (this.keys.W.isDown || this.keys.UP.isDown) {
      velocity.y = -1;
    }
    if (this.keys.S.isDown || this.keys.DOWN.isDown) {
      velocity.y = 1;
    }
    if (this.keys.A.isDown || this.keys.LEFT.isDown) {
      velocity.x = -1;
    }
    if (this.keys.D.isDown || this.keys.RIGHT.isDown) {
      velocity.x = 1;
    }

    // Normalize diagonal movement
    velocity.normalize();
    
    // Apply velocity
    this.setVelocity(
      velocity.x * this.speed,
      velocity.y * this.speed
    );
  }
}
