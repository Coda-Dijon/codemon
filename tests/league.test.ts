import { describe, expect, it } from 'vitest';
import { classifyIssues, computeLeague, currentDay, LABELS, progressOf, stageOf, trainerLevel } from '../src/league.ts';
import { optionLabel } from '../src/config.ts';
import type { Capture, Creature, Exercise, Issue, Player } from '../src/types.ts';

const ex = (id: string, day: number, level: Exercise['level']): Exercise => ({
  id, day, level, source: 'Codewars', sourceIcon: '🥋', title: id, labelMd: id, why: '',
});

const exercises: Exercise[] = [
  ex('d07-g1', 7, 'green'), ex('d07-g2', 7, 'green'), ex('d07-y1', 7, 'yellow'), ex('d07-r1', 7, 'red'), ex('d07-r2', 7, 'red'),
  ex('d08-g1', 8, 'green'), ex('d08-y1', 8, 'yellow'), ex('d08-r1', 8, 'red'),
];
const creature = (names: [string, string, string]): Creature => ({ type: 'T', color: '#000', shiny: '#fff', names, grids: [] });
const days = [
  { day: 7, creature: creature(['Tikotik', 'Chronelfe', 'Horlogarde']) },
  { day: 8, creature: creature(['Postito', 'Exemplume', 'Mappatriarche']) },
];
const players: Player[] = [
  { login: 'elfe-alice', team: 'Les Grelots', active: true },
  { login: 'elfe-bob', team: 'Les Flocons', active: true },
  { login: 'elfe-carl', team: 'Les Grelots', active: false },
];

let n = 0;
const cap = (login: string, exerciseId: string, extra: Partial<Capture> = {}): Capture => ({
  login, exerciseId, shiny: false, boss: false, at: `2026-12-07T10:${String(n++).padStart(2, '0')}:00Z`, issueUrl: `#${n}`, ...extra,
});
const issue = (number: number, author: string, exerciseId: string, state: Issue['state'], labels: string[], at = '2026-12-07T10:00:00Z'): Issue => ({
  number, url: `https://x/${number}`, author, state, labels, createdAt: at, closedAt: state === 'closed' ? at : undefined,
  body: `### Exercice\n\n${optionLabel(exercises.find((e) => e.id === exerciseId) ?? { day: 99, title: exerciseId })}\n\n### Lien vers ton code\n\nhttps://x`,
});

describe('formes de créature', () => {
  const day7 = exercises.filter((e) => e.day === 7);
  it('0 sans capture', () => expect(stageOf(day7, new Set())).toBe(0));
  it('1 avec un exercice', () => expect(stageOf(day7, new Set(['d07-g1']))).toBe(1));
  it('1 avec un 🟢 et un 🔴 mais sans le 🟡 du jour', () => expect(stageOf(day7, new Set(['d07-g1', 'd07-r1']))).toBe(1));
  it('2 avec le 🟡 du jour', () => expect(stageOf(day7, new Set(['d07-y1']))).toBe(2));
  it('2 avec le 🟡 et un 🔴 mais sans 🟢', () => expect(stageOf(day7, new Set(['d07-y1', 'd07-r1']))).toBe(2));
  it('3 avec un exercice de chaque couleur', () => expect(stageOf(day7, new Set(['d07-g1', 'd07-y1', 'd07-r2']))).toBe(3));
});

describe('niveaux de dresseur', () => {
  it.each([
    [0, 'Elfe stagiaire'], [99, 'Elfe stagiaire'], [100, 'Elfe confirmé'], [250, 'Chasseur de Démogorgon'], [500, 'Gardien du Pôle Nord'],
    [799, 'Gardien du Pôle Nord'], [800, "Explorateur de l'Upside Down"], [1100, 'Maître des rennes'], [1500, 'Héros de Hawkins'], [2000, 'Légende de Codémon'], [9999, 'Légende de Codémon'],
  ])('%i XP → %s', (xp, name) => expect(trainerLevel(xp).name).toBe(name));
});

