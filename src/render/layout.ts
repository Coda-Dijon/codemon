import { BASE, NEW_REQUEST_URL } from '../config.ts';
import type { World } from '../types.ts';
import { esc } from './md.ts';

export type NavKey = 'ligue' | 'arene' | 'codedex' | 'flashcards' | 'none';

export interface PageOptions {
  title: string;
  description: string;
  world?: World;
  nav: NavKey;
  body: string;
  player?: string;
  scripts?: string[];
  daysToChristmas: number;
}

const bulbs = Array.from({ length: 16 }, (_, i) => {
  const color = ['#ff4d4d', '#2e8b57', '#d4af37', '#6ecbff'][i % 4];
  const y = [2, 5, 7, 8, 8, 7, 5, 2][i % 8];
  return `<span style="left:calc(${(i * 100) / 15}% - ${(i * 9) / 15}px);margin-top:${y}px;background:${color};box-shadow:0 0 10px ${color};animation-delay:${((i * 0.37) % 1.8).toFixed(2)}s"></span>`;
}).join('');

const navLink = (key: NavKey, current: NavKey, href: string, label: string) =>
  `<a href="${href}"${key === current ? ' aria-current="page"' : ''}>${label}</a>`;

export function page(o: PageOptions): string {
  const world = o.world ?? 'hawkins';
  return `<!doctype html>
<html lang="fr" data-world="${world}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)} · Codémon</title>
<meta name="description" content="${esc(o.description)}">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🎄</text></svg>">
<link rel="preload" href="${BASE}assets/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${BASE}assets/codemon.css">
<script>try{var w=localStorage.getItem('codemon:world');if(w)document.documentElement.dataset.world=w}catch(e){}</script>
</head>
<body${o.player ? ` data-player="${esc(o.player)}"` : ''}>
<div class="fog" aria-hidden="true"></div>
<div class="wrap">
<header class="stack" style="gap:18px">
  <div class="garland" aria-hidden="true">${bulbs}</div>
  <div class="top">
    <div>
      <a class="logo glow" href="${BASE}" style="font-family:var(--anton)">Codémon</a>
      <p class="tagline">La ligue des lutins · Promo 2026</p>
    </div>
    ${o.daysToChristmas > 0 ? `<div class="panel countdown"><b>J-${o.daysToChristmas}</b><small>avant Noël</small></div>` : ''}
  </div>
  <div class="worlds" role="group" aria-label="Choisir un monde">
    <button type="button" data-world-pick="hawkins" aria-pressed="false">Hawkins</button>
    <button type="button" data-world-pick="upside" aria-pressed="false">Upside Down</button>
    <button type="button" data-world-pick="abyss" aria-pressed="false">Abyss</button>
  </div>
  <nav class="main" aria-label="Navigation principale">
    ${navLink('ligue', o.nav, BASE, 'Ligue')}
    ${navLink('arene', o.nav, `${BASE}day/`, 'Arènes')}
    <a href="${BASE}player/LOGIN/" data-my-codedex="${BASE}player/LOGIN/" ${o.nav === 'codedex' ? 'aria-current="page"' : ''} hidden>Mon Codédex</a>
    <a href="${NEW_REQUEST_URL}" target="_blank" rel="noopener">Demander une capture ↗</a>
  </nav>
</header>
<main class="stack" style="gap:28px">
${o.body}
</main>
<footer>Validé par le formateur, calculé au dernier build · <a href="${BASE}data.json"><code>data.json</code></a><br>Codémon prolonge le <a href="https://codadvent.fr/" target="_blank" rel="noopener">calendrier de l'Avent Coda</a></footer>
</div>
<script src="${BASE}assets/js/app.js" defer></script>
${(o.scripts ?? []).map((s) => `<script src="${BASE}assets/js/${s}" defer></script>`).join('\n')}
</body>
</html>
`;
}
