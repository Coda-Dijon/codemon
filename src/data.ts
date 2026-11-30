import { readFileSync } from 'node:fs';
import { parseContenu } from './parse/contenu.ts';
import { parseFlashcards } from './parse/flashcards.ts';
import type { Creature, Day, DayMeta, Deck, Exercise, Player } from './types.ts';

const read = (path: string) => readFileSync(path, 'utf8');

export interface ReferenceData {
  promo: string;
  year: number;
  days: Day[];
  exercises: Exercise[];
  players: Player[];
  decks: Deck[];
}

/** Charge et vérifie toutes les données versionnées. Lève une erreur lisible si quelque chose cloche. */
export function loadReferenceData(): ReferenceData {
  const { promo, year, days: metas } = JSON.parse(read('data/days.json')) as { promo: string; year: number; days: DayMeta[] };
  const sprites = JSON.parse(read('data/sprites.json')) as Record<string, Creature>;
  const players = JSON.parse(read(process.env.PLAYERS_FILE ?? 'data/players.json')) as Player[];
  const contenu = parseContenu(read('contenu.md'));
  const errors: string[] = [];

  const days: Day[] = metas.map((meta) => {
    const content = contenu.days.find((d) => d.day === meta.day);
    const creature = sprites[String(meta.day)];
    if (!content) errors.push(`contenu.md : pas de section « ## Jour ${meta.day} : … »`);
    if (!creature) errors.push(`data/sprites.json : pas de créature pour le jour ${meta.day}`);
    return { ...meta, ...content!, creature: creature! };
  });
  for (const d of contenu.days)
    if (!metas.some((m) => m.day === d.day)) errors.push(`contenu.md : le jour ${d.day} est absent de data/days.json`);

  const seen = new Set<string>();
  players.forEach((p, i) => {
    if (!p.login || !p.team || typeof p.active !== 'boolean') errors.push(`players.json [${i}] : login, team et active sont obligatoires`);
    const key = p.login?.toLowerCase();
    if (seen.has(key)) errors.push(`players.json : le login « ${p.login} » apparaît deux fois`);
    seen.add(key);
  });

  let decks: Deck[] = [];
  try {
    decks = parseFlashcards(read('data/flashcards.md'), metas.map((m) => m.day));
  } catch (e) {
    errors.push(`data/flashcards.md : ${(e as Error).message}`);
  }

  if (errors.length) throw new Error(`Données invalides :\n- ${errors.join('\n- ')}`);
  return { promo, year, days, exercises: contenu.exercises, players, decks };
}
