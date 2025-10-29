import type { NPCState } from "@/types/game";

export type NPCTemplate = Omit<NPCState, "position" | "sprite">;

export const KEY_NPCS: Record<string, NPCTemplate> = {
  bartender: {
    id: "bartender",
    name: "Бармен",
    type: "key",
    questId: "bartender_quest",
    dialogue: [
      {
        id: "greeting",
        text: "Привет! Что будешь заказывать?",
        options: [
          {
            text: "Расскажи о клубе",
            nextId: "about_club",
          },
          {
            text: "Пока ничего",
          },
        ],
      },
      {
        id: "about_club",
        text: "Asylum — это место, где можно отключиться от мира. Техно, D&B, крутые люди. Добро пожаловать!",
      },
    ],
  },
  dj: {
    id: "dj",
    name: "DJ",
    type: "key",
    questId: "dj_playlist_hunt",
    dialogue: [
      {
        id: "greeting",
        text: "Yo! Я потерял флешки с треками где-то в толпе. Поможешь найти?",
        options: [
          {
            text: "Конечно, помогу!",
            nextId: "accept_quest",
          },
          {
            text: "Позже",
          },
        ],
      },
      {
        id: "accept_quest",
        text: "Отлично! Нужно найти 3 флешки. Они где-то на танцполе затерялись.",
      },
    ],
  },
  security_guard: {
    id: "security_guard",
    name: "Охранник",
    type: "key",
    dialogue: [
      {
        id: "greeting",
        text: "Вечер. Проходи, но без проблем, понял?",
        options: [
          {
            text: "Понял",
          },
        ],
      },
    ],
  },
  dancing_guest: {
    id: "dancing_guest",
    name: "Танцующий гость",
    type: "key",
    questId: "lost_bracelet",
    dialogue: [
      {
        id: "greeting",
        text: "Блин, я потерял браслет где-то здесь! Без него меня в VIP не пустят.",
        options: [
          {
            text: "Помогу поискать",
            nextId: "accept_quest",
          },
          {
            text: "Удачи",
          },
        ],
      },
      {
        id: "accept_quest",
        text: "Спасибо, братан! Проверь около барной стойки.",
      },
    ],
  },
  club_veteran: {
    id: "club_veteran",
    name: "Ветеран клуба",
    type: "key",
    questId: "story_time",
    dialogue: [
      {
        id: "greeting",
        text: "А, новое лицо! Давно тут тусуешься? Я вот уже лет 5 сюда хожу.",
        options: [
          {
            text: "Расскажи о старых временах",
            nextId: "story",
          },
          {
            text: "Потом поговорим",
          },
        ],
      },
      {
        id: "story",
        text: "Раньше тут было совсем иначе... Но атмосфера осталась прежней. Underground forever!",
      },
    ],
  },
};

export const CROWD_PHRASES: string[] = [
  "Крутой трек!",
  "Какая атмосфера!",
  "Пойдём танцевать?",
  "Ты тут первый раз?",
  "Обожаю этот клуб!",
  "DJ сегодня в ударе!",
  "Нужно взять что-нибудь в баре",
  "Эх, хорошо тут",
  "Underground навсегда!",
  "Asylum — лучшее место в городе",
  "Сегодня будет жарко!",
  "Где тут курилка?",
  "Классная музыка",
  "Давно не было такого рейва",
  "Кайф просто",
  "Что за вайб!",
  "Техно — это жизнь",
  "Уже 4 утра скоро?",
  "Время летит незаметно",
  "Надо запомнить этот вечер",
];

export function getRandomCrowdPhrase(): string {
  return CROWD_PHRASES[Math.floor(Math.random() * CROWD_PHRASES.length)];
}
