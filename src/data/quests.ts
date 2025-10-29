import type { Quest } from "@/types/game";

export const QUESTS_DATABASE: Record<string, Omit<Quest, "completed" | "active">> = {
  dj_playlist_hunt: {
    id: "dj_playlist_hunt",
    title: "DJ's Playlist Hunt",
    description: "Найди 3 флешки с треками для DJ",
    type: "search",
    npcId: "dj",
    reward: {
      id: "asylum_shot",
      name: "Asylum Shot",
      type: "drink",
      effects: [
        { stat: "energy", value: 25, duration: 180 },
        { stat: "intoxication", value: 20, duration: 360 },
      ],
      consumed: false,
    },
    steps: [
      {
        id: "find_flash_1",
        description: "Найди первую флешку",
        completed: false,
      },
      {
        id: "find_flash_2",
        description: "Найди вторую флешку",
        completed: false,
      },
      {
        id: "find_flash_3",
        description: "Найди третью флешку",
        completed: false,
      },
    ],
  },
  lost_bracelet: {
    id: "lost_bracelet",
    title: "Lost Bracelet",
    description: "Найди браслет для танцующего гостя",
    type: "search",
    npcId: "dancing_guest",
    reward: {
      id: "special_cocktail",
      name: "Special Cocktail",
      type: "drink",
      effects: [
        { stat: "social", value: 30, duration: 360 },
        { stat: "mood", value: 15, duration: 300 },
        { stat: "intoxication", value: 25, duration: 720 },
      ],
      consumed: false,
    },
    steps: [
      {
        id: "search_bracelet",
        description: "Проверь около барной стойки",
        completed: false,
      },
    ],
  },
  story_time: {
    id: "story_time",
    title: "Story Time",
    description: "Послушай истории ветерана клуба",
    type: "dialogue",
    npcId: "club_veteran",
    reward: {
      id: "cigarette_pack",
      name: "Pack of Cigarettes",
      type: "cigarette",
      effects: [
        { stat: "mood", value: 10, duration: 240 },
        { stat: "energy", value: -5, duration: 180 },
      ],
      consumed: false,
    },
    steps: [
      {
        id: "listen_story",
        description: "Послушай рассказ",
        completed: false,
      },
    ],
  },
  bartender_quest: {
    id: "bartender_quest",
    title: "Bartender's Request",
    description: "Помоги бармену найти редкий ингредиент",
    type: "search",
    npcId: "bartender",
    reward: {
      id: "gin_tonic",
      name: "Gin Tonic",
      type: "drink",
      effects: [
        { stat: "social", value: 20, duration: 300 },
        { stat: "intoxication", value: 15, duration: 600 },
      ],
      consumed: false,
    },
    steps: [
      {
        id: "find_ingredient",
        description: "Найди редкий ингредиент на складе",
        completed: false,
      },
    ],
  },
};

export function createQuest(questId: string): Quest | null {
  const template = QUESTS_DATABASE[questId];
  if (!template) {
    return null;
  }

  return {
    ...template,
    completed: false,
    active: false,
  };
}
