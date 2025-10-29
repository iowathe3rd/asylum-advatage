import Phaser from 'phaser';
import { Player } from '@/phaser/entities/Player';
import { MapManager } from '@/phaser/systems/MapManager';
import { TimeSystem } from '@/game/systems/TimeSystem';
import { LOCATION_DEFINITIONS } from '@/game/data/locations';
import type { GameState, PlayerState, MapLocation } from '@/types/game';
import { MiniMap } from '@/phaser/ui/MiniMap';
import { InventoryScene } from '@/phaser/scenes/InventoryScene';
import { createItem } from '@/data/items';
import { KEY_NPCS } from '@/data/npcs';
import { LOCATION_NPC_SPAWNS } from '@/game/data/npcPlacements';
import { ItemDrop } from '@/phaser/entities/ItemDrop';
import { NPC } from '@/phaser/entities/NPC';
import { DialogueScene } from '@/phaser/scenes/DialogueScene';
import { NPCInteractionManager } from '@/phaser/systems/NPCInteractionManager';
import type { InventoryItem } from '@/types/game';

/**
 * MainScene - Главная игровая сцена
 */
export class MainScene extends Phaser.Scene {
  private player!: Player;
  private mapManager!: MapManager;
  private timeSystem!: TimeSystem;
  private gameState!: GameState;
  private collisionCollider?: Phaser.Physics.Arcade.Collider;
  private interactKey!: Phaser.Input.Keyboard.Key;
  private interactPrompt!: Phaser.GameObjects.Text;
  private activeTransitionLabel: string | null = null;
  private minimap!: MiniMap;
  private isTransitioning = false;
  private inventoryOpen = false;
  private keyboard!: Phaser.Input.Keyboard.KeyboardPlugin;
  private inventoryKey!: Phaser.Input.Keyboard.Key;
  private consumeKey!: Phaser.Input.Keyboard.Key;
  private nextSlotKey!: Phaser.Input.Keyboard.Key;
  private dropGroup!: Phaser.Physics.Arcade.Group;
  private npcGroup!: Phaser.Physics.Arcade.Group;
  private contextPrompt!: Phaser.GameObjects.Text;
  private activeDrop?: ItemDrop;
  private activeNPC?: NPC;
  private npcCollider?: Phaser.Physics.Arcade.Collider;
  private interactionManager!: NPCInteractionManager;
  private dialogueActive = false;
  private dialogueUpKey!: Phaser.Input.Keyboard.Key;
  private dialogueDownKey!: Phaser.Input.Keyboard.Key;
  private dialogueAltUpKey!: Phaser.Input.Keyboard.Key;
  private dialogueAltDownKey!: Phaser.Input.Keyboard.Key;
  private dialogueCloseKey!: Phaser.Input.Keyboard.Key;

  constructor() {
    super({ key: 'MainScene' });
  }

