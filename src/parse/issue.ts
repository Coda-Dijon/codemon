import { optionLabel } from '../config.ts';
import type { Exercise } from '../types.ts';

/** Titres des champs du formulaire d'issue (doivent correspondre à capture.yml). */
export const FIELD_EXERCISE = 'Exercice';
export const FIELD_PROOF = 'Lien vers ton code';

function section(body: string, heading: string): string | undefined {
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex((l) => l.trim() === `### ${heading}`);
  if (start < 0) return undefined;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => l.startsWith('### '));
  return (end < 0 ? rest : rest.slice(0, end)).join('\n').trim();
}

/**
 * Corps d'une issue créée avec le formulaire « Demande de capture » :
 *   ### Exercice
 *
 *   7 décembre - Bug Bounty
 * Renvoie l'identifiant de l'exercice correspondant, ou undefined si l'issue est mal formée.
 */
export function parseExerciseId(body: string | null | undefined, exercises: Exercise[]): string | undefined {
  const value = section(body ?? '', FIELD_EXERCISE)?.split(/\r?\n/)[0]?.trim();
  if (!value) return undefined;
  return exercises.find((e) => optionLabel(e) === value)?.id;
}

/** Valeur brute du champ Exercice (pour les messages d'avertissement). */
export const rawExercise = (body: string | null | undefined) => section(body ?? '', FIELD_EXERCISE)?.split(/\r?\n/)[0]?.trim();
