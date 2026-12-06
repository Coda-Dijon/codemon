import { BASE, LEVEL_EMOJI, LEVEL_NAME, NEW_REQUEST_URL, requestUrl } from '../config.ts';
import type { DayProgress, ExerciseProgress, League, NextGoal, PlayerStanding } from '../league.ts';
import { pad } from '../parse/contenu.ts';
import type { CaptureRequest, Day, Deck, Exercise, ExerciseStatus, Level, Player } from '../types.ts';
import { esc, md, mdInline, mdWithToc } from './md.ts';
import { sprite } from './sprite.ts';

export interface SiteContext {
  days: Day[];
  exercises: Exercise[];
  league: League;
  today: number;
  focusDay: number;
  playerCount: number;
}

const dayUrl = (day: number) => `${BASE}day/${pad(day)}/`;
const playerUrl = (login: string) => `${BASE}player/${encodeURIComponent(login.toLowerCase())}/`;
const avatar = (login: string, size: number) =>
  `<img class="avatar" src="https://github.com/${encodeURIComponent(login)}.png?size=${size * 2}" width="${size}" height="${size}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`;
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;
const pct = (a: number, b: number) => (b === 0 ? 0 : Math.round((a / b) * 100));
const typeChip = (d: Day) => `<span class="type-chip" style="--type:${d.creature.color}">${d.icon} ${esc(d.creature.type)}</span>`;

const STATUS: Record<ExerciseStatus, { icon: string; label: string }> = {
  validated: { icon: '✅', label: 'Validé' },
  pending: { icon: '⏳', label: 'En attente' },
  'to-review': { icon: '🔁', label: 'À revoir' },
  todo: { icon: '⬜', label: 'À faire' },
};

function badgeRow(p: PlayerStanding, days: Day[]): string {
  const icons = days
    .map((d) => {
      const on = (p.stages[d.day] ?? 0) >= 2;
      return `<svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><path d="M6 1 11 4v6l-5 3-5-3V4z" fill="${on ? d.creature.color : 'transparent'}" stroke="${on ? d.creature.color : '#555'}" stroke-width="1.2"/></svg>`;
    })
    .join('');
  return `<div class="badges" role="img" aria-label="${plural(p.badges, "badge")} d'arène sur ${days.length}">${icons}</div>`;
}

function shinyCount(n: number): string {
  return `<span class="shiny-count${n > 0 ? ' on' : ''}"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z"/></svg>${n}<span class="sr"> shiny</span></span>`;
}

function arenaCard(ctx: SiteContext): string {
  const day = ctx.days.find((d) => d.day === ctx.focusDay)!;
  const captured = ctx.league.capturedBy[day.day] ?? 0;
  const isToday = day.day === ctx.today;
  return `<section aria-labelledby="arena-title" class="panel arena-card">
  <div class="row" style="justify-content:space-between"><span class="eyebrow">${isToday ? 'Arène du jour' : 'Prochaine arène'}</span>${typeChip(day)}</div>
  <div class="row" style="gap:16px">
    <div class="sprite-box" style="width:96px;height:96px">${sprite(day.creature, 1, 'silhouette', 80)}</div>
    <div class="stack" style="gap:6px;min-width:0">
      <h2 id="arena-title" class="glow" style="font-size:26px;text-transform:none">Arène ${day.day} · ${esc(day.title)}</h2>
      <p style="margin:0;font-size:14px" class="muted">Une créature sauvage rôde… ${isToday ? "C'est aujourd'hui !" : `Ouverture le ${day.day} décembre.`}</p>
    </div>
  </div>
  <div class="stack" style="gap:6px">
    <div class="row" style="justify-content:space-between;font-size:13px"><b>${captured}/${ctx.playerCount} elfes l'ont capturée</b><span class="muted" style="font-family:var(--mono)">${pct(captured, ctx.playerCount)} %</span></div>
    <div class="bar" role="progressbar" aria-label="Elfes ayant capturé la créature" aria-valuenow="${pct(captured, ctx.playerCount)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct(captured, ctx.playerCount)}%"></i></div>
  </div>
  <a class="btn" href="${dayUrl(day.day)}">Entrer dans l'arène →</a>
</section>`;
}

