import type { InventoryItem } from "@/types/game";

export const ITEMS_DATABASE: Record<string, Omit<InventoryItem, "consumed">> = {
  gin_tonic: {
    id: "gin_tonic",
    name: "Gin Tonic",
    type: "drink",
    effects: [
      { stat: "social", value: 20, duration: 300 },
      { stat: "intoxication", value: 15, duration: 600 },
    ],
  },
  local_beer: {
    id: "local_beer",
    name: "Local Beer",
    type: "drink",
    effects: [
      { stat: "energy", value: 10, duration: 240 },
      { stat: "intoxication", value: 10, duration: 480 },
    ],
  },
  asylum_shot: {
    id: "asylum_shot",
    name: "Asylum Shot",
    type: "drink",
    effects: [
      { stat: "energy", value: 25, duration: 180 },
      { stat: "intoxication", value: 20, duration: 360 },
    ],
  },
  special_cocktail: {
    id: "special_cocktail",
    name: "Special Cocktail",
    type: "drink",
    effects: [
      { stat: "social", value: 30, duration: 360 },
      { stat: "mood", value: 15, duration: 300 },
      { stat: "intoxication", value: 25, duration: 720 },
    ],
  },
  cigarette_pack: {
    id: "cigarette_pack",
    name: "Pack of Cigarettes",
    type: "cigarette",
    effects: [
      { stat: "mood", value: 10, duration: 240 },
      { stat: "energy", value: -5, duration: 180 },
    ],
  },
  energy_drink: {
    id: "energy_drink",
    name: "Energy Drink Mix",
    type: "drink",
    effects: [
      { stat: "energy", value: 30, duration: 300 },
    ],
  },
};

export function createItem(itemId: string): InventoryItem | null {
  const template = ITEMS_DATABASE[itemId];
  if (!template) {
    return null;
  }

  return {
    ...template,
    consumed: false,
  };
}
