import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { todayInDecember } from './config.ts';
import { loadReferenceData } from './data.ts';
import { fetchCaptureIssues } from './github.ts';
import { classifyIssues, computeLeague, currentDay, progressOf } from './league.ts';
import { pad } from './parse/contenu.ts';
import { page, type PageOptions } from './render/layout.ts';
import { arenaPage, arenasIndexPage, codedexPage, flashcardsPage, leaguePage, notFoundPage, ancragePage, tiragePage, type SiteContext } from './render/pages.ts';

const OUT = 'dist';

function write(path: string, content: string) {
  const file = join(OUT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

const data = loadReferenceData();
const issues = await fetchCaptureIssues();
const { captures, requests, warnings } = classifyIssues(issues, data.exercises, data.players);
warnings.forEach((w) => console.warn(`⚠️  ${w}`));

const today = todayInDecember(data.year);
const league = computeLeague(captures, data.exercises, data.days, data.players);
const ctx: SiteContext = {
  days: data.days,
  exercises: data.exercises,
  league,
  today,
  focusDay: currentDay(data.days, today),
  playerCount: league.players.length,
};
const now = Date.now();
const daysToChristmas = Math.max(0, Math.ceil((Date.UTC(data.year, 11, 25) - now) / 86_400_000));
const worldOf = (day: number) => data.days.find((d) => d.day === day)?.world;
const PITCH = "10 journées d'entraînement au code sans IA. Chaque exercice validé par le formateur fait capturer et évoluer une créature.";

/** Écrit une page : « day/10/ » → dist/day/10/index.html (le chemin sert aussi aux balises de partage). */
function html(path: string, options: Omit<PageOptions, 'path' | 'daysToChristmas'>) {
  write(path.endsWith('.html') ? path : `${path}index.html`, page({ ...options, path, daysToChristmas }));
}

rmSync(OUT, { recursive: true, force: true });
cpSync('assets', join(OUT, 'assets'), { recursive: true });
writeFileSync(join(OUT, '.nojekyll'), '');

html('', { title: 'Ligue', description: `La ligue des elfes : ${PITCH}`, nav: 'ligue', world: worldOf(ctx.focusDay), body: leaguePage(ctx) });
html('404.html', { title: 'Perdu', description: 'Page introuvable', nav: 'none', world: 'upside', body: notFoundPage() });
// Le guide est affiché sans son titre H1 (la page a le sien).
const guide = readFileSync('ancrage.md', 'utf8').replace(/^# .*\n/, '');
html('ancrage/', { title: 'Ancrage', description: "Préparer une mini-session de 40 min en 4C pour ancrer le chapitre de la veille : template, exemple et grille de retour.", nav: 'ancrage', body: ancragePage(guide) });
html('tirage/', { title: 'Tirage', description: "Tirage au sort de l'animateur·rice de la mini-session d'ancrage du matin.", nav: 'ancrage', scripts: ['tirage.js'], body: tiragePage(ctx, data.players.filter((p) => p.active)) });
html('day/', { title: 'Arènes', description: `Les 10 arènes de Codémon. ${PITCH}`, nav: 'arene', body: arenasIndexPage(ctx) });

for (const day of data.days) {
  const deck = data.decks.find((d) => d.day === day.day);
  html(`day/${pad(day.day)}/`, { title: `Arène ${day.day}`, description: `${day.day} décembre · ${day.title}. Capture ${day.creature.names[0]} et fais-le évoluer, sans IA.`, nav: 'arene', world: day.world, body: arenaPage(ctx, day, deck) });
  if (deck)
    html(`day/${pad(day.day)}/flashcards/`, { title: `Flashcards · jour ${day.day}`, description: `${deck.cards.length} flashcards pour réviser : ${deck.title}.`, nav: 'arene', world: day.world, scripts: ['flashcards.js'], body: flashcardsPage(ctx, day, deck) });
}

const progressByPlayer: Record<string, ReturnType<typeof progressOf>> = {};
for (const standing of league.players) {
  const login = standing.login.toLowerCase();
  const progress = progressOf(login, captures, requests, data.exercises, data.days, today);
  progressByPlayer[login] = progress;
  const mine = requests.filter((r) => r.login === login && !captures.some((c) => c.login === login && c.exerciseId === r.exerciseId));
  html(`player/${login}/`, { title: `Codédex de ${standing.login}`, description: `Collection et progression de ${standing.login} dans la ligue des elfes.`, nav: 'codedex', player: login, body: codedexPage(ctx, standing, progress, mine) });
}

// Données publiques uniquement : logins, équipes, compteurs, liens d'issues (jamais leur contenu).
write('data.json', JSON.stringify({
  promo: data.promo,
  builtAt: new Date(now).toISOString(),
  today,
  league,
  progress: Object.fromEntries(Object.entries(progressByPlayer).map(([login, p]) => [login, {
    nextGoal: p.nextGoal && { day: p.nextGoal.day, text: p.nextGoal.text, exercise: p.nextGoal.exercise?.id },
    days: p.days.map((d) => ({ day: d.day, stage: d.stage, exercises: d.exercises.map((e) => ({ id: e.id, status: e.status })) })),
  }])),
}));

console.log(`✅ Site généré dans ${OUT}/ : ${league.players.length} joueurs, ${captures.length} captures, ${requests.length} demandes ouvertes, jour ${today}.`);
