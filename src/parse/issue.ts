/** Titres des champs du formulaire d'issue (doivent correspondre à capture.yml). */
export const FIELD_EXERCISE = 'Exercice';
export const FIELD_PROOF = 'Lien vers ton code';
export const FIELD_NOTES = 'Ce dont tu es fier·e / ce qui t’a bloqué';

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
 *   d10-calorie-counting · 🔴 Calorie Counting
 * Renvoie l'identifiant avant le premier « · », ou undefined si l'issue est mal formée.
 */
export function parseExerciseId(body: string | null | undefined): string | undefined {
  const value = section(body ?? '', FIELD_EXERCISE);
  const id = value?.split('·')[0]?.trim();
  return id && /^d\d{2}-[a-z0-9-]+$/.test(id) ? id : undefined;
}
