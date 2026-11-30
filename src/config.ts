import type { Exercise, Level } from './types.ts';

/** owner/repo du repo central (fourni par GitHub Actions, sinon valeur par défaut). */
export const REPO = process.env.GITHUB_REPOSITORY ?? 'Coda-Dijon/codemon';
export const REPO_URL = `https://github.com/${REPO}`;
/** Préfixe des URL du site : /codemon/ sur GitHub Pages, / en local (BASE_PATH=/). */
export const BASE = process.env.BASE_PATH ?? `/${REPO.split('/')[1]}/`;

export const LEVEL_EMOJI: Record<Level, string> = { green: '🟢', yellow: '🟡', red: '🔴' };
export const LEVEL_NAME: Record<Level, string> = { green: 'Échauffement', yellow: 'Cœur de la journée', red: 'Pour aller plus loin' };

/** Libellé d'une option du formulaire d'issue : l'identifiant doit rester avant le premier « · ». */
export const optionLabel = (e: Exercise) => `${e.id} · ${LEVEL_EMOJI[e.level]} ${e.title}`;

export const requestUrl = (e: Exercise) =>
  `${REPO_URL}/issues/new?template=capture.yml&title=${encodeURIComponent(`[Capture] ${e.id}`)}&exercise=${encodeURIComponent(optionLabel(e))}`;

export const NEW_REQUEST_URL = `${REPO_URL}/issues/new?template=capture.yml`;

/** Jour de décembre à Paris (0 si on n'est pas en décembre de l'année de la promo). TODAY=14 pour forcer. */
export function todayInDecember(year: number, now = new Date()): number {
  if (process.env.TODAY) return Number(process.env.TODAY);
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(now)
    .split('-')
    .map(Number);
  if (y === year && m === 12) return d!;
  return y! > year ? 99 : 0; // après la promo : tout est ouvert ; avant : rien n'a commencé
}
