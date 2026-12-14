import { parseExerciseId, rawExercise } from './parse/issue.ts';
import type { Capture, CaptureRequest, Day, Exercise, ExerciseStatus, Issue, Level, Player } from './types.ts';

export const LABELS = {
  pending: '⏳ en attente',
  capture: '✅ capture',
  shiny: '✨ shiny',
  boss: '👑 boss',
  toReview: '🔁 à revoir',
  refused: '🚫 non inscrit',
} as const;

export const XP: Record<Level, number> = { green: 10, yellow: 25, red: 50 };
export const XP_SHINY = 30;
export const XP_BOSS = 100;

export const TRAINER_LEVELS = [
  { min: 0, name: 'Elfe stagiaire' },
  { min: 100, name: 'Elfe confirmé' },
  { min: 250, name: 'Chasseur de Démogorgon' },
  { min: 500, name: 'Gardien du Pôle Nord' },
  { min: 800, name: "Explorateur de l'Upside Down" },
  { min: 1100, name: 'Maître des rennes' },
  { min: 1500, name: 'Héros de Hawkins' },
  { min: 2000, name: 'Légende de Codémon' },
] as const;

export function trainerLevel(xp: number) {
  const index = TRAINER_LEVELS.findLastIndex((l) => xp >= l.min);
  const current = TRAINER_LEVELS[index]!;
  const next = TRAINER_LEVELS[index + 1];
  return { name: current.name, min: current.min, next: next ? { name: next.name, min: next.min } : undefined };
}

const activeLogins = (players: Player[]) => new Set(players.filter((p) => p.active).map((p) => p.login.toLowerCase()));

/**
 * Transforme les issues en captures et demandes.
 * Capture = issue fermée avec ✅, auteur inscrit et actif, exercice connu.
 * Demande = issue ouverte (🔁 → à revoir, sinon en attente).
 * Les doublons (joueur, exercice) sont fusionnés : la plus ancienne capture compte, shiny/boss cumulés.
 */
export function classifyIssues(issues: Issue[], exercises: Exercise[], players: Player[]) {
  const active = activeLogins(players);
  const warnings: string[] = [];
  const byPair = new Map<string, Capture>();
  const requests: CaptureRequest[] = [];

  for (const issue of [...issues].sort((a, b) => (a.closedAt ?? a.createdAt).localeCompare(b.closedAt ?? b.createdAt))) {
    const login = issue.author.toLowerCase();
    if (!active.has(login) || issue.labels.includes(LABELS.refused)) continue;
    const exerciseId = parseExerciseId(issue.body, exercises);
    if (!exerciseId) {
      warnings.push(`Issue #${issue.number} ignorée : exercice inconnu (${rawExercise(issue.body) ?? 'illisible'})`);
      continue;
    }
    if (issue.state === 'closed') {
      if (!issue.labels.includes(LABELS.capture)) continue;
      const key = `${login}|${exerciseId}`;
      const shiny = issue.labels.includes(LABELS.shiny);
      const boss = issue.labels.includes(LABELS.boss);
      const previous = byPair.get(key);
      if (previous) {
        previous.shiny ||= shiny;
        previous.boss ||= boss;
      } else {
        byPair.set(key, { login, exerciseId, shiny, boss, at: issue.closedAt ?? issue.createdAt, issueUrl: issue.url });
      }
    } else {
      const status = issue.labels.includes(LABELS.toReview) ? 'to-review' : 'pending';
      requests.push({ login, exerciseId, status, at: issue.createdAt, issueUrl: issue.url });
    }
  }
  return { captures: [...byPair.values()], requests, warnings };
}

/**
 * Forme de la créature d'un jour :
 *   0 rien · 1 un exercice, n'importe lequel · 2 le 🟡 (chapitre du calendrier) · 3 un 🟢, le 🟡 et un 🔴.
 */
export function stageOf(dayExercises: Exercise[], validated: Set<string>): 0 | 1 | 2 | 3 {
  const done = new Set(dayExercises.filter((e) => validated.has(e.id)).map((e) => e.level));
  if (done.size === 0) return 0;
  if (!done.has('yellow')) return 1;
  return done.has('green') && done.has('red') ? 3 : 2;
}

export function xpOf(captures: Capture[], exercises: Exercise[]): number {
  const level = new Map(exercises.map((e) => [e.id, e.level]));
  return captures.reduce((sum, c) => {
    const l = level.get(c.exerciseId);
    return l ? sum + XP[l] + (c.shiny ? XP_SHINY : 0) + (c.boss ? XP_BOSS : 0) : sum;
  }, 0);
}

export interface PlayerStanding {
  rank: number;
  login: string;
  team: string;
  xp: number;
  level: ReturnType<typeof trainerLevel>;
  stages: Record<number, 0 | 1 | 2 | 3>;
  shinyDays: number[];
  creatures: number;
  badges: number;
  reachedAt?: string;
}

export interface TeamStanding {
  rank: number;
  name: string;
  members: number;
  xp: number;
}

export interface League {
  players: PlayerStanding[];
  teams: TeamStanding[];
  /** Nombre de joueurs ayant capturé la créature de chaque jour. */
  capturedBy: Record<number, number>;
}