describe('computeLeague', () => {
  it('US-11 : 2 🟢 + 1 🟡 = 45 XP, Elfe stagiaire, prochain palier 100', () => {
    const league = computeLeague([cap('elfe-alice', 'd07-g1'), cap('elfe-alice', 'd07-g2'), cap('elfe-alice', 'd07-y1')], exercises, days, players);
    const alice = league.players.find((p) => p.login === 'elfe-alice')!;
    expect(alice.xp).toBe(45);
    expect(alice.level.name).toBe('Elfe stagiaire');
    expect(alice.level.next).toEqual({ name: 'Elfe confirmé', min: 100 });
  });

  it('shiny +30, boss +100, badges et compteur de shiny', () => {
    const league = computeLeague(
      [cap('elfe-bob', 'd08-g1'), cap('elfe-bob', 'd08-y1', { shiny: true }), cap('elfe-bob', 'd08-r1', { boss: true })],
      exercises, days, players,
    );
    const bob = league.players.find((p) => p.login === 'elfe-bob')!;
    expect(bob.xp).toBe(10 + 25 + 30 + 50 + 100);
    expect(bob.stages[8]).toBe(3);
    expect(bob.shinyDays).toEqual([8]);
    expect(bob.badges).toBe(1);
  });

  it('ignore les joueurs inactifs et départage les égalités par l’ancienneté du total', () => {
    const league = computeLeague(
      [cap('elfe-bob', 'd07-g1'), cap('elfe-alice', 'd07-g2'), cap('elfe-carl', 'd07-r1')],
      exercises, days, players,
    );
    expect(league.players.map((p) => p.login)).toEqual(['elfe-bob', 'elfe-alice']);
    expect(league.capturedBy[7]).toBe(2);
  });

  it('XP d’équipe = moyenne des membres actifs', () => {
    const league = computeLeague([cap('elfe-alice', 'd07-r1')], exercises, days, [
      ...players,
      { login: 'elfe-dan', team: 'Les Grelots', active: true },
    ]);
    expect(league.teams[0]).toMatchObject({ name: 'Les Grelots', members: 2, xp: 25 });
  });
});

describe('classifyIssues', () => {
  it('une issue fermée ✅ d’un joueur inscrit devient une capture', () => {
    const { captures } = classifyIssues([issue(1, 'elfe-alice', 'd07-g1', 'closed', [LABELS.capture, LABELS.shiny])], exercises, players);
    expect(captures).toEqual([expect.objectContaining({ login: 'elfe-alice', exerciseId: 'd07-g1', shiny: true })]);
  });

  it('ignore : non inscrit, inactif, fermée sans ✅, exercice inconnu (avec avertissement)', () => {
    const { captures, requests, warnings } = classifyIssues(
      [
        issue(1, 'inconnu42', 'd07-g1', 'closed', [LABELS.capture]),
        issue(2, 'elfe-carl', 'd07-g1', 'closed', [LABELS.capture]),
        issue(3, 'elfe-alice', 'd07-g1', 'closed', []),
        issue(4, 'elfe-alice', 'd99-nope', 'closed', [LABELS.capture]),
      ],
      exercises, players,
    );
    expect(captures).toEqual([]);
    expect(requests).toEqual([]);
    expect(warnings).toEqual([expect.stringContaining('#4')]);
  });

  it('une paire (joueur, exercice) validée deux fois ne compte qu’une fois, shiny cumulé', () => {
    const { captures } = classifyIssues(
      [
        issue(1, 'elfe-alice', 'd07-g1', 'closed', [LABELS.capture], '2026-12-07T09:00:00Z'),
        issue(2, 'Elfe-Alice', 'd07-g1', 'closed', [LABELS.capture, LABELS.shiny], '2026-12-07T11:00:00Z'),
      ],
      exercises, players,
    );
    expect(captures).toHaveLength(1);
    expect(captures[0]).toMatchObject({ at: '2026-12-07T09:00:00Z', shiny: true });
  });

  it('les issues ouvertes deviennent des demandes en attente ou à revoir', () => {
    const { requests } = classifyIssues(
      [issue(1, 'elfe-alice', 'd07-g1', 'open', [LABELS.pending]), issue(2, 'elfe-alice', 'd07-y1', 'open', [LABELS.toReview])],
      exercises, players,
    );
    expect(requests.map((r) => r.status)).toEqual(['pending', 'to-review']);
  });
});

