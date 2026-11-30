import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const triage = createRequire(import.meta.url)('../scripts/triage.cjs');
const BODY = '### Exercice\n\nd07-time-conversion · 🟢 Time Conversion\n\n### Lien vers ton code\n\nhttps://x';

function fakeGithub(role = 'write') {
  const calls: string[] = [];
  const github = {
    rest: {
      issues: {
        createComment: async ({ body }: { body: string }) => void calls.push(`comment:${[...body][0]}`),
        addLabels: async ({ labels }: { labels: string[] }) => void calls.push(`add:${labels[0]}`),
        removeLabel: async ({ name }: { name: string }) => void calls.push(`remove:${name}`),
        update: async ({ state_reason }: { state_reason: string }) => void calls.push(`close:${state_reason}`),
      },
      repos: { getCollaboratorPermissionLevel: async () => ({ data: { role_name: role } }) },
    },
  };
  return { github, calls };
}

const run = async (eventName: string, payload: object, role?: string) => {
  const { github, calls } = fakeGithub(role);
  const context = { eventName, payload, repo: { owner: 'Coda-Dijon', repo: 'codemon' } };
  await triage({ github, context, core: { info: () => {} } });
  return calls;
};

const issue = (author: string, labels: string[] = [], state = 'open') => ({
  number: 1, body: BODY, state, user: { login: author }, labels: labels.map((name) => ({ name })),
});

describe('triage.cjs', () => {
  it('US-53 : refuse et ferme la demande d’un login non inscrit', async () => {
    const calls = await run('issues', { action: 'opened', issue: issue('inconnu42'), sender: { login: 'inconnu42' } });
    expect(calls).toEqual(['add:🚫 non inscrit', 'remove:⏳ en attente', 'comment:🚫', 'close:not_planned']);
  });

  it('US-02 : un arbitre pose ✅ → commentaire, retrait de ⏳, fermeture', async () => {
    const calls = await run('issues', { action: 'labeled', label: { name: '✅ capture' }, issue: issue('lutin-a', ['⏳ en attente', '✅ capture']), sender: { login: 'prof' } });
    expect(calls).toEqual(['remove:⏳ en attente', 'remove:🔁 à revoir', 'comment:🎉', 'close:completed']);
  });

  it('US-05 : un non-arbitre ne peut pas valider', async () => {
    const calls = await run('issues', { action: 'labeled', label: { name: '✅ capture' }, issue: issue('lutin-a'), sender: { login: 'lutin-a' } }, 'read');
    expect(calls).toEqual(['remove:✅ capture', 'comment:⛔']);
  });

  it('US-03 : « corrigé » de l’auteur repasse la demande en attente', async () => {
    const calls = await run('issue_comment', {
      action: 'created', issue: issue('lutin-a', ['🔁 à revoir']), comment: { user: { login: 'lutin-a' }, body: 'Corrigé !' }, sender: { login: 'lutin-a' },
    });
    expect(calls).toEqual(['remove:🔁 à revoir', 'add:⏳ en attente']);
  });

  it('ignore les issues qui ne sont pas des demandes de capture', async () => {
    const calls = await run('issues', { action: 'opened', issue: { ...issue('x'), body: 'Bug sur le site' }, sender: { login: 'x' } });
    expect(calls).toEqual([]);
  });
});
