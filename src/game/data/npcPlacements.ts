import type { MapLocation, Position } from '@/types/game';

export type NPCBehavior = 'idle' | 'wander';

export type NPCSpawnDefinition = {
  templateId: string;
  position: Position;
  behavior?: NPCBehavior;
  wanderRadius?: number;
};

export const LOCATION_NPC_SPAWNS: Record<MapLocation, NPCSpawnDefinition[]> = {
  street: [
    {
      templateId: 'security_guard',
      position: { x: 52 * 32, y: 46 * 32 },
      behavior: 'idle',
    },
    {
      templateId: 'dancing_guest',
      position: { x: 56 * 32, y: 55 * 32 },
      behavior: 'wander',
      wanderRadius: 40,
    },
  ],
  bunker: [
    {
      templateId: 'bartender',
      position: { x: 62 * 32, y: 72 * 32 },
      behavior: 'idle',
    },
    {
      templateId: 'club_veteran',
      position: { x: 48 * 32, y: 75 * 32 },
      behavior: 'wander',
      wanderRadius: 30,
    },
    {
      templateId: 'dj',
      position: { x: 52 * 32, y: 65 * 32 },
      behavior: 'idle',
    },
  ],
};