export function leaguePage(ctx: SiteContext): string {
  const { players, teams } = ctx.league;
  const podiumOrder = [1, 0, 2];
  const heights = [96, 72, 56];
  const podium = podiumOrder
    .map((i) => players[i])
    .filter((p): p is PlayerStanding => Boolean(p))
    .map(
      (p) => `<li><a href="${playerUrl(p.login)}">
  ${avatar(p.login, p.rank === 1 ? 64 : 52)}
  <span class="login">${esc(p.login)}</span>
  <span class="xp" style="color:var(--accent)">${p.xp} <small>XP</small></span>
  <span style="font-size:12px" class="muted">${plural(p.creatures, 'créature')}</span>
  <span class="step r${p.rank}" style="height:${heights[p.rank - 1]}px"><span class="sr">Rang </span>${p.rank}</span></a></li>`,
    )
    .join('');

  const solo = players.length
    ? players
        .map(
          (p) => `<li><a href="${playerUrl(p.login)}">
  <span class="rk r${p.rank}">${p.rank}</span>${avatar(p.login, 40)}
  <span class="stack" style="gap:5px;min-width:0"><span class="row" style="gap:8px;align-items:baseline"><span class="login">${esc(p.login)}</span><span class="team">${esc(p.team)}</span></span>${badgeRow(p, ctx.days)}</span>
  <span class="stack" style="gap:4px;align-items:flex-end"><span class="xp">${p.xp}<small> XP</small></span>${shinyCount(p.shinyDays.length)}</span>
</a></li>`,
        )
        .join('')
    : `<li class="empty">Aucun elfe inscrit pour l'instant.</li>`;

  const maxTeam = Math.max(1, ...teams.map((t) => t.xp));
  const byTeam = teams
    .map(
      (t) => `<li><div class="line">
  <span class="rk r${t.rank}">${t.rank}</span><span class="team-tile" aria-hidden="true">${esc(t.name.replace(/^(Les|La|Le) /, '').slice(0, 1))}</span>
  <span class="stack" style="gap:6px;min-width:0"><span style="font-weight:700">${esc(t.name)} <span class="muted" style="font-weight:400;font-size:12px">· ${plural(t.members, 'elfe')}</span></span><span class="bar" style="height:6px" aria-hidden="true"><i style="width:${pct(t.xp, maxTeam)}%"></i></span></span>
  <span class="xp">${t.xp}<small> XP moy.</small></span>
</div></li>`,
    )
    .join('');

  return `${arenaCard(ctx)}
${players.length >= 3 ? `<section aria-labelledby="podium-title" class="stack" style="gap:14px"><h2 id="podium-title">Podium</h2><ol class="podium">${podium}</ol></section>` : ''}
<section aria-labelledby="rank-title" class="panel" style="overflow:hidden">
  <div class="rank-head">
    <h2 id="rank-title">Classement</h2>
    <div class="seg" role="group" aria-label="Type de classement">
      <button type="button" data-view="rank-solo" aria-pressed="true">Individuel</button>
      <button type="button" data-view="rank-team" aria-pressed="false">Par équipe</button>
    </div>
  </div>
  <ol class="ranking" id="rank-solo">${solo}</ol>
  <ol class="ranking" id="rank-team" hidden>${byTeam}</ol>
</section>
<section class="panel pad stack">
  <h2 style="font-size:22px">Comment capturer ?</h2>
  <ol style="margin:0;padding-left:20px" class="stack">
    <li>Choisis un exercice dans l'<a href="${dayUrl(ctx.focusDay)}">arène</a> et résous-le <b>sans IA</b>.</li>
    <li>Ouvre une <a href="${NEW_REQUEST_URL}" target="_blank" rel="noopener">demande de capture</a> avec le lien vers ton code : elle passe en ⏳ en attente.</li>
    <li>Le formateur valide (✅) ou te demande une correction (🔁). Corrige, puis commente « corrigé » dans l'issue.</li>
  </ol>
</section>`;
}

