import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const cli = join(root, 'tools', 'agent-policy', 'check.mjs');
const tracked = ['AGENTS.md', 'CONTRIBUTING.md', 'oriso-platform/coding-standards.mdx'];

const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });

/** A copy of the tracked sources with one file changed. */
const withSources = (file, change, check) => {
    const copy = mkdtempSync(join(tmpdir(), 'agent-policy-'));
    try {
        for (const path of tracked) {
            mkdirSync(dirname(join(copy, path)), { recursive: true });
            cpSync(join(root, path), join(copy, path));
        }
        if (change === null) rmSync(join(copy, file));
        else writeFileSync(join(copy, file), change(readFileSync(join(copy, file), 'utf8')));
        check(run('--root', copy));
    } finally {
        rmSync(copy, { recursive: true, force: true });
    }
};

test('the tracked sources agree with the policy', () => {
    const result = run('--root', root);
    assert.equal(result.status, 0, result.stdout);
    assert.match(result.stdout, /3 files, 0 findings/);
});

const weakenings = [
    ['a missing instruction file', 'AGENTS.md', null],
    ['another integration branch', 'AGENTS.md', (s) => s.replace('target `dev`', 'target `pre-dev`')],
    ['a dropped release branch', 'AGENTS.md', (s) => s.replace('`main` is the release branch', '')],
    ['PreDev without naming it', 'AGENTS.md', (s) => s.replace('naming Pre-Dev', '')],
    ['a standing Pre-Dev permission', 'AGENTS.md', (s) => s.replace('explicit, per-task instruction', 'instruction')],
    ['no imagePullPolicy record', 'AGENTS.md', (s) => s.replace('`imagePullPolicy`', 'settings')],
    ['no restoration', 'oriso-platform/coding-standards.mdx', (s) => s.replace('put both back', 'keep them')],
    ['a missing-branch claim', 'CONTRIBUTING.md', (s) => `${s}\nORISO-E2E has no \`dev\` branch.\n`],
    [
        'a wrapped pre-dev exception',
        'oriso-platform/coding-standards.mdx',
        (s) => `${s}\nORISO-E2E is the exception and integrates\ninto \`pre-dev\`.\n`,
    ],
    ['pull requests sent to main', 'AGENTS.md', (s) => `${s}\nPRs target \`main\`.\n`],
    ['an instruction to open PRs against main', 'CONTRIBUTING.md', (s) => `${s}\nOpen a pull request against \`main\`.\n`],
];

for (const [name, file, change] of weakenings) {
    test(`rejects ${name}`, () => {
        withSources(file, change, (result) => {
            assert.equal(result.status, 1, result.stdout);
            assert.match(result.stdout, new RegExp(file.replace(/[.]/g, '\\.')));
        });
    });
}

test('accepts a ban on pull requests to main', () => {
    withSources(
        'AGENTS.md',
        (s) => `${s}\nNever open a PR against \`main\`.\n`,
        (result) => assert.equal(result.status, 0, result.stdout),
    );
});

test('checks sibling checkouts only when they are mapped', () => {
    const sibling = mkdtempSync(join(tmpdir(), 'agent-policy-repo-'));
    try {
        writeFileSync(join(sibling, 'AGENTS.md'), 'Integration branch: `dev`.\n');
        const result = run('--root', root, '--repo', `ORISO-Example=${sibling}`);
        assert.equal(result.status, 1);
        assert.match(result.stdout, /ORISO-Example\/AGENTS\.md/);
    } finally {
        rmSync(sibling, { recursive: true, force: true });
    }
});

test('rejects an unknown argument', () => {
    assert.equal(run('--skip').status, 2);
});
