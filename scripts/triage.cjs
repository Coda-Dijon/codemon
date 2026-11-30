// Automatisations des issues de capture, exécutées par actions/github-script (voir .github/workflows/site.yml).
// Le formateur reste la seule source de vérité : ce script ne valide jamais rien tout seul.
const fs = require('node:fs');

const LABELS = {
  pending: '⏳ en attente',
  capture: '✅ capture',
  toReview: '🔁 à revoir',
  refused: '🚫 non inscrit',
};
const REFEREE_ROLES = ['admin', 'maintain', 'write', 'triage'];

module.exports = async ({ github, context, core }) => {
  const { owner, repo } = context.repo;
  const issue = context.payload.issue;
  if (!issue || issue.pull_request) return;
  if (!(issue.body || '').includes('### Exercice')) return core.info('Pas une demande de capture.');

  const number = issue.number;
  const author = issue.user.login;
  const sender = context.payload.sender.login;
  const comment = (body) => github.rest.issues.createComment({ owner, repo, issue_number: number, body });
  const addLabel = (name) => github.rest.issues.addLabels({ owner, repo, issue_number: number, labels: [name] });
  const removeLabel = (name) =>
    github.rest.issues.removeLabel({ owner, repo, issue_number: number, name }).catch((e) => {
      if (e.status !== 404) throw e;
    });
  const close = (reason) => github.rest.issues.update({ owner, repo, issue_number: number, state: 'closed', state_reason: reason });
  const isReferee = async (login) => {
    try {
      const { data } = await github.rest.repos.getCollaboratorPermissionLevel({ owner, repo, username: login });
      return REFEREE_ROLES.includes(data.role_name);
    } catch {
      return false;
    }
  };
  const labels = () => issue.labels.map((l) => l.name);

  // US-53 : refuser les joueurs non inscrits ou désactivés.
  if (context.eventName === 'issues' && context.payload.action === 'opened') {
    const players = JSON.parse(fs.readFileSync('data/players.json', 'utf8'));
    const player = players.find((p) => p.login.toLowerCase() === author.toLowerCase());
    if (!player || !player.active) {
      await addLabel(LABELS.refused);
      await removeLabel(LABELS.pending);
      await comment(`🚫 @${author}, tu n'es pas (ou plus) inscrit·e dans la ligue. Contacte le formateur pour qu'il t'ajoute.`);
      await close('not_planned');
    }
    return;
  }

  if (context.eventName === 'issues' && context.payload.action === 'labeled') {
    const label = context.payload.label.name;
    if (label !== LABELS.capture && label !== LABELS.toReview) return;
    if (labels().includes(LABELS.refused)) return;

    // US-05 : seul un arbitre (droit triage ou plus) peut valider ou renvoyer.
    if (!(await isReferee(sender))) {
      await removeLabel(label);
      await comment(`⛔ Seul un arbitre peut poser le label « ${label} ».`);
      return;
    }
    // US-02 : valider.
    if (label === LABELS.capture) {
      await removeLabel(LABELS.pending);
      await removeLabel(LABELS.toReview);
      await comment(`🎉 Capture validée par @${sender} ! Le site sera à jour dans quelques minutes.`);
      if (issue.state === 'open') await close('completed');
      return;
    }
    // US-03 : demander une correction.
    await removeLabel(LABELS.pending);
    await comment(`🔁 @${author}, le formateur te demande une correction (voir son message ci-dessus). Corrige, puis commente simplement « corrigé ».`);
    return;
  }

  // US-03 : le joueur signale sa correction.
  if (context.eventName === 'issue_comment' && context.payload.action === 'created') {
    const isAuthor = context.payload.comment.user.login === author;
    const saysFixed = /(^|[^a-z])corrig/i.test(context.payload.comment.body || '');
    if (issue.state === 'open' && isAuthor && saysFixed && labels().includes(LABELS.toReview)) {
      await removeLabel(LABELS.toReview);
      await addLabel(LABELS.pending);
    }
  }
};
