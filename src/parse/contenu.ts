import type { DayContent, Exercise, Level } from '../types.ts';

const LEVELS: Record<string, Level> = { '🟢': 'green', '🟡': 'yellow', '🔴': 'red' };

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
    .replace(/-$/, '');
}

export const pad = (day: number) => String(day).padStart(2, '0');

/** Découpe une ligne de tableau Markdown en cellules (sans les bords). */
function cells(line: string): string[] {
  return line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim());
}

const stripMd = (md: string) =>
  md
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|`/g, '')
    .trim();

/** Titre court d'un exercice : texte du lien ou du gras de tête, sinon début de la cellule. */
function titleOf(cell: string): string {
  const link = cell.match(/^\[([^\]]+)\]\(/);
  if (link?.[1]) return link[1].trim();
  const bold = cell.match(/^\*\*([^*]+)\*\*/);
  if (bold?.[1]) return bold[1].trim();
  return stripMd(cell).split(/ : | \(/)[0]!.trim();
}

function splitSource(cell: string): { sourceIcon: string; source: string } {
  const m = cell.match(/^(\p{Extended_Pictographic}️?)\s*(.*)$/u);
  return m ? { sourceIcon: m[1]!, source: m[2]!.trim() } : { sourceIcon: '', source: cell.trim() };
}

export interface Contenu {
  days: DayContent[];
  exercises: Exercise[];
}

/**
 * Lit contenu.md : une section « ## Jour N : Titre » par journée, un tableau
 * Niveau | Plateforme | Exercice | Pourquoi, et les lignes **Objectif** / **Contrainte**.
 * L'identifiant d'un exercice dérive de son titre : ne pas renommer un exercice déjà ouvert.
 */
export function parseContenu(markdown: string): Contenu {
  const days: DayContent[] = [];
  const exercises: Exercise[] = [];
  let current: (DayContent & { notes: string[] }) | undefined;

  const flush = () => {
    if (!current) return;
    const { notes, ...day } = current;
    days.push({ ...day, notesMd: notes.join('\n').trim() });
  };

  for (const line of markdown.split(/\r?\n/)) {
    const heading = line.match(/^## Jour (\d+)\s*:\s*(.+)$/);
    if (heading) {
      flush();
      current = { day: Number(heading[1]), title: heading[2]!.trim(), objective: '', notesMd: '', notes: [] };
      continue;
    }
    if (!current) continue;
    if (line.startsWith('## ')) {
      flush();
      current = undefined;
      continue;
    }

    const objective = line.match(/^\*\*Objectif\*\*\s*:\s*(.+)$/);
    if (objective) {
      current.objective = objective[1]!.trim();
      continue;
    }
    const constraint = line.match(/^\*\*Contrainte\*\*\s*:\s*(.+)$/);
    if (constraint) {
      current.constraint = constraint[1]!.trim();
      continue;
    }

    if (line.trim().startsWith('|')) {
      const [levelCell = '', sourceCell = '', label = '', why = ''] = cells(line);
      const level = LEVELS[levelCell];
      if (!level) continue; // en-tête ou séparateur
      const title = titleOf(label);
      const base = `d${pad(current.day)}-${slugify(title)}`;
      let id = base;
      for (let n = 2; exercises.some((e) => e.id === id); n++) id = `${base}-${n}`;
      const url = label.match(/\]\((https?:[^)]+)\)/)?.[1];
      exercises.push({ id, day: current.day, level, ...splitSource(sourceCell), title, url, labelMd: label, why });
      continue;
    }

    if (line.trim() === '---') continue;
    current.notes.push(line);
  }
  flush();
  return { days, exercises };
}
