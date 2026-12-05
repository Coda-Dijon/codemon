import { BASE, NEW_REQUEST_URL, SITE_URL, SOCIAL_IMAGE } from '../config.ts';
import type { World } from '../types.ts';
import { esc } from './md.ts';

export type NavKey = 'ligue' | 'arene' | 'codedex' | 'flashcards' | 'ancrage' | 'none';

export interface PageOptions {
  /** Chemin de la page relatif à la racine du site, ex. « day/10/ » (« » pour l'accueil). */
  path: string;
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

const SOCIAL_ALT =
  "Codémon, la ligue des elfes : 10 journées d'entraînement sans IA où chaque exercice validé fait capturer et évoluer une créature.";

/** Balises de partage (Open Graph, Twitter/X) : aperçu riche sur LinkedIn, Discord, Slack, WhatsApp… */
function socialMeta(o: PageOptions): string {
  const url = SITE_URL + o.path;
  const image = SITE_URL + SOCIAL_IMAGE.path;
  const title = o.path === '' ? 'Codémon · la ligue des elfes' : `${o.title} · Codémon`;
  return `<link rel="canonical" href="${esc(url)}">
<meta name="theme-color" content="#050505">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Codémon">
<meta property="og:locale" content="fr_FR">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:secure_url" content="${esc(image)}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="${SOCIAL_IMAGE.width}">
<meta property="og:image:height" content="${SOCIAL_IMAGE.height}">
<meta property="og:image:alt" content="${esc(SOCIAL_ALT)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(o.description)}">
<meta name="twitter:image" content="${esc(image)}">
<meta name="twitter:image:alt" content="${esc(SOCIAL_ALT)}">`;
}

export function page(o: PageOptions): string {
  const world = o.world ?? 'hawkins';
  return `<!doctype html>
<html lang="fr" data-world="${world}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)} · Codémon</title>
<meta name="description" content="${esc(o.description)}">
${socialMeta(o)}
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
      <p class="tagline">La ligue des elfes · Promo 2026</p>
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
    ${navLink('ancrage', o.nav, `${BASE}ancrage/`, 'Ancrage')}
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