function statusBadge(e: ExerciseProgress): string {
  const s = STATUS[e.status];
  const text = `${s.icon} ${s.label}${e.shiny ? ' ✨' : ''}`;
  if (e.status === 'todo') return `<a class="btn btn-sm btn-2" href="${requestUrl(e)}" target="_blank" rel="noopener">Demander une capture<span class="sr"> pour ${esc(e.title)}</span></a>`;
  if (e.issueUrl)
    return `<a class="status st-${e.status}" href="${esc(e.issueUrl)}" target="_blank" rel="noopener">${text}${e.status === 'to-review' ? ' · voir le retour' : ''}</a>`;
  return `<span class="status st-${e.status}">${text}</span>`;
}

function exerciseItem(e: Exercise, status?: string): string {
  const title = e.url ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.title)}</a>` : esc(e.title);
  return `<li><div class="stack" style="gap:2px;min-width:0"><span class="ex-title">${LEVEL_EMOJI[e.level]} ${title}</span><span class="ex-meta">${e.sourceIcon} ${esc(e.source)}${e.why ? ` · ${mdInline(e.why)}` : ''}</span></div>${status ?? ''}</li>`;
}

export function codedexPage(
  ctx: SiteContext,
  standing: PlayerStanding,
  progress: { days: DayProgress[]; nextGoal?: NextGoal },
  requests: CaptureRequest[],
): string {
  const level = standing.level;
  const toNext = level.next ? level.next.min - standing.xp : 0;
  const span = level.next ? level.next.min - level.min : 1;
  const levelPct = level.next ? pct(standing.xp - level.min, span) : 100;
  const toReview = requests.filter((r) => r.status === 'to-review');
  const pending = requests.filter((r) => r.status === 'pending');
  const exTitle = (id: string) => ctx.exercises.find((e) => e.id === id)?.title ?? id;

  const requestsBox = requests.length
    ? `<section class="panel pad stack alert" aria-labelledby="req-title">
  <h2 id="req-title" style="font-size:22px">Mes demandes</h2>
  ${toReview.length ? `<p style="margin:0"><b>🔁 ${plural(toReview.length, 'demande')} à revoir</b> : lis le retour, corrige, puis commente « corrigé ».</p><ul>${toReview.map((r) => `<li><a href="${esc(r.issueUrl)}" target="_blank" rel="noopener">${esc(exTitle(r.exerciseId))}</a></li>`).join('')}</ul>` : ''}
  ${pending.length ? `<p style="margin:0"><b>⏳ ${pending.length} en attente de validation</b></p><ul>${pending.map((r) => `<li><a href="${esc(r.issueUrl)}" target="_blank" rel="noopener">${esc(exTitle(r.exerciseId))}</a></li>`).join('')}</ul>` : ''}
</section>`
    : '';

  const goal = progress.nextGoal
    ? `<section class="panel pad stack goal" aria-labelledby="goal-title">
  <span class="eyebrow" id="goal-title">Prochain objectif</span>
  <div class="row">${sprite(ctx.days.find((d) => d.day === progress.nextGoal!.day)!.creature, 1, 'silhouette', 48)}<p style="margin:0;font-weight:700">${esc(progress.nextGoal.text)}</p></div>
  ${progress.nextGoal.exercise ? `<a class="btn" href="${progress.nextGoal.exercise.url ? esc(progress.nextGoal.exercise.url) : dayUrl(progress.nextGoal.day)}"${progress.nextGoal.exercise.url ? ' target="_blank" rel="noopener"' : ''}>J'y vais : ${esc(progress.nextGoal.exercise.title)}</a>` : ''}
