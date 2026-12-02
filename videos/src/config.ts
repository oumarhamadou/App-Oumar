import type { IconName } from "./components/Icons";

export type Chip = {
  label: string;
  icon: IconName;
  /** Frame (relative to the start of the orbit scene) where the chip pops in. */
  at: number;
};

export type PromoConfig = {
  id: string;
  durationInFrames: number;
  /** Intro: first word decodes, second word drops in. */
  words: [string, string];
  /** "Next big thing" lines shown inside the gradient ring. */
  bigThing: string[];
  workflow: string;
  workflowSub?: string;
  connected: string;
  chips: Chip[];
  /** Gradient stops for the bars / ring. */
  palette: string[];
  scrambleColor: string;
  flashColor: string;
  /** All values are absolute frames at 30 fps. */
  timing: {
    w1: number;
    w2: number;
    shrink: number;
    swap: number;
    bend: number;
    blob: number;
    blobDur: number;
    workflowText: number;
    workflowSub?: number;
    orbit: number;
    orbitExit?: number;
    end?: number;
  };
  endCard?: {
    brand: string;
    accent: string;
    tagline: string;
    /** Frames relative to the end card start. */
    brandAt: number;
    accentAt: number;
    taglineAt: number;
  };
  /** Final mixed soundtrack in public/ (music + SFX + voice-over). */
  audio?: string;
};

export const FPS = 30;

const rainbow = [
  "#FF2E93",
  "#FF7A1A",
  "#FFD60A",
  "#3DFC8E",
  "#18D8F0",
  "#3D6BFF",
  "#A033FF",
];

// Yandex-inspired warm palette: red → orange → yellow.
const yandexWarm = ["#FC3F1D", "#FF6A13", "#FFB000", "#FFDD00", "#FF8A00", "#FC3F1D"];

export const frConfig: PromoConfig = {
  id: "PromoFR",
  durationInFrames: 228,
  words: ["Créez", "votre"],
  bigThing: ["prochain", "grand projet"],
  workflow: "Votre workflow",
  connected: "Tous vos outils, connectés",
  chips: [
    { label: "Gemini", icon: "spark", at: 21 },
    { label: "OpenAI", icon: "knot", at: 27 },
    { label: "Lovable", icon: "heart", at: 28 },
    { label: "Slack", icon: "hash", at: 30 },
    { label: "Claude", icon: "burst", at: 22 },
    { label: "Cursor", icon: "cube", at: 25 },
  ],
  palette: rainbow,
  scrambleColor: "#4D8DFF",
  flashColor: "#3DF0F2",
  timing: {
    w1: 3,
    w2: 6,
    shrink: 21,
    swap: 45,
    bend: 60,
    blob: 81,
    blobDur: 12,
    workflowText: 83,
    orbit: 135,
  },
  audio: "audio/fr/mix.wav",
};

export const ruConfig: PromoConfig = {
  id: "PromoRU",
  durationInFrames: 550,
  words: ["Создайте", "своё"],
  bigThing: ["следующее", "большое дело"],
  workflow: "Ваш рабочий процесс",
  workflowSub: "проще и быстрее",
  connected: "Все сервисы — на связи",
  // Chip timings follow the voice-over word onsets (VO3 starts at frame 216).
  // Voice-over: Piper TTS, voice ru_RU-denis-medium (CC0 dataset).
  chips: [
    { label: "Алиса", icon: "alice", at: 71 },
    { label: "Диск", icon: "disk", at: 81 },
    { label: "Телемост", icon: "camera", at: 95 },
    { label: "Документы", icon: "doc", at: 113 },
    { label: "Мессенджер", icon: "bubble", at: 129 },
    { label: "Почта", icon: "mail", at: 149 },
  ],
  palette: yandexWarm,
  scrambleColor: "#FF5A2C",
  flashColor: "#FFDD33",
  timing: {
    w1: 9,
    w2: 33,
    shrink: 42,
    swap: 53,
    bend: 70,
    blob: 106,
    blobDur: 13,
    workflowText: 110,
    workflowSub: 157,
    orbit: 212,
    orbitExit: 176,
    end: 388,
  },
  endCard: {
    brand: "Яндекс",
    accent: "360",
    tagline: "Всё для работы — в одном месте",
    brandAt: 6,
    accentAt: 29,
    taglineAt: 75,
  },
  audio: "audio/ru/mix.wav",
};

/** Same Russian cut, soundtrack without the voice-over. */
export const ruNoVoiceConfig: PromoConfig = {
  ...ruConfig,
  id: "PromoRUNoVoice",
  audio: "audio/ru/mix-novo.wav",
};