export function computeLeague(captures: Capture[], exercises: Exercise[], days: Pick<Day, 'day'>[], players: Player[]): League {
  const active = players.filter((p) => p.active);
  const exById = new Map(exercises.map((e) => [e.id, e]));

  const standings = active.map((player) => {
    const mine = captures.filter((c) => c.login === player.login.toLowerCase() && exById.has(c.exerciseId));
    const validated = new Set(mine.map((c) => c.exerciseId));
    const stages: Record<number, 0 | 1 | 2 | 3> = {};
    const shinyDays: number[] = [];
    for (const { day } of days) {
      stages[day] = stageOf(exercises.filter((e) => e.day === day), validated);
      if (mine.some((c) => c.shiny && exById.get(c.exerciseId)!.day === day)) shinyDays.push(day);
    }
    const xp = xpOf(mine, exercises);
    const stageValues = Object.values(stages);
    return {
      rank: 0,
      login: player.login,
      team: player.team,
      xp,
      level: trainerLevel(xp),
      stages,
      shinyDays,
      creatures: stageValues.filter((s) => s >= 1).length,
      badges: stageValues.filter((s) => s >= 2).length,
      reachedAt: mine.map((c) => c.at).sort().at(-1),
    };
  });

  // XP décroissant ; à égalité, celui qui a atteint son total en premier passe devant.
  standings.sort(
    (a, b) => b.xp - a.xp || (a.reachedAt ?? '￿').localeCompare(b.reachedAt ?? '￿') || a.login.localeCompare(b.login),
  );
  standings.forEach((s, i) => (s.rank = i + 1));

  const teamNames = [...new Set(active.map((p) => p.team))];
  const teams = teamNames
    .map((name) => {
      const members = standings.filter((s) => s.team === name);
      return { rank: 0, name, members: members.length, xp: Math.round(members.reduce((sum, m) => sum + m.xp, 0) / members.length) };
    })
    .sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name));
  teams.forEach((t, i) => (t.rank = i + 1));

  const capturedBy: Record<number, number> = {};
  for (const { day } of days) capturedBy[day] = standings.filter((s) => s.stages[day]! >= 1).length;

  return { players: standings, teams, capturedBy };
}

export interface ExerciseProgress extends Exercise {
  status: ExerciseStatus;
  issueUrl?: string;
  shiny?: boolean;
}

export interface DayProgress {
  day: number;
  stage: 0 | 1 | 2 | 3;
  validated: number;
  total: number;
  exercises: ExerciseProgress[];
}

export interface NextGoal {
  day: number;
  text: string;
  exercise?: Exercise;
}

/** Jour d'entraînement « courant » : aujourd'hui si c'en est un, sinon le prochain, sinon le dernier. */
export function currentDay(days: Pick<Day, 'day'>[], today: number): number {
  const list = days.map((d) => d.day).sort((a, b) => a - b);
  return list.find((d) => d >= today) ?? list.at(-1)!;
}

export function progressOf(
  login: string,
  captures: Capture[],
  requests: CaptureRequest[],
  exercises: Exercise[],
  days: Pick<Day, 'day' | 'creature'>[],
  today: number,
): { days: DayProgress[]; nextGoal?: NextGoal } {
  const who = login.toLowerCase();
  const mine = new Map(captures.filter((c) => c.login === who).map((c) => [c.exerciseId, c]));
  // Une demande « à revoir » l'emporte sur une demande « en attente » plus ancienne.
  const open = new Map<string, CaptureRequest>();
  for (const r of requests.filter((r) => r.login === who)) {
    if (!open.has(r.exerciseId) || r.status === 'to-review') open.set(r.exerciseId, r);
  }

  const progress: DayProgress[] = days.map(({ day }) => {
    const list: ExerciseProgress[] = exercises
      .filter((e) => e.day === day)
      .map((e) => {
        const capture = mine.get(e.id);
        if (capture) return { ...e, status: 'validated', issueUrl: capture.issueUrl, shiny: capture.shiny };
        const request = open.get(e.id);
        return request ? { ...e, status: request.status, issueUrl: request.issueUrl } : { ...e, status: 'todo' };
      });
    const validated = new Set(list.filter((e) => e.status === 'validated').map((e) => e.id));
    return { day, stage: stageOf(list, validated), validated: validated.size, total: list.length, exercises: list };
  });

  return { days: progress, nextGoal: nextGoalOf(progress, days, today) };
}

function nextGoalOf(progress: DayProgress[], days: Pick<Day, 'day' | 'creature'>[], today: number): NextGoal | undefined {
  const focusDay = currentDay(days, today);
  const opened = progress.filter((p) => p.day <= focusDay);
  const focus = progress.find((p) => p.day === focusDay);
  const target =
    focus && focus.stage < 3 ? focus : [...opened].filter((p) => p.stage < 3).sort((a, b) => a.stage - b.stage || a.day - b.day)[0];
  if (!target) return undefined;

  const names = days.find((d) => d.day === target.day)!.creature.names;
  const pick = (level?: Level) =>
    target.exercises.find((e) => e.status === 'todo' && (!level || e.level === level)) ??
    target.exercises.find((e) => e.status !== 'validated' && (!level || e.level === level));

  if (target.stage === 0) {
    const exercise = pick('green') ?? pick();
    return { day: target.day, text: `Capture ${names[0]} : valide un premier exercice du jour ${target.day}`, exercise };
  }
  if (target.stage === 1) {
    return {
      day: target.day,
      text: `Valide le chapitre du jour 🟡 pour faire évoluer ${names[0]} en ${names[1]}`,
      exercise: pick('yellow'),
    };
  }
  const has = (level: Level) => target.exercises.some((e) => e.level === level && e.status === 'validated');
  const missing = (['green', 'red'] as const).filter((l) => !has(l));
  const what = missing.map((l) => (l === 'green' ? 'un exercice 🟢' : 'un exercice 🔴')).join(' et ');
  return {
    day: target.day,
    text: `Encore ${what} pour faire évoluer ${names[1]} en ${names[2]}`,
    exercise: pick(missing.includes('red') ? 'red' : 'green'),
  };
}