</section>`
    : '';

  const cards = ctx.days
    .map((d) => {
      const stage = standing.stages[d.day] ?? 0;
      const shiny = standing.shinyDays.includes(d.day);
      const pips = [1, 2, 3].map((n) => `<i class="${n <= stage ? 'on' : ''}"></i>`).join('');
      if (stage === 0)
        return `<a class="panel creature" href="${dayUrl(d.day)}">${sprite(d.creature, 1, 'silhouette', 72)}<span class="name">???</span><span class="muted" style="font-size:12px">Arène ${d.day}</span></a>`;
      return `<a class="panel creature${shiny ? ' shiny' : ''}" href="${dayUrl(d.day)}">${sprite(d.creature, stage as 1 | 2 | 3, shiny ? 'shiny' : 'normal', 72)}<span class="name">${esc(d.creature.names[stage - 1]!)}${shiny ? ' ✨' : ''}</span>${typeChip(d)}<span class="pips" role="img" aria-label="Forme ${stage} sur 3">${pips}</span></a>`;
    })
    .join('');

  const dayBlocks = progress.days
    .map((p) => {
      const d = ctx.days.find((x) => x.day === p.day)!;
      const stage = p.stage;
      const future = p.day > ctx.today;
      const items = p.exercises.map((e) => exerciseItem(e, statusBadge(e))).join('');
      return `<details class="panel day${future ? ' future' : ''}"${p.day === ctx.focusDay ? ' open' : ''}>
  <summary>${sprite(d.creature, stage === 0 ? 1 : (stage as 1 | 2 | 3), stage === 0 ? 'silhouette' : 'normal', 48)}
    <span class="stack" style="gap:4px;min-width:0"><b>Jour ${p.day} · ${esc(d.title)}</b><span class="bar" style="height:6px" aria-hidden="true"><i style="width:${pct(p.validated, p.total)}%"></i></span></span>
    <span style="font-family:var(--mono);font-size:13px">${p.validated}/${p.total}<span class="sr"> exercices validés</span></span></summary>
  <ul class="ex-list">${items}</ul>
  <div class="pad" style="padding-top:0"><a class="btn btn-2 btn-sm" href="${dayUrl(p.day)}flashcards/">🃏 Réviser les flashcards du jour</a></div>
</details>`;
    })
    .join('');

  return `<section class="panel pad profile" aria-label="Profil">
  ${avatar(standing.login, 72)}
  <div class="stack" style="gap:6px;min-width:0">
    <h1 class="login" style="font-size:18px">${esc(standing.login)}</h1>
    <span class="muted" style="font-size:13px">${esc(standing.team)} · rang ${standing.rank}/${ctx.playerCount}</span>
    <span class="level-name">${esc(level.name)}</span>
  </div>
  <div class="stack" style="gap:6px;grid-column:1/-1">
    <div class="row" style="justify-content:space-between;font-size:13px"><span class="xp" style="font-size:24px">${standing.xp}<small> XP</small></span><span class="muted">${level.next ? `Encore ${toNext} XP pour « ${esc(level.next.name)} »` : 'Niveau maximum !'}</span></div>
    <div class="bar" role="progressbar" aria-label="Progression vers le niveau suivant" aria-valuenow="${levelPct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${levelPct}%"></i></div>
  </div>
</section>
${requestsBox}
${goal}
<section aria-labelledby="col-title" class="stack">
  <h2 id="col-title">Collection <span class="muted" style="font-size:16px">${standing.creatures}/10 · ${plural(standing.badges, 'badge')}</span></h2>
  <div class="grid-creatures">${cards}</div>
</section>
<section aria-labelledby="prog-title" class="stack">
  <h2 id="prog-title">Progression</h2>
  ${dayBlocks}
</section>`;
}

function dayStrip(ctx: SiteContext, current?: number): string {
  return `<nav class="day-strip" aria-label="Arènes">${ctx.days
    .map((d, i) => {
      const gap = i > 0 && d.day - ctx.days[i - 1]!.day > 1 ? '<span class="gap"></span>' : '';
      return `${gap}<a href="${dayUrl(d.day)}"${d.day === current ? ' aria-current="page"' : ''}><span class="sr">Arène </span>${d.day}</a>`;
    })
    .join('')}</nav>`;
}

export function arenasIndexPage(ctx: SiteContext): string {
  const list = ctx.days
    .map(
      (d) => `<a class="panel creature" href="${dayUrl(d.day)}">${sprite(d.creature, 1, 'silhouette', 64)}<span class="name">Arène ${d.day}</span><span style="font-size:13px">${esc(d.title)}</span>${typeChip(d)}</a>`,
    )
    .join('');
  return `<h1 class="glow" style="font-size:40px">Les arènes</h1>
