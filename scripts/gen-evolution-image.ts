// Génère docs/evolution.svg (image du README) avec les vrais sprites du site.
//   npx tsx scripts/gen-evolution-image.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { sprite } from '../src/render/sprite.ts';
import type { Creature } from '../src/types.ts';

const creature = (JSON.parse(readFileSync('data/sprites.json', 'utf8')) as Record<string, Creature>)['10']!;
const W = 900;
const H = 300;
const S = 128;
const cols = [90, 300, 510, 760];
const YELLOW = '#f5c518';
const GREEN = '#3ecf6e';
const RED = '#e5383b';

const at = (svg: string, x: number, y: number) => svg.replace('<svg class=', `<svg x="${x}" y="${y}" class=`);
const dot = (x: number, y: number, color: string) => `<circle cx="${x}" cy="${y}" r="7" fill="${color}"/>`;
const text = (x: number, y: number, s: string, size: number, color: string, weight = 400) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Montserrat, Segoe UI, Helvetica, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}">${s}</text>`;
const arrow = (x1: number, x2: number, y: number) =>
  `<path d="M${x1} ${y}H${x2}m-10 -8l10 8l-10 8" fill="none" stroke="#ff4d4d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;

const forms = [
  { stage: 1, name: 'Grepou', line1: 'Forme 1', line2: 'un exercice validé' },
  { stage: 2, name: 'Pipelin', line1: 'Forme 2', line2: 'le chapitre du jour' },
  { stage: 3, name: 'Unixaure', line1: 'Forme 3', line2: 'un de chaque couleur' },
] as const;

let body = '';
forms.forEach((f, i) => {
  const cx = cols[i]! + S / 2;
  body += at(sprite(creature, f.stage, 'normal', S), cols[i]!, 40);
  body += text(cx, 200, f.name, 22, '#f5f5f5', 700);
  body += text(cx, 228, f.line1, 15, '#ff4d4d', 700);
  body += text(cx, 250, f.line2, 15, '#d3d3d3');
});
// Ce qu'il faut valider entre deux formes
const mid1 = (cols[0]! + S + cols[1]!) / 2;
const mid2 = (cols[1]! + S + cols[2]!) / 2;
body += arrow(cols[0]! + S + 4, cols[1]! - 4, 104) + dot(mid1, 80, YELLOW);
body += arrow(cols[1]! + S + 4, cols[2]! - 4, 104) + dot(mid2 - 10, 80, GREEN) + dot(mid2 + 10, 80, RED);
// Variante shiny
body += `<line x1="${cols[3]! - 46}" y1="40" x2="${cols[3]! - 46}" y2="260" stroke="#333" stroke-width="2" stroke-dasharray="6 6"/>`;
body += `<circle cx="${cols[3]! + S / 2}" cy="104" r="70" fill="#d4af37" opacity="0.12"/>`;
body += at(sprite(creature, 3, 'shiny', S), cols[3]!, 40);
body += text(cols[3]! + S / 2, 200, 'Unixaure', 22, '#d4af37', 700);
body += text(cols[3]! + S / 2, 228, 'Version shiny', 15, '#d4af37', 700);
body += text(cols[3]! + S / 2, 250, 'contrainte respectée', 15, '#d3d3d3');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Évolution de la créature du 10 décembre : Grepou, Pipelin, Unixaure, et sa version shiny">
<rect width="${W}" height="${H}" rx="16" fill="#0b0b0b"/>
${text(W / 2, 26, 'Créature du 10 décembre · journée « ligne de commande »', 14, '#d3d3d3', 700)}
${body}
${text(W / 2, 285, 'Pastille verte = échauffement · jaune = chapitre du jour du calendrier de l’Avent · rouge = pour aller plus loin', 12, '#9a9a9a')}
</svg>
`;
writeFileSync('docs/evolution.svg', svg);
console.log(`docs/evolution.svg (${svg.length} octets)`);
