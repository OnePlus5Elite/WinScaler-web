export type CompatibilityStatus =
  | "playable"
  | "ingame"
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
  name: string;
  soc: string;
  chip: string;
  gpu: string;
  android: string;
  power: number;
}

export interface DeviceResult {
  id: string;
  gameSlug: string;
  device: string;
  soc: string;
  gpu: string;
  android: string;
  emulator: string;
  emulatorVersion: string;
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
  soc: string;
  gpu: string;
  android: string;
  emulator: string;
  emulatorVersion: string;
  fpsAvg: number;
  fpsMin: number;
  fpsLow1: number;
  duration: number;
  temp: number;
  resolution: string;
  settings: Record<string, string>;
  screenshots: string[];
  notes: string;
  date: string;
  author: string;
  likes: number;
  comments: number;
  demo: boolean;
}

export interface Preset {
  id: string;
  gameSlug: string;
  game: string;
  cover: string;
  title: string;
  device: string;
  soc: string;
  gpu: string;
  fps: number;
  version: string;
  author: string;
  downloads: number;
  rating: number;
  description: string;
  settings: Record<string, string>;
  tags: string[];
  createdAt: string;
  demo: boolean;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  joined: string;
  reputation: number;
  color: string;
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