<p class="muted" style="margin:0">Semaine 1 à Hawkins (7 → 11), semaine 2 dans l'Upside Down (14 → 18). Une créature par arène, trois formes à débloquer.</p>
<div class="grid-creatures">${list}</div>`;
}

export function arenaPage(ctx: SiteContext, day: Day, deck?: Deck): string {
  const exercises = ctx.exercises.filter((e) => e.day === day.day);
  const captured = ctx.league.capturedBy[day.day] ?? 0;
  const levels: Level[] = ['green', 'yellow', 'red'];
  const groups = levels
    .map((level) => {
      const list = exercises.filter((e) => e.level === level);
      if (!list.length) return '';
      return `<section class="panel level-group" style="overflow:hidden"><h3 class="pad" style="padding-bottom:8px">${LEVEL_EMOJI[level]} ${LEVEL_NAME[level]} <span class="muted" style="font-size:14px;font-family:Montserrat">· ${level === 'green' ? 'un → forme 1' : level === 'yellow' ? 'forme 2' : 'un, avec un 🟢 et le 🟡 → forme 3'}</span></h3>
<ul class="ex-list">${list.map((e) => exerciseItem(e, `<a class="btn btn-sm btn-2" href="${requestUrl(e)}" target="_blank" rel="noopener">Capturer<span class="sr"> ${esc(e.title)}</span></a>`)).join('')}</ul></section>`;
    })
    .join('');
  const chain = day.creature.names
    .map((n, i) => `<div class="stack" style="align-items:center;gap:4px;text-align:center">${sprite(day.creature, (i + 1) as 1 | 2 | 3, 'normal', 56)}<span style="font-family:var(--anton);font-size:15px">${esc(n)}</span></div>`)
    .join('<span aria-hidden="true" class="muted">→</span>');

  return `${dayStrip(ctx, day.day)}
<section class="stack" style="gap:16px">
  <div class="row" style="justify-content:space-between;flex-wrap:wrap"><span class="eyebrow">Arène ${day.day} · ${day.day} décembre</span>${typeChip(day)}</div>
  <h1 class="glow" style="font-size:clamp(32px,9vw,48px)">${esc(day.title)}</h1>
  <p style="margin:0;font-size:16px"><b>Objectif :</b> ${mdInline(day.objective)}</p>
  ${day.constraint ? `<p class="panel pad constraint" style="margin:0"><b>⚠️ Contrainte du jour :</b> ${mdInline(day.constraint)}</p>` : ''}
  <p class="panel pad" style="margin:0;font-size:14px">🚫🤖 Pas d'IA (ni chat, ni autocomplétion IA). Documentation officielle, tests et binôme/mob autorisés.</p>
</section>
<section class="panel pad stack" aria-label="Chaîne d'évolution">
  <div class="row" style="justify-content:space-around;flex-wrap:wrap">${chain}</div>
  <div class="row" style="justify-content:space-between;font-size:13px"><b>${captured}/${ctx.playerCount} elfes ont capturé ${esc(day.creature.names[0])}</b><span class="muted">${pct(captured, ctx.playerCount)} %</span></div>
  <div class="bar" aria-hidden="true"><i style="width:${pct(captured, ctx.playerCount)}%"></i></div>
  ${deck ? `<a class="btn btn-2" href="${dayUrl(day.day)}flashcards/">🃏 Réviser les ${deck.cards.length} flashcards</a>` : ''}
