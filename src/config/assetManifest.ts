import type { AssetManifest } from "@/types/assets";

/**
 * Asset Manifest - Hotline Miami style configuration
 * 
 * HOW TO USE:
 * 1. Add your texture/sprite files to /public/assets/
 * 2. Update the 'assets' array with paths to your files
 * 3. Modify tileMaterials to change floor/wall textures
 * 4. Modify npcSprites to change character appearances
 * 5. Use AssetManager API to hot-swap materials at runtime
 * 
 * EXAMPLES:
 * - Change floor texture: update floorMaterialId in tileMaterials
 * - Change NPC skin: update spriteSheetId in npcSprites
 * - Add new zone style: add entry to zoneStyles
 */
export const defaultAssetManifest: AssetManifest = {
  version: "1.0.0",
  
  // Enable pixel-perfect rendering (Hotline Miami style)
  pixelArtMode: true,

  /**
   * Asset files to load
   * When you add textures, uncomment and update paths:
   * 
   * Example:
   * {
   *   id: "floor_tiles_1",
   *   type: "tileset",
   *   path: "/assets/textures/floors/neon_floor_01.png",
   *   pixelArt: true,
   *   scale: 1
   * }
   */
  assets: [
    // Placeholder - add your assets here when ready
    // {
    //   id: "floor_concrete",
    //   type: "texture",
    //   path: "/assets/textures/floor_concrete.png",
    //   pixelArt: true,
    // },
    // {
    //   id: "wall_brick",
    //   type: "texture",
    //   path: "/assets/textures/wall_brick.png",
    //   pixelArt: true,
    // },
    // {
    //   id: "npc_crowd_sheet",
    //   type: "sprite",
    //   path: "/assets/sprites/crowd_spritesheet.png",
    //   pixelArt: true,
    // },
  ],

  /**
   * Tile material definitions
   * These map tile types to visual appearance
   * 
   * TO CHANGE TEXTURES:
   * 1. Add texture to assets array
   * 2. Set textureId to reference it
   * 3. Fallback color is used if texture not loaded
   */
  tileMaterials: [
    {
      id: "floor_default",
      tileType: "floor",
      textureId: undefined, // Set to "floor_concrete" when texture added
      color: 0x1e293b, // Dark blue-grey (Hotline Miami vibe)
      opacity: 1.0,
    },
    {
      id: "wall_default",
      tileType: "wall",
      textureId: undefined, // Set to "wall_brick" when texture added
      color: 0x0f172a, // Darker blue-black
      opacity: 1.0,
    },
    {
      id: "door_default",
      tileType: "door",
      textureId: undefined,
      color: 0x475569, // Medium grey-blue
      opacity: 1.0,
    },
    {
      id: "decor_default",
      tileType: "decor",
      textureId: undefined,
      color: 0x334155, // Dark grey
      opacity: 1.0,
    },
    {
      id: "void_default",
      tileType: "void",
      textureId: undefined,
      color: 0x020617, // Almost black
      opacity: 0.3,
    },
    {
      id: "transition_default",
      tileType: "transition",
      textureId: undefined,
      color: 0x8b5cf6, // Purple (transition indicator)
      opacity: 1.0,
      animated: true, // Can add pulsing animation later
    },
  ],

  /**
   * NPC sprite configurations
   * 
   * TO CHANGE NPC APPEARANCE:
   * 1. Add spritesheet to assets array
   * 2. Set spriteSheetId to reference it
   * 3. Configure frame numbers for animations
   * 4. Use tint for color variations
   */
  npcSprites: [
    {
      id: "npc_key_default",
      npcType: "key",
      spriteSheetId: undefined, // Set when spritesheet added
      idleFrames: [0, 1],
      walkFrames: [2, 3, 4, 5],
      scale: 1.0,
      tint: 0xffffff, // White (no tint)
      fallbackColor: 0xf59e0b, // Orange placeholder
    },
    {
      id: "npc_crowd_default",
      npcType: "crowd",
      spriteSheetId: undefined, // Set when spritesheet added
      idleFrames: [0],
      walkFrames: [0, 1, 2, 3],
      scale: 1.0,
      tint: 0xffffff,
      fallbackColor: 0x22c55e, // Green placeholder
    },
  ],

  /**
   * Zone visual styles
   * Each zone can have different floor/wall materials
   * 
   * TO CUSTOMIZE ZONES:
   * - Change floorMaterialId/wallMaterialId to use different materials
   * - Add ambientColor for zone-specific lighting
   * - Adjust lightingLevel (0.0 - 1.0) for atmosphere
   */
  zoneStyles: {
    street_entrance: {
      id: "street_entrance",
      floorMaterialId: "floor_default",
      wallMaterialId: "wall_default",
      ambientColor: 0x4a5568, // Greyish
      lightingLevel: 0.7,
    },
    corridor: {
      id: "corridor",
      floorMaterialId: "floor_default",
      wallMaterialId: "wall_default",
      ambientColor: 0x312e81, // Dark purple
      lightingLevel: 0.5,
    },
    main_hall: {
      id: "main_hall",
      floorMaterialId: "floor_default",
      wallMaterialId: "wall_default",
      ambientColor: 0xec4899, // Hot pink (neon vibe)
      lightingLevel: 0.8,
    },
    bar: {
      id: "bar",
      floorMaterialId: "floor_default",
      wallMaterialId: "wall_default",
      ambientColor: 0x06b6d4, // Cyan (neon bar)
      lightingLevel: 0.6,
    },
    vip: {
      id: "vip",
      floorMaterialId: "floor_default",
      wallMaterialId: "wall_default",
      ambientColor: 0x7c3aed, // Purple
      lightingLevel: 0.4,
    },
    backstage: {
      id: "backstage",
      floorMaterialId: "floor_default",
      wallMaterialId: "wall_default",
      ambientColor: 0xef4444, // Red
      lightingLevel: 0.3,
    },
    chill: {
      id: "chill",
      floorMaterialId: "floor_default",
      wallMaterialId: "wall_default",
      ambientColor: 0x10b981, // Emerald
      lightingLevel: 0.5,
    },
    roof: {
      id: "roof",
      floorMaterialId: "floor_default",
      wallMaterialId: "wall_default",
      ambientColor: 0x0ea5e9, // Sky blue
      lightingLevel: 0.9,
    },
  },
};

/**
 * QUICK CUSTOMIZATION GUIDE:
 * 
 * 1. TO CHANGE FLOOR COLOR FOR A ZONE:
 *    - Find zone in zoneStyles
 *    - Change ambientColor to new color hex
 * 
 * 2. TO ADD TEXTURE TO FLOOR:
 *    - Add texture to assets array with unique id
 *    - Find "floor_default" in tileMaterials
 *    - Set textureId: "your_texture_id"
 * 
 * 3. TO CHANGE NPC COLOR:
 *    - Find NPC in npcSprites
 *    - Change fallbackColor or tint
 * 
 * 4. TO ADD ANIMATED TILES:
 *    - Set animated: true in tileMaterial
 *    - Add frames array with texture ids
 * 
 * 5. HOTSWAP AT RUNTIME:
 *    - Use AssetManager.getInstance().updateTileMaterial()
 *    - Use AssetManager.getInstance().updateNPCSprite()
 */
