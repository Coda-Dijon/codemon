import type { Creature } from '../types.ts';
import { esc } from './md.ts';

export type SpriteMode = 'normal' | 'silhouette' | 'shiny';

function mix(hex: string, to: string, t: number): string {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = rgb(hex);
  const b = rgb(to);
  return '#' + a.map((v, i) => Math.round(v + (b[i]! - v) * t).toString(16).padStart(2, '0')).join('');
}

/** Palette reprise du composant Sprite de la maquette Claude Design. */
function palette(creature: Creature, mode: SpriteMode): Record<string, string> {
  const main = mode === 'shiny' ? creature.shiny : creature.color;
  return {
    k: '#140f18', e: '#0b0b0b', w: '#f5f5f5', r: '#d63a3a', R: '#7d1c1c', g: '#3ecf6e', y: '#d4af37',
    s: '#8a8f98', d: '#1b2230', p: '#ff8fb1', f: '#f1c27d',
    a: main, b: mix(main, '#000000', 0.38), c: mix(main, '#ffffff', 0.5),
  };
}

/**
 * Sprite 16×16 en SVG inline. Les pixels contigus de même couleur d'une ligne sont fusionnés
 * en un seul <rect> pour garder un poids de l'ordre du kilo-octet.
 */
export function sprite(creature: Creature, stage: 1 | 2 | 3, mode: SpriteMode, size = 64, label?: string): string {
  const grid = creature.grids[stage - 1] ?? [];
  const pal = palette(creature, mode);
  const colorOf = (ch: string) => (mode === 'silhouette' ? (ch === 'k' ? '#34343f' : '#17171d') : pal[ch]);
  const byColor = new Map<string, string[]>();
  grid.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x]!;
      const color = ch === '.' ? undefined : colorOf(ch);
      let w = 1;
      while (color && x + w < row.length && row[x + w] !== '.' && colorOf(row[x + w]!) === color) w++;
      if (color) byColor.set(color, [...(byColor.get(color) ?? []), `M${x} ${y}h${w}v1h-${w}z`]);
      x += w;
    }
  });
  const paths = [...byColor].map(([color, d]) => `<path fill="${color}" d="${d.join('')}"/>`).join('');
  const name = label ?? (mode === 'silhouette' ? 'Créature inconnue' : `${creature.names[stage - 1]}, type ${creature.type}${mode === 'shiny' ? ', variante shiny' : ''}`);
  return `<svg class="sprite sprite-${mode}" width="${size}" height="${size}" viewBox="0 0 16 16" shape-rendering="crispEdges" role="img" aria-label="${esc(name)}"><title>${esc(name)}</title>${paths}</svg>`;
}