  create() {
    console.log('🎮 MainScene: Creating game world');

    // Создать карту и игрока
    this.mapManager = new MapManager(this, 'street');

    this.player = new Player(this, 0, 0);
    this.add.existing(this.player);

    // Камера подготовлена, но начнем follow после позиционирования
    this.cameras.main.setBounds(0, 0, 100 * 32, 100 * 32);
    this.cameras.main.setBackgroundColor('#020617');

    // Инициализировать системы
    this.timeSystem = new TimeSystem();

    // Game state
    const starterItems = ['gin_tonic', 'energy_drink', 'cigarette_pack']
      .map((id) => createItem(id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    const initialPlayerState: PlayerState = {
      position: { x: this.player.x, y: this.player.y },
      direction: 'down',
      energy: 100,
      mood: 50,
      intoxication: 0,
      inventory: starterItems,
      activeInventoryIndex: 0,
      currentZone: 'street_entrance',
      currentLocation: 'street',
    };

    this.gameState = {
      player: initialPlayerState,
      time: this.timeSystem.getGameTime(),
      npcs: new Map(),
      quests: new Map(),
      events: [],
    };

    this.keyboard = this.input.keyboard!;
    this.interactKey = this.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.inventoryKey = this.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.I);
    this.consumeKey = this.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    this.nextSlotKey = this.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TAB);

    this.dialogueUpKey = this.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    this.dialogueDownKey = this.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
    this.dialogueAltUpKey = this.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.dialogueAltDownKey = this.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.dialogueCloseKey = this.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

    this.interactPrompt = this.add.text(this.cameras.main.width / 2, this.cameras.main.height - 80, '', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '18px',
      color: '#38bdf8',
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center',
    }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(1000).setVisible(false);

    this.minimap = new MiniMap(this, 20, 140, 180, 180);
    this.minimap.setScrollFactor(0).setDepth(900);
    this.add.existing(this.minimap);

    this.dropGroup = this.physics.add.group({
      classType: ItemDrop,
      runChildUpdate: false,
      maxSize: 32,
    });

    this.npcGroup = this.physics.add.group({
      classType: NPC,
      runChildUpdate: true,
      immovable: true,
      maxSize: 64,
    });

    this.physics.add.collider(this.player, this.npcGroup);

    this.contextPrompt = this.add.text(this.cameras.main.width / 2, this.cameras.main.height - 120, '', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '16px',
      color: '#f9fafb',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(1000).setVisible(false);

    this.interactionManager = new NPCInteractionManager();
    this.interactionManager.on('dialogue:open', () => {
      this.dialogueActive = true;
      this.contextPrompt.setVisible(false);
      this.player.setVelocity(0, 0);
      this.player.body?.stop();
    });
    this.interactionManager.on('dialogue:close', () => {
      this.dialogueActive = false;
    });

    this.scene.launch(DialogueScene.KEY, { manager: this.interactionManager });

    this.setupLocation('street');

    // Запустить UI сцену
    this.scene.launch('UIScene', { gameState: this.gameState });
    this.scene.launch(InventoryScene.KEY, { gameState: this.gameState });

    this.events.emit('inventoryUpdated');

    console.log('✅ MainScene: Game world created');
  }

  update(_time: number, delta: number) {
    if (this.isTransitioning) {
      this.player.setVelocity(0, 0);
      return;
    }

    // Handle input
    this.handleInput();

    const dialogueActive = this.dialogueActive;

    // Update player only if inventory closed and no dialogue
    if (!this.inventoryOpen && !dialogueActive) {
      this.player.update(_time, delta);
    } else {
      this.player.setVelocity(0, 0);
      this.player.body?.stop();
    }

    // Update game state
    this.gameState.player.position = { x: this.player.x, y: this.player.y };
    this.gameState.time = this.timeSystem.getGameTime();

    this.minimap.updatePlayerPosition({ x: this.player.x, y: this.player.y });

    // Update zone
    const tilePos = this.mapManager.worldToTile({ x: this.player.x, y: this.player.y });
    const zone = this.mapManager.getZoneAt(tilePos);
    if (zone) {
      this.gameState.player.currentZone = zone;
    }

    const playerWorld = { x: this.player.x, y: this.player.y };

    // Handle transitions
    const transition = this.mapManager.getTransitionAt(tilePos);
    if (transition) {
      this.showTransitionPrompt(transition.label);
      if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
        this.handleLocationTransition(transition);
      }
    } else {
      this.hideTransitionPrompt();
    }

    this.updateContextPrompt(playerWorld);
    this.syncNPCStates();

    // Emit state update to UI scene
    this.events.emit('gameStateUpdate', this.gameState);
  }

  private setupLocation(location: MapLocation, spawnTile?: { x: number; y: number }): void {
    if (this.mapManager.getCurrentLocationId() !== location) {
      this.mapManager.switchTo(location);
    }

    this.minimap.setLocation(LOCATION_DEFINITIONS[location]);

    const spawnWorld = spawnTile
      ? this.mapManager.tileToWorld(spawnTile)
      : this.mapManager.getSpawnWorldPosition();

    this.cameras.main.stopFollow();
    this.player.setPosition(spawnWorld.x, spawnWorld.y);
    this.player.body?.stop();
    this.interactPrompt.setVisible(false);
    this.activeTransitionLabel = null;

    // Update collider
    if (this.collisionCollider) {
      this.collisionCollider.destroy();
      this.collisionCollider = undefined;
    }

    const collisionLayer = this.mapManager.getCollisionLayer();
    if (collisionLayer) {
      this.collisionCollider = this.physics.add.collider(this.player, collisionLayer);
      if (this.npcCollider) {
        this.npcCollider.destroy();
      }
      this.npcCollider = this.physics.add.collider(this.npcGroup, collisionLayer);
    }

    // Update game state location info
    this.gameState.player.currentLocation = location;
    const zoneAtSpawn = this.mapManager.getZoneAt(this.mapManager.worldToTile(spawnWorld));
    if (zoneAtSpawn) {
      this.gameState.player.currentZone = zoneAtSpawn;
    }

    // Update camera bounds if needed
    if (collisionLayer) {
      this.cameras.main.setBounds(0, 0, collisionLayer.width, collisionLayer.height);
    }

    // Snap camera to spawn instantly before fade-in completes
    this.cameras.main.centerOn(spawnWorld.x, spawnWorld.y);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    this.spawnNPCs(location);

    // Notify other systems
    this.events.emit('locationChanged', location, LOCATION_DEFINITIONS[location]);

    console.log(`📍 Player moved to ${LOCATION_DEFINITIONS[location].name}`);
  }