</section>
${groups}
${day.notesMd ? `<section class="panel pad notes">${md(day.notesMd)}</section>` : ''}`;
}

export function flashcardsPage(ctx: SiteContext, day: Day, deck: Deck): string {
  const cards = deck.cards
    .map(
      (c) => `<article class="fc" data-id="${c.id}">
  <div class="fc-inner" role="button" tabindex="0" aria-expanded="false" aria-label="Carte : touchez pour retourner">
    <div class="fc-face fc-front"><span class="eyebrow">${day.icon} Question</span><p class="q" style="margin:0">${mdInline(c.question)}</p><span class="muted" style="font-size:12px">Touchez pour retourner</span></div>
    <div class="fc-face fc-back" aria-hidden="true"><span class="eyebrow">Réponse</span>${md(c.answerMd)}${c.tip ? `<div class="tip">💡 <b>Astuce :</b> ${mdInline(c.tip)}</div>` : ''}</div>
  </div>
</article>`,
    )
    .join('\n');
  return `${dayStrip(ctx, day.day)}
<section class="fc-head">${sprite(day.creature, 1, 'normal', 56)}<div class="stack" style="gap:4px;min-width:0"><span class="eyebrow">Arène ${day.day} · Flashcards</span><h1 style="font-size:28px">${esc(deck.title)}</h1></div><span data-counter style="margin-left:auto;font-family:var(--mono);font-weight:700" aria-live="polite">1 / ${deck.cards.length}</span></section>
<noscript><p class="panel pad">Active JavaScript pour retourner les cartes.</p></noscript>
<div class="stack" data-stage>
  <div class="fc-stage" data-deck="${day.day}">${cards}</div>
  <div class="fc-rate" data-rate hidden><button type="button" class="btn btn-2" data-value="review">🔁 À revoir</button><button type="button" class="btn" data-value="known">✅ Je savais</button></div>
  <div class="fc-nav"><button type="button" class="btn btn-2 btn-sm" data-prev>←<span class="sr"> Carte précédente</span></button><button type="button" class="btn btn-2 btn-sm" data-shuffle>🔀 Mélanger</button><button type="button" class="btn btn-2 btn-sm" data-next>Suivante →</button></div>
  <p class="kbd-hint">Clavier : <kbd>Espace</kbd> retourner · <kbd>←</kbd> <kbd>→</kbd> naviguer</p>
</div>
<section class="panel pad stack fc-end" data-end hidden>
  ${sprite(day.creature, 1, 'normal', 72).replace('<svg', '<svg style="margin:0 auto"')}
  <h2 tabindex="-1">Paquet terminé !</h2>
  <p style="margin:0;font-size:18px"><b data-known>0</b> sues · <b data-review>0</b> à revoir</p>
  <button type="button" class="btn" data-again>Revoir les cartes « à revoir »</button>
  <button type="button" class="btn btn-2" data-restart>Recommencer le paquet</button>
  <a class="btn btn-2" href="${dayUrl(day.day)}">Retour à l'arène</a>
  <p class="muted" style="margin:0;font-size:12px">Tes réponses restent dans ce navigateur. Les flashcards ne rapportent pas d'XP.</p>
</section>`;
}

/** Page de tirage au sort de l'animateur·rice de la mini-session d'ancrage (logique dans assets/js/tirage.js). */
export function tiragePage(ctx: SiteContext, players: Player[]): string {
  const data = {
    players: players.map((p) => p.login),
    days: ctx.days.map((d) => ({ day: d.day, title: d.title, icon: d.icon })),
  };
  const chapters = ctx.days
    .map((d) => `<button type="button" class="chapter" data-day="${d.day}" aria-pressed="false"><span class="num">${d.day}</span><span class="t">${d.icon} ${esc(d.title)}</span></button>`)
    .join('');
  const presence = players
    .map(
      (p) => `<li><label>${avatar(p.login, 32)}<input type="checkbox" data-present="${esc(p.login)}" checked><span class="login">${esc(p.login)}</span><span class="muted" data-count="${esc(p.login)}"></span></label></li>`,
    )
    .join('');
  return `<section class="stack" style="gap:6px">
  <span class="eyebrow">Ancrage · 40 min · 4C</span>
  <h1 class="glow" style="font-size:40px">Qui anime demain matin ?</h1>
  <p class="muted" style="margin:0">À la fin de chaque chapitre, on tire au sort la personne qui prépare et anime, le lendemain matin, 40 minutes d'ancrage sur ce chapitre. Tout le monde passe une fois avant que quiconque passe une deuxième fois.</p>
  <div class="row" style="flex-wrap:wrap;margin-top:6px"><a class="btn btn-2 btn-sm" href="${BASE}ancrage/">Préparer sa session : le guide</a><a class="btn btn-2 btn-sm" href="${BASE}ancrage/#après-la-session--mini-rétro">La mini rétro</a></div>
