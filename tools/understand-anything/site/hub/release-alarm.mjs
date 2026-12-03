/**
 * Release-not-live alarm for understand.oriso.org.
 *
 * Reads the public refresh receipt (written by the record-attempt job of ua-public-site.yml)
 * and the latest published platform release, and decides whether the site is live on that release.
 * The workflow ua-release-alarm.yml turns the decision into ONE GitHub issue:
 * create it when the release is not live, comment when the failure changes, comment "recovered" when it is live again.
 * Pure decisions live here so they are unit tested; the workflow only runs gh.
 */
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

export const ISSUE_TITLE = 'understand.oriso.org release not live';
const MARKER = /<!-- ua-release-alarm:(\{.*?\}) -->/;

function parseVersion(value) {
  const m = typeof value === 'string' && /^v?(\d+)\.(\d+)\.(\d+)/.exec(value);
  return m ? m.slice(1, 4).map(Number) : null;
}

/** Negative when a is older than b; null when either side is not a version. */
export function compareVersions(a, b) {
  const x = parseVersion(a), y = parseVersion(b);
  if (!x || !y) return null;
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}

/**
 * @param receipt  parsed refresh-attempt.json, or null when it could not be read
 * @param latestRelease  tag of the latest platform release (ORISO-Helm), or null
 * @param run  optional {conclusion, event, url} of the triggering ua-public-site run
 */
export function assess({receipt, latestRelease, run}) {
  const installed = receipt?.installed?.releaseVersion ?? null;
  const base = {installed, latestRelease: latestRelease ?? null, attempt: receipt?.releaseVersion ?? null, attemptedAt: receipt?.attemptedAt ?? null};
  if (!receipt) return {...base, live: false, errorCode: 'RECEIPT_UNREADABLE'};
  if (receipt.state !== 'succeeded') return {...base, live: false, errorCode: receipt.errorCode || 'ATTEMPT_FAILED'};
  if (run && run.conclusion && run.conclusion !== 'success' && ['repository_dispatch', 'workflow_dispatch'].includes(run.event)) {
    return {...base, live: false, errorCode: 'RELEASE_RUN_FAILED'};
  }
  if (!parseVersion(latestRelease)) return {...base, live: false, errorCode: 'LATEST_RELEASE_UNREADABLE'};
  const comparison = compareVersions(installed, latestRelease);
  if (comparison === null) return {...base, live: false, errorCode: 'INSTALLED_VERSION_UNKNOWN'};
  if (comparison < 0) return {...base, live: false, errorCode: 'RELEASE_BEHIND'};
  return {...base, live: true, errorCode: 'NONE'};
}

/** Last state the alarm wrote into the issue (body or latest comment), or null. */
export function lastState(texts) {
  for (const text of [...texts].reverse()) {
    const m = MARKER.exec(text || '');
    if (m) { try { return JSON.parse(m[1]); } catch { /* ignore */ } }
  }
  return null;
}

function stateLine(a, runUrl) {
  const marker = `<!-- ua-release-alarm:${JSON.stringify({live: a.live, errorCode: a.errorCode, installed: a.installed, latestRelease: a.latestRelease})} -->`;
  const rows = [
    `| Error code | \`${a.errorCode}\` |`,
    `| Live release on the site | ${a.installed ?? 'unknown'} |`,
    `| Latest platform release | ${a.latestRelease ?? 'unknown'} |`,
    `| Last attempt | ${a.attempt ?? 'unknown'} at ${a.attemptedAt ?? 'unknown'} |`,
    `| Check run | ${runUrl} |`,
  ];
  return ['| | |', '|---|---|', ...rows, '', marker].join('\n');
}

/**
 * @param issue  {number, body, comments: [string]} of the open alarm issue, or null
 * @returns {action: 'none'|'create'|'comment', body?}
 */
export function plan({assessment: a, issue, runUrl}) {
  const prev = issue ? lastState([issue.body, ...(issue.comments || [])]) : null;
  const table = stateLine(a, runUrl);
  if (a.live) {
    if (!issue || !prev || prev.live) return {action: 'none'};
    return {action: 'comment', body: `Recovered: understand.oriso.org is live on ${a.installed}.\n\n${table}`};
  }
  if (!issue) {
    return {action: 'create', body: [
      'The release check found that understand.oriso.org is **not live** on the latest platform release.',
      '',
      table,
      '',
      'Where to look: the latest run of `ua-public-site.yml` (jobs `consume` and `record-attempt`) and the public receipt https://understand.oriso.org/refresh-attempt.json. '
        + 'Error codes `INSTALLATION_FAILED` and `READBACK_FAILED` usually point at the server (nginx / viewer containers), `GENERATION_FAILED` at the graph build, `RELEASE_BEHIND` at a release that never reached the site. `LATEST_RELEASE_UNREADABLE` means the check could not read a version from ORISO-Helm Releases.',
      '',
      'This issue was opened by the `ua-release-alarm.yml` workflow. It comments here when the failure changes and when the site recovers; it never closes the issue.',
    ].join('\n')};
  }
  if (prev && !prev.live && prev.errorCode === a.errorCode && prev.installed === a.installed && prev.latestRelease === a.latestRelease) return {action: 'none'};
  return {action: 'comment', body: `Still not live${prev?.live === false ? '' : ' (failing again)'}: \`${a.errorCode}\`.\n\n${table}`};
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // Inputs as files written by the workflow; output: the plan as JSON on stdout.
  const arg = key => { const i = process.argv.indexOf(key); return i >= 0 ? process.argv[i + 1] : null; };
  const readJson = file => { try { return file ? JSON.parse(fs.readFileSync(file, 'utf8')) : null; } catch { return null; } };
  const receipt = readJson(arg('--receipt'));
  const issue = readJson(arg('--issue'));
  const run = readJson(arg('--run'));
  const assessment = assess({receipt, latestRelease: arg('--latest') || null, run});
  const result = plan({assessment, issue: issue && issue.number ? issue : null, runUrl: arg('--run-url') || 'unknown'});
  process.stdout.write(JSON.stringify({...result, live: assessment.live, errorCode: assessment.errorCode}) + '\n');
}
