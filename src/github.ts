import { readFileSync } from 'node:fs';
import { Octokit } from '@octokit/rest';
import { REPO } from './config.ts';
import { FIELD_EXERCISE } from './parse/issue.ts';
import type { Issue } from './types.ts';

/**
 * Toutes les issues de demande de capture (ouvertes et fermées) du repo central.
 * FAKE_ISSUES=chemin.json permet un build hors ligne (tests, maquette).
 */
export async function fetchCaptureIssues(): Promise<Issue[]> {
  if (process.env.FAKE_ISSUES) return JSON.parse(readFileSync(process.env.FAKE_ISSUES, 'utf8'));
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    console.warn('⚠️  Ni GITHUB_TOKEN ni FAKE_ISSUES : build sans aucune capture.');
    return [];
  }
  const [owner, repo] = REPO.split('/') as [string, string];
  const octokit = new Octokit({ auth: token });
  const raw = await octokit.paginate(octokit.rest.issues.listForRepo, { owner, repo, state: 'all', per_page: 100 });
  return raw
    .filter((i) => !i.pull_request && (i.body ?? '').includes(`### ${FIELD_EXERCISE}`))
    .map((i) => ({
      number: i.number,
      url: i.html_url,
      author: i.user?.login ?? '',
      state: i.state === 'closed' ? 'closed' : 'open',
      labels: i.labels.map((l) => (typeof l === 'string' ? l : (l.name ?? ''))),
      body: i.body ?? '',
      createdAt: i.created_at,
      closedAt: i.closed_at ?? undefined,
    }));
}