  private handleLocationTransition(transition: ReturnType<MapManager['getTransitionAt']>): void {
    if (!transition) {
      return;
    }

    if (this.isTransitioning) {
      return;
    }

    this.isTransitioning = true;
    this.player.setVelocity(0, 0);
    this.player.body?.stop();
    this.hideTransitionPrompt();

    const camera = this.cameras.main;
    const onFadeOut = () => {
      camera.off(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, onFadeOut);

      this.setupLocation(transition.toLocation, transition.toPosition);

      camera.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE, () => {
        this.isTransitioning = false;
      });

      camera.fadeIn(350, 2, 6, 12);
    };

    camera.on(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, onFadeOut);
    camera.fadeOut(350, 2, 6, 12);

  }

  private showTransitionPrompt(label: string): void {
    if (this.activeTransitionLabel === label) {
      return;
    }
    this.activeTransitionLabel = label;
    this.interactPrompt.setText(`[E] ${label}`);
    this.interactPrompt.setVisible(true);
  }

  private hideTransitionPrompt(): void {
    if (this.activeTransitionLabel === null) {
      return;
    }
    this.activeTransitionLabel = null;
    this.interactPrompt.setVisible(false);
  }

  private updateContextPrompt(playerWorld: { x: number; y: number }): void {
    this.activeDrop = undefined;
    this.activeNPC = undefined;
    this.contextPrompt.setVisible(false);

    let bestDistance = Number.POSITIVE_INFINITY;
    let promptText: string | null = null;

    const npcs = this.npcGroup.getChildren() as NPC[];
    for (const npc of npcs) {
      if (!npc.active) {
        continue;
      }
      const distance = Phaser.Math.Distance.Between(playerWorld.x, playerWorld.y, npc.x, npc.y);
      if (distance < 110 && distance < bestDistance) {
        bestDistance = distance;
        this.activeNPC = npc;
        promptText = `[E] Поговорить — ${npc.exportState().name}`;
      }
    }

    const drops = this.dropGroup.getChildren() as ItemDrop[];
    for (const drop of drops) {
      if (!drop.active || !drop.visible || !drop.hasItem()) {
        continue;
      }
      const distance = Phaser.Math.Distance.Between(playerWorld.x, playerWorld.y, drop.x, drop.y);
      if (distance < 70 && distance < bestDistance) {
        bestDistance = distance;
        this.activeDrop = drop;
        this.activeNPC = undefined;
        promptText = `[E] ${drop.getPromptLabel()}`;
      }
    }

    if (this.interactionManager.isActive()) {
      return;
    }

    if (promptText) {
      this.contextPrompt.setText(promptText);
      this.contextPrompt.setVisible(true);
    }
  }

  private handleInput(): void {
    if (this.interactionManager.isActive()) {
      const upPressed = Phaser.Input.Keyboard.JustDown(this.dialogueUpKey) || Phaser.Input.Keyboard.JustDown(this.dialogueAltUpKey);
      const downPressed = Phaser.Input.Keyboard.JustDown(this.dialogueDownKey) || Phaser.Input.Keyboard.JustDown(this.dialogueAltDownKey);

      if (upPressed) {
        this.interactionManager.moveSelection(-1);
      } else if (downPressed) {
        this.interactionManager.moveSelection(1);
      } else if (Phaser.Input.Keyboard.JustDown(this.consumeKey) || Phaser.Input.Keyboard.JustDown(this.interactKey)) {
        this.interactionManager.confirmSelection();
      } else if (Phaser.Input.Keyboard.JustDown(this.dialogueCloseKey)) {
        this.interactionManager.close();
      }
      return;
    }

    if (Phaser.Input.Keyboard.JustDown(this.inventoryKey)) {
      this.toggleInventory();
    }

    if (Phaser.Input.Keyboard.JustDown(this.consumeKey)) {
      this.consumeActiveItem();
    }

    if (Phaser.Input.Keyboard.JustDown(this.nextSlotKey)) {
      this.cycleInventory();
    }

    if (this.activeNPC && Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      this.interactWithNPC(this.activeNPC);
      return;
    }

    if (this.activeDrop && Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      this.pickupDrop(this.activeDrop);
    }
  }

  private toggleInventory(): void {
    this.inventoryOpen = !this.inventoryOpen;
    this.events.emit('inventoryToggle', this.inventoryOpen);

    if (this.inventoryOpen) {
      this.player.setVelocity(0, 0);
      this.player.body?.stop();
    }
  }

  private cycleInventory(): void {
    if (this.gameState.player.inventory.length === 0) {
      return;
    }

    this.gameState.player.activeInventoryIndex =
      (this.gameState.player.activeInventoryIndex + 1) % this.gameState.player.inventory.length;
    this.events.emit('inventoryUpdated');
  }

  private consumeActiveItem(): void {
    const { player } = this.gameState;
    const activeIndex = Phaser.Math.Clamp(player.activeInventoryIndex, 0, Math.max(player.inventory.length - 1, 0));
    const item = player.inventory[activeIndex];
    if (!item) {
      return;
    }

    const dropItem: InventoryItem = { ...item, consumed: false };

    item.effects.forEach((effect) => {
      switch (effect.stat) {
        case 'energy':
          player.energy = Phaser.Math.Clamp(player.energy + effect.value, 0, 100);
          break;
        case 'mood':
          player.mood = Phaser.Math.Clamp(player.mood + effect.value, 0, 100);
          break;
        case 'intoxication':
          player.intoxication = Phaser.Math.Clamp(player.intoxication + effect.value, 0, 100);
          break;
        default:
          break;
      }
    });

    player.inventory.splice(activeIndex, 1);
    if (player.inventory.length === 0) {
      player.activeInventoryIndex = 0;
    } else {
      player.activeInventoryIndex = Phaser.Math.Clamp(activeIndex, 0, player.inventory.length - 1);
    }

    this.spawnItemDrop(dropItem, this.player.x, this.player.y - 8);

    this.events.emit('inventoryUpdated');
  }

  private spawnItemDrop(item: InventoryItem, x: number, y: number): void {
    const drop = this.dropGroup.get(x, y, 'item-drop') as ItemDrop | null;
    if (!drop) {
      return;
    }

    if (!this.textures.exists('item-drop')) {
      const graphics = this.add.graphics();
      graphics.fillStyle(0xa855f7, 0.95);
      graphics.fillCircle(8, 8, 8);
      graphics.generateTexture('item-drop', 16, 16);
      graphics.destroy();
    }

    drop.spawn(item, x, y);
  }

  private pickupDrop(drop: ItemDrop): void {
    const item = drop.pickup();
    if (!item) {
      return;
    }

    item.consumed = false;
    this.gameState.player.inventory.push(item);
    this.gameState.player.activeInventoryIndex = this.gameState.player.inventory.length - 1;

    this.contextPrompt.setVisible(false);
    this.events.emit('inventoryUpdated');
  }

  private spawnNPCs(location: MapLocation): void {
    const spawns = LOCATION_NPC_SPAWNS[location] ?? [];

    const npcs = this.npcGroup.getChildren() as NPC[];
    npcs.forEach((npc) => npc.deactivate());
    this.gameState.npcs.clear();

    for (const spawn of spawns) {
      const template = KEY_NPCS[spawn.templateId];
      if (!template) {
        continue;
      }

      const npc = this.npcGroup.get(spawn.position.x, spawn.position.y) as NPC | null;
      if (!npc) {
        continue;
      }

      npc.configure(template, spawn.position, spawn.behavior ?? 'idle', spawn.wanderRadius ?? 0);
      this.gameState.npcs.set(template.id, npc.exportState());
    }
  }

  private syncNPCStates(): void {
    const npcs = this.npcGroup.getChildren() as NPC[];
    npcs.forEach((npc) => {
      if (!npc.active) {
        this.gameState.npcs.delete(npc.id);
        return;
      }
      this.gameState.npcs.set(npc.id, npc.exportState());
    });
  }

  private interactWithNPC(npc: NPC): void {
    const started = this.interactionManager.beginInteraction(npc);
    if (!started) {
      return;
    }
    this.events.emit('npcInteract:start', npc.exportState());
  }
}
