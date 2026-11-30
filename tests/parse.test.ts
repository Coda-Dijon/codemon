import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseContenu, slugify } from '../src/parse/contenu.ts';
import { FlashcardsError, parseFlashcards } from '../src/parse/flashcards.ts';
import { optionLabel } from '../src/config.ts';
import { parseExerciseId } from '../src/parse/issue.ts';

const contenu = parseContenu(readFileSync('contenu.md', 'utf8'));
const DAYS = [7, 8, 9, 10, 11, 14, 15, 16, 17, 18];

describe('parseContenu (vrai contenu.md)', () => {
  it('trouve les 10 journées avec un objectif', () => {
    expect(contenu.days.map((d) => d.day)).toEqual(DAYS);
    for (const d of contenu.days) expect(d.objective, `jour ${d.day}`).not.toBe('');
  });

  it('lit les contraintes explicites', () => {
    const withConstraint = contenu.days.filter((d) => d.constraint).map((d) => d.day);
    expect(withConstraint).toEqual([10, 11, 18]);
  });

  it('a des identifiants uniques et stables', () => {
    const ids = contenu.exercises.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('d07-time-conversion');
    expect(ids).toContain('d10-day-1-calorie-counting');
  });

  it('chaque journée a au moins un 🟢, un 🟡 et un 🔴', () => {
    for (const day of DAYS) {
      const levels = new Set(contenu.exercises.filter((e) => e.day === day).map((e) => e.level));
      expect([...levels].sort(), `jour ${day}`).toEqual(['green', 'red', 'yellow']);
    }
  });

  it('le seul 🟡 de chaque journée est le chapitre du jour du calendrier de l’Avent Coda', () => {
    for (const day of DAYS) {
      const yellows = contenu.exercises.filter((e) => e.day === day && e.level === 'yellow');
      expect(yellows, `jour ${day}`).toHaveLength(1);
      expect(yellows[0]).toMatchObject({ source: 'Avent 26', url: `https://codadvent.fr/?day=${String(day).padStart(2, '0')}` });
    }
  });

  it('extrait source, icône, titre et lien', () => {
    const e = contenu.exercises.find((x) => x.id === 'd07-time-conversion')!;
    expect(e).toMatchObject({ day: 7, level: 'green', source: 'HackerRank', sourceIcon: '🏆', title: 'Time Conversion' });
    expect(e.url).toMatch(/^https:\/\/www\.hackerrank\.com\//);
  });

  it('gère les exercices sans lien (kata, atelier) et la ligne HackerRank multiple', () => {
    expect(contenu.exercises.find((e) => e.id === 'd11-mars-rover')).toMatchObject({ source: 'Kata', url: undefined });
    expect(contenu.exercises.filter((e) => e.day === 10 && e.source === 'HackerRank')).toHaveLength(1);
  });

  it('slugify retire accents et ponctuation', () => {
    expect(slugify("Jour 11 : Un bug bloque la tournée")).toBe('jour-11-un-bug-bloque-la-tournee');
  });
});

describe('parseFlashcards', () => {
  it('lit tous les paquets du vrai fichier, au moins 6 cartes chacun', () => {
    const decks = parseFlashcards(readFileSync('data/flashcards.md', 'utf8'), DAYS);
    expect(decks.map((d) => d.day)).toEqual(DAYS);
    for (const d of decks) expect(d.cards.length, `jour ${d.day}`).toBeGreaterThanOrEqual(6);
  });

  it('détache l’astuce et garde les blocs de code', () => {
    const decks = parseFlashcards(readFileSync('data/flashcards.md', 'utf8'));
    const card = decks.find((d) => d.day === 10)!.cards[1]!;
    expect(card.id).toBe('d10-2');
    expect(card.answerMd).toContain('sort | uniq -c | sort -rn');
    expect(card.tip).toContain('adjacentes');
  });

  it('ne coupe pas sur un ### dans un bloc de code', () => {
    const md = '## Jour 07 · T\n\n### Q ?\n```md\n### pas une carte\n```\n';
    expect(parseFlashcards(md)[0]!.cards).toHaveLength(1);
  });

  it('échoue avec le numéro de ligne si une carte n’a pas de réponse', () => {
    expect(() => parseFlashcards('## Jour 07 · T\n\n### Sans réponse ?\n\n### Q2\nR')).toThrow(/Ligne 3/);
  });

  it('échoue sur un jour inconnu ou un paquet vide', () => {
    expect(() => parseFlashcards('## Jour 12 · T\n### Q\nR', DAYS)).toThrow(FlashcardsError);
    expect(() => parseFlashcards('## Jour 07 · T\n\n## Jour 08 · U\n### Q\nR')).toThrow(/vide/);
  });
});

describe('libellés du formulaire', () => {
  it('ont la forme « 7 décembre - Bug Bounty » (préfixe Chapitre / Day / Jour retiré)', () => {
    const label = (id: string) => optionLabel(contenu.exercises.find((e) => e.id === id)!);
    expect(label('d07-chapitre-0-bug-bounty')).toBe('7 décembre - Bug Bounty');
    expect(label('d10-day-1-calorie-counting')).toBe('10 décembre - Calorie Counting');
    expect(label('d07-jour-11-un-bug-bloque-la-tournee')).toBe('7 décembre - Un bug bloque la tournée');
    expect(label('d07-time-conversion')).toBe('7 décembre - Time Conversion');
  });

  it('sont uniques (sinon deux exercices seraient confondus)', () => {
    const labels = contenu.exercises.map(optionLabel);
    expect(new Set(labels).size).toBe(labels.length);
  });
});

describe('parseExerciseId (corps d’issue du formulaire)', () => {
  const body = `### Exercice

10 décembre - Calorie Counting

### Lien vers ton code

https://github.com/lutin-alice/aoc/blob/main/day1.sh`;

  it('retrouve l’exercice à partir de son libellé', () =>
    expect(parseExerciseId(body, contenu.exercises)).toBe('d10-day-1-calorie-counting'));
  it('renvoie undefined si le corps est mal formé ou l’exercice inconnu', () => {
    expect(parseExerciseId('Coucou', contenu.exercises)).toBeUndefined();
    expect(parseExerciseId(null, contenu.exercises)).toBeUndefined();
    expect(parseExerciseId('### Exercice\n\n12 décembre - N’importe quoi', contenu.exercises)).toBeUndefined();
  });
});