describe('progressOf', () => {
  it('US-15 : un statut par exercice, la capture l’emporte sur la demande ouverte', () => {
    const { captures, requests } = classifyIssues(
      [
        issue(1, 'elfe-bob', 'd07-g1', 'closed', [LABELS.capture]),
        issue(2, 'elfe-bob', 'd07-g1', 'open', [LABELS.pending]),
        issue(3, 'elfe-bob', 'd07-y1', 'open', [LABELS.pending]),
        issue(4, 'elfe-bob', 'd07-r2', 'open', [LABELS.toReview]),
      ],
      exercises, players,
    );
    const day7 = progressOf('elfe-bob', captures, requests, exercises, days, 7).days[0]!;
    expect(Object.fromEntries(day7.exercises.map((e) => [e.id, e.status]))).toEqual({
      'd07-g1': 'validated', 'd07-g2': 'todo', 'd07-y1': 'pending', 'd07-r1': 'todo', 'd07-r2': 'to-review',
    });
    expect(day7).toMatchObject({ stage: 1, validated: 1, total: 5 });
  });

  it('US-16 : forme 1 → valider le chapitre du jour', () => {
    const { nextGoal } = progressOf('elfe-bob', [cap('elfe-bob', 'd07-g1')], [], exercises, days, 7);
    expect(nextGoal).toMatchObject({ day: 7, text: 'Valide le chapitre du jour 🟡 pour faire évoluer Tikotik en Chronelfe' });
    expect(nextGoal!.exercise!.id).toBe('d07-y1');
  });

  it('US-16 : forme 2 → il manque les couleurs non validées', () => {
    const onlyYellow = progressOf('elfe-bob', [cap('elfe-bob', 'd07-y1')], [], exercises, days, 7).nextGoal!;
    expect(onlyYellow.text).toBe('Encore un exercice 🟢 et un exercice 🔴 pour faire évoluer Chronelfe en Horlogarde');
    expect(onlyYellow.exercise!.id).toBe('d07-r1');
    const greenAndYellow = progressOf('elfe-bob', [cap('elfe-bob', 'd07-g1'), cap('elfe-bob', 'd07-y1')], [], exercises, days, 7).nextGoal!;
    expect(greenAndYellow.text).toBe('Encore un exercice 🔴 pour faire évoluer Chronelfe en Horlogarde');
  });

  it('sans capture : capturer la créature avec un 🟢', () => {
    const { nextGoal } = progressOf('elfe-bob', [], [], exercises, days, 8);
    expect(nextGoal).toMatchObject({ day: 8, text: expect.stringContaining('Capture Postito') });
    expect(nextGoal!.exercise!.id).toBe('d08-g1');
  });

  it('journée terminée : se rabat sur la journée ouverte la moins avancée', () => {
    const done = ['d08-g1', 'd08-y1', 'd08-r1'].map((id) => cap('elfe-bob', id));
    expect(progressOf('elfe-bob', done, [], exercises, days, 8).nextGoal!.day).toBe(7);
  });

  it('jour courant : aujourd’hui, sinon le prochain, sinon le dernier', () => {
    expect(currentDay(days, 7)).toBe(7);
    expect(currentDay(days, 1)).toBe(7);
    expect(currentDay(days, 25)).toBe(8);
  });
});
