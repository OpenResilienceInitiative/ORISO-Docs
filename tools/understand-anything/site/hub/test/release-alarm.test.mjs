import test from 'node:test';
import assert from 'node:assert/strict';
import {assess, plan, compareVersions} from '../release-alarm.mjs';

const ok = {state: 'succeeded', errorCode: 'NONE', releaseVersion: 'v2.0.18', attemptedAt: '2026-12-01T12:39:29Z', installed: {releaseVersion: 'v2.0.18'}};
const failed = {state: 'failed', errorCode: 'READBACK_FAILED', releaseVersion: 'v2.0.18', attemptedAt: '2026-12-01T12:39:29Z', installed: {releaseVersion: 'v2.0.17'}};

test('versions compare numerically', () => {
  assert.ok(compareVersions('v2.0.9', 'v2.0.18') < 0);
  assert.equal(compareVersions('v2.0.18', '2.0.18'), 0);
  assert.equal(compareVersions(null, 'v2.0.18'), null);
});

test('assess: live, failed receipt, behind, unreadable, failed release run', () => {
  assert.equal(assess({receipt: ok, latestRelease: 'v2.0.18'}).live, true);
  assert.equal(assess({receipt: failed, latestRelease: 'v2.0.18'}).errorCode, 'READBACK_FAILED');
  assert.equal(assess({receipt: ok, latestRelease: 'v2.0.19'}).errorCode, 'RELEASE_BEHIND');
  assert.equal(assess({receipt: null, latestRelease: 'v2.0.18'}).errorCode, 'RECEIPT_UNREADABLE');
  assert.equal(assess({receipt: ok, latestRelease: 'v2.0.18', run: {conclusion: 'failure', event: 'repository_dispatch'}}).errorCode, 'RELEASE_RUN_FAILED');
  assert.equal(assess({receipt: ok, latestRelease: 'v2.0.18', run: {conclusion: 'failure', event: 'pull_request'}}).live, true);
});

test('assess: a receipt cannot establish freshness when the latest release is unavailable', () => {
  for (const latestRelease of [null, 'unavailable']) {
    const assessment = assess({receipt: ok, latestRelease});
    assert.equal(assessment.live, false);
    assert.equal(assessment.errorCode, 'LATEST_RELEASE_UNREADABLE');
    assert.equal(plan({assessment, issue: null, runUrl: 'unknown'}).action, 'create');
  }
});

test('plan: open once, comment on change only, comment recovered, never close', () => {
  const runUrl = 'https://github.com/x/y/actions/runs/1';
  const down = assess({receipt: failed, latestRelease: 'v2.0.18'});
  const created = plan({assessment: down, issue: null, runUrl});
  assert.equal(created.action, 'create');
  assert.match(created.body, /READBACK_FAILED/);
  assert.match(created.body, /actions\/runs\/1/);

  const issue = {number: 7, body: created.body, comments: []};
  assert.equal(plan({assessment: down, issue, runUrl}).action, 'none');

  const behind = assess({receipt: ok, latestRelease: 'v2.0.19'});
  const changed = plan({assessment: behind, issue, runUrl});
  assert.equal(changed.action, 'comment');
  assert.match(changed.body, /RELEASE_BEHIND/);

  const up = assess({receipt: ok, latestRelease: 'v2.0.18'});
  const recovered = plan({assessment: up, issue: {...issue, comments: [changed.body]}, runUrl});
  assert.equal(recovered.action, 'comment');
  assert.match(recovered.body, /^Recovered/);
  assert.equal(plan({assessment: up, issue: {...issue, comments: [changed.body, recovered.body]}, runUrl}).action, 'none');
  assert.equal(plan({assessment: up, issue: null, runUrl}).action, 'none');

  const again = plan({assessment: down, issue: {...issue, comments: [recovered.body]}, runUrl});
  assert.equal(again.action, 'comment');
  assert.match(again.body, /failing again/);
  for (const p of [created, changed, recovered, again]) assert.notEqual(p.action, 'close');
});
