import type { AssetManifest } from "@/types/assets";

/**
 * Hotline Miami Color Preset
 * Готовая цветовая схема в стиле Hotline Miami
 * 
 * Чтобы использовать:
 * 1. Импортируй: import { hotlineMiamiPreset } from "@/config/hotlineMiamiPreset"
 * 2. В asylumGame.ts замени defaultAssetManifest на hotlineMiamiPreset
 */

// Hotline Miami палитра
export const HM_COLORS = {
  // Neon основные
  NEON_PINK: 0xff0066,
  NEON_BLUE: 0x00ffff,
  NEON_PURPLE: 0x9d00ff,
  NEON_GREEN: 0x00ff00,
  NEON_YELLOW: 0xffff00,
  NEON_ORANGE: 0xff6600,
  
  // Тёмные оттенки
  PURE_BLACK: 0x000000,
  DARK_GREY: 0x1a1a1a,
  MID_GREY: 0x2d2d2d,
  LIGHT_GREY: 0x4a4a4a,
  
  // Кровь и насилие
  BLOOD_RED: 0xff0000,
  DARK_RED: 0x8b0000,
  
  // Дополнительные
  DIRTY_YELLOW: 0xccaa00,
  TOXIC_GREEN: 0x00aa00,
};

export const hotlineMiamiPreset: AssetManifest = {
  version: "1.0.0-hotline-miami",
  pixelArtMode: true,

  assets: [],

  tileMaterials: [
    {
      id: "floor_hm",
      tileType: "floor",
      textureId: undefined,
      color: HM_COLORS.DARK_GREY,
      opacity: 1.0,
    },
    {
      id: "wall_hm",
      tileType: "wall",
      textureId: undefined,
      color: HM_COLORS.PURE_BLACK,
      opacity: 1.0,
    },
    {
      id: "door_hm",
      tileType: "door",
      textureId: undefined,
      color: HM_COLORS.MID_GREY,
      opacity: 1.0,
    },
    {
      id: "decor_hm",
      tileType: "decor",
      textureId: undefined,
      color: HM_COLORS.DARK_RED,
      opacity: 1.0,
    },
    {
      id: "void_hm",
      tileType: "void",
      textureId: undefined,
      color: HM_COLORS.PURE_BLACK,
      opacity: 0.5,
    },
    {
      id: "transition_hm",
      tileType: "transition",
      textureId: undefined,
      color: HM_COLORS.NEON_PURPLE,
      opacity: 1.0,
      animated: true,
    },
  ],

  npcSprites: [
    {
      id: "npc_key_hm",
      npcType: "key",
      spriteSheetId: undefined,
      idleFrames: [0, 1],
      walkFrames: [2, 3, 4, 5],
      scale: 1.0,
      tint: 0xffffff,
      fallbackColor: HM_COLORS.NEON_YELLOW,
    },
    {
      id: "npc_crowd_hm",
      npcType: "crowd",
      spriteSheetId: undefined,
      idleFrames: [0],
      walkFrames: [0, 1, 2, 3],
      scale: 1.0,
      tint: 0xffffff,
      fallbackColor: HM_COLORS.NEON_PINK,
    },
  ],

  zoneStyles: {
    street_entrance: {
      id: "street_entrance",
      floorMaterialId: "floor_hm",
      wallMaterialId: "wall_hm",
      ambientColor: HM_COLORS.NEON_BLUE,
      lightingLevel: 0.6,
    },
    corridor: {
      id: "corridor",
      floorMaterialId: "floor_hm",
      wallMaterialId: "wall_hm",
      ambientColor: HM_COLORS.NEON_PURPLE,
      lightingLevel: 0.4,
    },
    main_hall: {
      id: "main_hall",
      floorMaterialId: "floor_hm",
      wallMaterialId: "wall_hm",
      ambientColor: HM_COLORS.NEON_PINK,
      lightingLevel: 0.8,
    },
    bar: {
      id: "bar",
      floorMaterialId: "floor_hm",
      wallMaterialId: "wall_hm",
      ambientColor: HM_COLORS.NEON_BLUE,
      lightingLevel: 0.7,
    },
    vip: {
      id: "vip",
      floorMaterialId: "floor_hm",
      wallMaterialId: "wall_hm",
      ambientColor: HM_COLORS.NEON_PURPLE,
      lightingLevel: 0.3,
    },
    backstage: {
      id: "backstage",
      floorMaterialId: "floor_hm",
      wallMaterialId: "wall_hm",
      ambientColor: HM_COLORS.BLOOD_RED,
      lightingLevel: 0.5,
    },
    chill: {
      id: "chill",
      floorMaterialId: "floor_hm",
      wallMaterialId: "wall_hm",
      ambientColor: HM_COLORS.NEON_GREEN,
      lightingLevel: 0.6,
    },
    roof: {
      id: "roof",
      floorMaterialId: "floor_hm",
      wallMaterialId: "wall_hm",
      ambientColor: HM_COLORS.NEON_BLUE,
      lightingLevel: 0.9,
    },
  },
};

/**
 * Вариации цветовой схемы
 */

// Более тёмная версия (midnight club)
export const darkMiamiPreset = {
  ...hotlineMiamiPreset,
  tileMaterials: hotlineMiamiPreset.tileMaterials.map(mat => ({
    ...mat,
    color: mat.tileType === "floor" ? HM_COLORS.PURE_BLACK : mat.color,
  })),
};

// Более яркая версия (neon overload)
export const brightMiamiPreset = {
  ...hotlineMiamiPreset,
  zoneStyles: Object.fromEntries(
    Object.entries(hotlineMiamiPreset.zoneStyles).map(([key, style]) => [
      key,
      { ...style, lightingLevel: Math.min((style.lightingLevel || 0.5) + 0.2, 1.0) },
    ])
  ),
};
