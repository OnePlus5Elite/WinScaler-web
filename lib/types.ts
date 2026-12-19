export type CompatibilityStatus =
  | "playable"
  | "ingame"
  | "problems"
  | "menu"
  | "broken"
  | "unknown";

export interface Game {
  id: string;
  slug: string;
  title: string;
  cover: string;
  genre: string;
  year: number;
  status: CompatibilityStatus;
  score: number;
  reports: number;
  chipsets: number;
  devices: number;
  description: string;
  highlights: string[];
  featured?: boolean;
}

export interface DeviceProfile {
  id: string;
  manufacturer: string;
  model: string;
  name: string;
  soc: string;
  chip: string;
  cpu: string;
  gpu: string;
  ram: string;
  android: string;
  power: number;
}

export interface DeviceResult {
  id: string;
  gameSlug: string;
  device: string;
  manufacturer: string;
  model: string;
  soc: string;
  cpu: string;
  gpu: string;
  ram: string;
  android: string;
  winlatorVersion: string;
  wine: string;
  box64: string;
  driver: string;
  dxvk: string;
  vkd3d: string;
  containerResolution: string;
  presetId?: string;
  presetTitle?: string;
  avgFps: number;
  minFps: number;
  maxFps: number;
  low1: number;
  temp: number;
  duration: number;
  status: CompatibilityStatus;
  score: number;
  notes: string;
}

export interface Test {
  id: string;
  gameSlug: string;
  game: string;
  cover: string;
  device: string;
  manufacturer: string;
  model: string;
  cpu: string;
  soc: string;
  gpu: string;
  ram: string;
  android: string;
  winlatorVersion: string;
  wine: string;
  box64: string;
  driver: string;
  dxvk: string;
  vkd3d: string;
  components: string;
  containerResolution: string;
  fpsAvg: number;
  fpsMin: number;
  fpsMax?: number;
  fpsLow1: number;
  duration: number;
  temp?: number;
  power?: number;
  gameSettings: Record<string, string>;
  deviceSettings: Record<string, string>;
  screenshots: string[];
  video?: string;
  notes: string;
  date: string;
  author: string;
  accountId?: string;
  likes: number;
  dislikes?: number;
  views?: number;
  comments: number;
  demo: boolean;
}

export type TestReaction = "like" | "dislike";

export interface Preset {
  id: string;
  gameSlug: string;
  game: string;
  cover: string;
  title: string;
  device: string;
  soc: string;
  cpu: string;
  gpu: string;
  ram: string;
  winlatorVersion: string;
  wine: string;
  box64: string;
  driver: string;
  dxvk: string;
  vkd3d: string;
  containerResolution: string;
  confirmedFps?: number;
  version: string;
  author: string;
  downloads: number;
  rating: number;
  description: string;
  containerSettings: Record<string, string>;
  gameSettings: Record<string, string>;
  deviceSettings: Record<string, string>;
  tags: string[];
  fileData?: string;
  fileName?: string;
  fileSize?: number;
  createdAt: string;
  demo: boolean;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  emulatorId: string;
  joined: string;
  reputation: number;
  color: string;
  provider?: "local" | "google" | "demo";
}

export interface CommunityComment {
  id: string;
  name: string;
  text: string;
  date: string;
}

export interface Contributor {
  name: string;
  role: string;
  tests: number;
  reputation: number;
  color: string;
}
