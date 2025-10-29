import type { TileType, NPCType } from "./game";

/**
 * Asset types for the game
 */
export type AssetType = "texture" | "sprite" | "tileset" | "sound" | "music";

/**
 * Configuration for a single asset
 */
export type AssetConfig = {
  id: string;
  type: AssetType;
  path: string;
  fallbackColor?: number; // Color to use if asset not loaded
  scale?: number;
  pixelArt?: boolean; // Enable pixel-perfect rendering
};

/**
 * Tile material configuration
 */
export type TileMaterial = {
  id: string;
  tileType: TileType;
  textureId?: string; // Reference to texture asset
  color: number; // Fallback color
  opacity?: number;
  animated?: boolean;
  frames?: string[]; // For animated tiles
};

/**
 * NPC sprite configuration
 */
export type NPCSpriteConfig = {
  id: string;
  npcType: NPCType;
  spriteSheetId?: string;
  idleFrames?: number[];
  walkFrames?: number[];
  scale?: number;
  tint?: number;
  fallbackColor?: number;
};

/**
 * Zone style configuration
 */
export type ZoneStyle = {
  id: string;
  floorMaterialId: string;
  wallMaterialId: string;
  ambientColor?: number;
  lightingLevel?: number;
};

/**
 * Complete asset manifest
 */
export type AssetManifest = {
  version: string;
  pixelArtMode: boolean;
  assets: AssetConfig[];
  tileMaterials: TileMaterial[];
  npcSprites: NPCSpriteConfig[];
  zoneStyles: Record<string, ZoneStyle>;
};

/**
 * Asset loading state
 */
export type AssetLoadState = {
  loaded: boolean;
  progress: number;
  errors: string[];
};
