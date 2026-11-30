// Génère .github/ISSUE_TEMPLATE/capture.yml depuis contenu.md.
//   npm run gen:issue-form          → écrit le fichier
//   npm run check:issue-form        → échoue si le fichier n'est pas à jour (CI)
import { readFileSync, writeFileSync } from 'node:fs';
import { LEVEL_EMOJI, optionLabel } from './config.ts';
import { LABELS } from './league.ts';
import { parseContenu } from './parse/contenu.ts';
import { FIELD_EXERCISE, FIELD_NOTES, FIELD_PROOF } from './parse/issue.ts';

const PATH = '.github/ISSUE_TEMPLATE/capture.yml';
const { exercises } = parseContenu(readFileSync('contenu.md', 'utf8'));
const q = (s: string) => JSON.stringify(s); // une chaîne JSON est une chaîne YAML valide

const yaml = `# ⚠️ Fichier généré par \`npm run gen:issue-form\` depuis contenu.md : ne pas modifier à la main.
name: 🎯 Demande de capture
description: Fais valider un exercice par le formateur pour capturer ou faire évoluer une créature.
title: "[Capture] "
labels: [${q(LABELS.pending)}]
body:
  - type: markdown
    attributes:
      value: |
        Choisis l'exercice résolu **sans IA**, colle le lien vers ton code, puis envoie.
        Le formateur posera ✅ (capture validée) ou 🔁 (à corriger : corrige puis commente « corrigé »).
        ${LEVEL_EMOJI.green} échauffement · ${LEVEL_EMOJI.yellow} cœur de la journée · ${LEVEL_EMOJI.red} pour aller plus loin
  - type: dropdown
    id: exercise
    attributes:
      label: ${q(FIELD_EXERCISE)}
      options:
${exercises.map((e) => `        - ${q(optionLabel(e))}`).join('\n')}
    validations:
      required: true
  - type: input
    id: proof
    attributes:
      label: ${q(FIELD_PROOF)}
      description: Repo, fichier, gist… (lien public). Ne commite jamais tes inputs Advent of Code.
      placeholder: https://github.com/mon-login/entrainement/blob/main/jour-10/solution.sh
    validations:
      required: true
  - type: textarea
    id: notes
    attributes:
      label: ${q(FIELD_NOTES)}
      description: Facultatif.
`;

if (process.argv.includes('--check')) {
  let current = '';
  try {
    current = readFileSync(PATH, 'utf8');
  } catch {}
  if (current !== yaml) {
    console.error(`❌ ${PATH} n'est pas à jour : lance « npm run gen:issue-form » et commite le résultat.`);
    process.exit(1);
  }
  console.log(`✅ ${PATH} est à jour (${exercises.length} exercices).`);
} else {
  writeFileSync(PATH, yaml);
  writeFileSync('.github/ISSUE_TEMPLATE/config.yml', 'blank_issues_enabled: true\n');
  console.log(`✅ ${PATH} généré (${exercises.length} exercices).`);
}
