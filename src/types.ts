export type Level = 'green' | 'yellow' | 'red';
export type World = 'hawkins' | 'upside' | 'abyss';

export interface Exercise {
  id: string; // d07-time-conversion
  day: number;
  level: Level;
  source: string; // Codewars, HackerRank…
  sourceIcon: string; // 🥋
  title: string; // titre court
  url?: string;
  labelMd: string; // cellule complète (Markdown inline)
  why: string; // colonne « Pourquoi » (Markdown inline)
}

export interface DayContent {
  day: number;
  title: string;
  objective: string; // Markdown inline
  constraint?: string; // Markdown inline
  notesMd: string; // autres paragraphes (déroulé, défi bonus…)
}

export interface DayMeta {
  day: number;
  icon: string;
  world: World;
}

export interface Creature {
  type: string;
  color: string;
  shiny: string;
  names: [string, string, string];
  grids: string[][];
}

export interface Day extends DayContent, DayMeta {
  creature: Creature;
}

export interface Player {
  login: string;
  team: string;
  active: boolean;
}

export interface Card {
  id: string; // d07-1
  day: number;
  question: string; // Markdown inline
  answerMd: string;
  tip?: string; // Markdown inline
}

export interface Deck {
  day: number;
  title: string;
  cards: Card[];
}

/** Issue GitHub, réduite à ce dont le calcul a besoin. */
export interface Issue {
  number: number;
  url: string;
  author: string;
  state: 'open' | 'closed';
  labels: string[];
  body: string;
  createdAt: string;
  closedAt?: string;
}

export interface Capture {
  login: string;
  exerciseId: string;
  shiny: boolean;
  boss: boolean;
  at: string;
  issueUrl: string;
}

export type RequestStatus = 'pending' | 'to-review';

export interface CaptureRequest {
  login: string;
  exerciseId: string;
  status: RequestStatus;
  at: string;
  issueUrl: string;
}

export type ExerciseStatus = 'validated' | RequestStatus | 'todo';
