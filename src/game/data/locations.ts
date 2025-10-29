import type { MapLocation, Position, Zone } from "@/types/game";

export type TileRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ZoneDefinition = {
  id: Zone;
  rect: TileRect;
  walkable: boolean;
  floorTint: number;
  wallTint?: number;
  border?: boolean;
};

export type TransitionDefinition = {
  position: Position; // tile coordinates
  toLocation: MapLocation;
  toPosition: Position; // tile coordinates
  label: string;
};

export type DoorwayDefinition = {
  position: Position;
  zone: Zone;
};

export type LocationDefinition = {
  id: MapLocation;
  name: string;
  spawn: Position; // tile coordinates
  zones: ZoneDefinition[];
  transitions: TransitionDefinition[];
  doorways?: DoorwayDefinition[];
};

export const LOCATION_DEFINITIONS: Record<MapLocation, LocationDefinition> = {
  street: {
    id: "street",
    name: "Улица",
    spawn: { x: 50, y: 55 },
    zones: [
      {
        id: "street_entrance",
        rect: { x: 30, y: 40, width: 40, height: 20 },
        walkable: true,
        floorTint: 0x1e293b,
        wallTint: 0x0f172a,
        border: true,
      },
    ],
    transitions: [
      {
        position: { x: 49, y: 59 },
        toLocation: "bunker",
        toPosition: { x: 50, y: 45 },
        label: "Спуститься в бункер",
      },
    ],
  },
  bunker: {
    id: "bunker",
    name: "Бункер",
    spawn: { x: 50, y: 50 },
    zones: [
      {
        id: "corridor",
        rect: { x: 45, y: 40, width: 10, height: 20 },
        walkable: true,
        floorTint: 0x312e81,
        wallTint: 0x1a164a,
        border: true,
      },
      {
        id: "main_hall",
        rect: { x: 30, y: 60, width: 40, height: 30 },
        walkable: true,
        floorTint: 0xec4899,
        wallTint: 0x7c2d64,
        border: true,
      },
      {
        id: "bar",
        rect: { x: 60, y: 65, width: 15, height: 12 },
        walkable: true,
        floorTint: 0x06b6d4,
        wallTint: 0x04506a,
        border: true,
      },
      {
        id: "vip",
        rect: { x: 65, y: 78, width: 12, height: 12 },
        walkable: true,
        floorTint: 0x7c3aed,
        wallTint: 0x451e7c,
        border: true,
      },
    ],
    transitions: [
      {
        position: { x: 50, y: 45 },
        toLocation: "street",
        toPosition: { x: 50, y: 58 },
        label: "Выйти на улицу",
      },
    ],
    doorways: [
      { position: { x: 50, y: 59 }, zone: "corridor" },
      { position: { x: 51, y: 59 }, zone: "corridor" },
      { position: { x: 50, y: 60 }, zone: "main_hall" },
      { position: { x: 51, y: 60 }, zone: "main_hall" },
      { position: { x: 60, y: 70 }, zone: "main_hall" },
      { position: { x: 61, y: 70 }, zone: "main_hall" },
      { position: { x: 60, y: 71 }, zone: "bar" },
      { position: { x: 61, y: 71 }, zone: "bar" },
      { position: { x: 69, y: 78 }, zone: "main_hall" },
      { position: { x: 69, y: 79 }, zone: "main_hall" },
      { position: { x: 70, y: 78 }, zone: "vip" },
      { position: { x: 70, y: 79 }, zone: "vip" },
    ],
  },
};