</section>
<script type="application/json" id="tirage-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<noscript><p class="panel pad">Active JavaScript pour lancer le tirage.</p></noscript>
<section class="panel pad stack" aria-labelledby="chap-title">
  <h2 id="chap-title" style="font-size:20px">1. Le chapitre à ancrer</h2>
  <div class="chapters" role="group" aria-label="Chapitre à ancrer">${chapters}</div>
</section>
<div class="two-cols">
  <section class="panel pad stack draw" aria-labelledby="draw-title">
    <h2 id="draw-title" style="font-size:20px">2. Le tirage</h2>
    <div class="draw-result" data-result aria-live="polite"><span class="muted">Choisis un chapitre puis lance le tirage.</span></div>
    <button type="button" class="btn" data-draw>🎲 Tirer au sort</button>
    <p class="muted" data-hint style="margin:0;font-size:13px"></p>
  </section>
  <section class="panel pad stack" aria-labelledby="presence-title">
    <h2 id="presence-title" style="font-size:20px">Présent·es</h2>
    <p class="muted" style="margin:0;font-size:13px">Décoche les absent·es : ils et elles ne sont pas tiré·es.</p>
    <ul class="presence">${presence}</ul>
  </section>
</div>
<section class="panel pad stack" aria-labelledby="hist-title">
  <div class="row" style="justify-content:space-between;flex-wrap:wrap"><h2 id="hist-title" style="font-size:20px">Historique</h2><button type="button" class="btn btn-2 btn-sm" data-reset>Réinitialiser</button></div>
  <ol class="history" data-history></ol>
  <p class="muted" style="margin:0;font-size:12px">L'historique reste dans ce navigateur : lance toujours le tirage depuis le même poste.</p>
</section>`;
}

/** Guide de préparation de la mini-session d'ancrage (ancrage.md), avec sommaire et ancres. */
export function ancragePage(guideMd: string): string {
  const { html, toc } = mdWithToc(guideMd);
  const items = toc
    .map((t) => `<li class="toc-${t.level}"><a href="#${esc(t.id)}">${esc(t.text)}</a></li>`)
    .join('');
  return `<section class="stack" style="gap:6px">
  <span class="eyebrow">Ancrage · 40 min · 4C</span>
  <h1 class="glow" style="font-size:40px">Préparer sa mini-session</h1>
  <p class="muted" style="margin:0">Une mini-session de 40 minutes pour ancrer le chapitre de la veille. Une personne tirée au sort la prépare et l'anime.</p>
  <div class="row" style="flex-wrap:wrap;margin-top:6px"><a class="btn btn-sm" href="${BASE}tirage/">Qui anime demain ?</a></div>
</section>
<div class="guide-layout">
  <nav class="panel pad toc" aria-labelledby="toc-title"><h2 id="toc-title" class="eyebrow" style="margin:0 0 8px">Sommaire</h2><ol>${items}</ol></nav>
  <article class="panel pad notes guide">${html}<p style="margin-top:20px"><a href="#top">↑ Revenir en haut</a></p></article>
</div>`;
}

export function notFoundPage(): string {
  return `<section class="panel pad stack" style="text-align:center"><h1 class="glow" style="font-size:48px">404</h1><p>Cette page s'est perdue dans l'Upside Down.</p><a class="btn" href="${BASE}">Retour à la Ligue</a></section>`;
}
