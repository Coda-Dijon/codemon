// Usage unique : extrait les 30 sprites (grilles 16×16) de l'export Claude Design
// vers data/sprites.json. À relancer seulement si la maquette change.
//   npm run extract:sprites -- "Design/Codémon · la ligue des lutins.html"
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import vm from 'node:vm';

type Entry = { mime: string; compressed: boolean; data: string };

const source = process.argv[2] ?? 'Design/Codémon · la ligue des lutins.html';

function manifestOf(html: string): Record<string, Entry> {
  const match = html.match(/<script type="__bundler\/manifest">([\s\S]*?)<\/script>/);
  if (!match?.[1]) throw new Error('Manifest du bundle introuvable');
  return JSON.parse(match[1]);
}

function decode(entry: Entry): string {
  const raw = Buffer.from(entry.data, 'base64');
  return (entry.compressed ? gunzipSync(raw) : raw).toString('utf8');
}

function findSpriteData(html: string): unknown {
  for (const entry of Object.values(manifestOf(html))) {
    if (entry.mime !== 'text/html') continue;
    const page = decode(entry);
    const tpl = page.match(/<script type="__bundler\/template">([\s\S]*?)<\/script>/);
    if (!tpl?.[1]) continue;
    const template: string = JSON.parse(tpl[1]);
    const start = template.indexOf('Component._d = {');
    if (start < 0) continue;
    const end = template.indexOf('return Component._d;', start);
    const literal = template.slice(start + 'Component._d = '.length, end).trim().replace(/;$/, '');
    // Littéral d'objet JS (clés non quotées, chaînes en apostrophes) : évalué dans un contexte vide.
    return vm.runInNewContext(`(${literal})`, {}, { timeout: 1000 });
  }
  throw new Error('Composant Sprite introuvable dans la maquette');
}

const data = findSpriteData(readFileSync(source, 'utf8')) as Record<
  string,
  { type: string; color: string; shiny: string; names: string[]; s: string[][] }
>;
const out = Object.fromEntries(
  Object.entries(data).map(([day, d]) => [day, { type: d.type, color: d.color, shiny: d.shiny, names: d.names, grids: d.s }]),
);
writeFileSync('data/sprites.json', JSON.stringify(out, null, 1) + '\n');
console.log(`data/sprites.json : ${Object.keys(out).length} créatures`);
