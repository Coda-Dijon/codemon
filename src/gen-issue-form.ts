// Génère .github/ISSUE_TEMPLATE/capture.yml depuis contenu.md.
//   npm run gen:issue-form          → écrit le fichier
//   npm run check:issue-form        → échoue si le fichier n'est pas à jour (CI)
import { readFileSync, writeFileSync } from 'node:fs';
import { optionLabel } from './config.ts';
import { LABELS } from './league.ts';
import { parseContenu } from './parse/contenu.ts';
import { FIELD_EXERCISE, FIELD_PROOF } from './parse/issue.ts';

const PATH = '.github/ISSUE_TEMPLATE/capture.yml';
const { exercises } = parseContenu(readFileSync('contenu.md', 'utf8'));
const q = (s: string) => JSON.stringify(s); // une chaîne JSON est une chaîne YAML valide

const yaml = `# Fichier généré par \`npm run gen:issue-form\` depuis contenu.md : ne pas modifier à la main.
name: Demande de capture
description: Fais valider un exercice par le formateur.
title: "[Capture] "
labels: [${q(LABELS.pending)}]
body:
  - type: dropdown
    id: exercise
    attributes:
      label: ${q(FIELD_EXERCISE)}
      description: L'exercice que tu as résolu sans IA.
      options:
${exercises.map((e) => `        - ${q(optionLabel(e))}`).join('\n')}
    validations:
      required: true
  - type: input
    id: proof
    attributes:
      label: ${q(FIELD_PROOF)}
      description: Lien public vers ton code (repo, fichier ou gist).
      placeholder: https://github.com/mon-login/entrainement/blob/main/jour-10/solution.sh
    validations:
      required: true
`;

if (process.argv.includes('--check')) {
  let current = '';
  try {
    current = readFileSync(PATH, 'utf8');
  } catch {}
  if (current !== yaml) {
    console.error(`${PATH} n'est pas à jour : lance « npm run gen:issue-form » et commite le résultat.`);
    process.exit(1);
  }
  console.log(`${PATH} est à jour (${exercises.length} exercices).`);
} else {
  writeFileSync(PATH, yaml);
  console.log(`${PATH} généré (${exercises.length} exercices).`);
}
