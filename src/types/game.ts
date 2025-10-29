import type { GameObjects, Scene } from "phaser";

export type Position = {
  x: number;
  y: number;
};

export type Direction = "up" | "down" | "left" | "right";

export type TileType = "floor" | "wall" | "door" | "decor" | "void" | "transition";

export type MapLocation = "street" | "bunker";

export type Zone = "street_entrance" | "corridor" | "main_hall" | "bar" | "vip" | "backstage" | "chill" | "roof";

export type GameTime = {
  hour: number;
  minute: number;
  totalMinutes: number;
};

export type PlayerState = {
  position: Position;
  direction: Direction;
  energy: number;
  mood: number;
  intoxication: number;
  inventory: InventoryItem[];
  activeInventoryIndex: number;
  currentZone: Zone;
  currentLocation: MapLocation;
};

export type TransitionData = {
  targetLocation: MapLocation;
  targetPosition: Position;
};

export type InventoryItem = {
  id: string;
  name: string;
  type: "drink" | "cigarette";
  effects: ItemEffect[];
  consumed: boolean;
};

export type ItemEffect = {
  stat: "energy" | "mood" | "intoxication" | "social";
  value: number;
  duration: number;
};

export type NPCType = "key" | "crowd";

export type NPCState = {
  id: string;
  name: string;
  type: NPCType;
  position: Position;
  dialogue?: DialogueNode[];
  questId?: string;
  sprite?: GameObjects.GameObject;
  path?: Position[];
};

export type DialogueNode = {
  id: string;
  text: string;
  options?: DialogueOption[];
  effects?: (() => void)[];
};

export type DialogueOption = {
  text: string;
  nextId?: string;
  action?: () => void;
};

export type Quest = {
  id: string;
  title: string;
  description: string;
  type: "search" | "dialogue" | "minigame" | "delivery";
  npcId: string;
  reward: InventoryItem;
  completed: boolean;
  active: boolean;
  steps: QuestStep[];
};

export type QuestStep = {
  id: string;
  description: string;
  completed: boolean;
  trigger?: (state: GameState) => boolean;
};

export type GameState = {
  player: PlayerState;
  time: GameTime;
  npcs: Map<string, NPCState>;
  quests: Map<string, Quest>;
  events: GameEvent[];
  failureState?: FailureType;
  scene?: Scene;
};

export type GameEvent = {
  id: string;
  triggerTime?: number;
  condition?: (state: GameState) => boolean;
  action: (state: GameState) => void;
  triggered: boolean;
};

export type FailureType = "overdose" | "bad_mood" | "face_control" | "time_up";

export type Tile = {
  type: TileType;
  position: Position;
  zone: Zone;
  walkable: boolean;
  sprite?: GameObjects.GameObject;
  transitionData?: TransitionData;
};
