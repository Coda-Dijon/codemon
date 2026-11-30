// Génère tests/fixtures/issues.json : un faux historique d'issues pour construire le site hors ligne.
//   FAKE_ISSUES=tests/fixtures/issues.json PLAYERS_FILE=tests/fixtures/players.json TODAY=14 BASE_PATH=/ npm run build
import { readFileSync, writeFileSync } from 'node:fs';
import { optionLabel } from '../src/config.ts';
import { LABELS } from '../src/league.ts';
import { parseContenu } from '../src/parse/contenu.ts';
import type { Issue } from '../src/types.ts';

const { exercises } = parseContenu(readFileSync('contenu.md', 'utf8'));
const players = ['lutin-alice', 'lutin-yanis', 'lutin-chloe', 'lutin-mehdi', 'lutin-ines', 'lutin-bob', 'lutin-lea', 'lutin-tom', 'inconnu42'];
let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const issues: Issue[] = [];
let n = 1;
players.forEach((login, p) => {
  for (const e of exercises.filter((x) => x.day <= 14)) {
    const r = rand();
    if (r > 0.85 - p * 0.06) continue;
    const day = String(e.day).padStart(2, '0');
    const at = `2026-12-${day}T${String(9 + (n % 8)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}:00Z`;
    const state = r < 0.55 ? 'closed' : 'open';
    const labels = state === 'closed' ? [LABELS.capture, ...(r < 0.06 ? [LABELS.shiny] : [])] : [r < 0.68 ? LABELS.toReview : LABELS.pending];
    issues.push({
      number: n, url: `https://github.com/Coda-Dijon/codemon/issues/${n}`, author: login, state, labels,
      body: `### Exercice\n\n${optionLabel(e)}\n\n### Lien vers ton code\n\nhttps://github.com/${login}/training\n\n### Ce dont tu es fier·e / ce qui t’a bloqué\n\n_No response_`,
      createdAt: at, closedAt: state === 'closed' ? at : undefined,
    });
    n++;
  }
});
writeFileSync('tests/fixtures/issues.json', JSON.stringify(issues, null, 1) + '\n');
console.log(`${issues.length} issues factices`);
