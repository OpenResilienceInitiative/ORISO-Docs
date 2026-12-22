#!/usr/bin/env node
// Checks that agent instructions agree with the shared branch and Pre-Dev policy
// (oriso-platform/coding-standards.mdx, "Git" and "AI agent delivery rules"). No dependencies.
//
//   node tools/agent-policy/check.mjs                      tracked ORISO-Docs sources (what CI runs)
//   node tools/agent-policy/check.mjs --repo NAME=PATH ... also the AGENTS.md of local checkouts
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const branches = [
    ['dev is the integration branch', /(target|integration branch)[^.]{0,40}(?<!-)\bdev\b|(?<!-)\bdev\b (is|as) the (normal )?integration branch/i],
    ['main is the release branch', /\bmain\b is (the )?release|releases?[^.]{0,30}\bmain\b/i],
];
const preDev = [
    ['Pre-Dev needs an explicit, per-task instruction from Frank naming it', /explicit,? per-task instruction from Frank (that names|naming) Pre-?Dev/i],
    ['record the image reference and imagePullPolicy', /record[^.]{0,60}image[^.]{0,40}imagePullPolicy/i],
    ['restore both', /(put both back|restore both)/i],
];
const forbidden = [
    ['claims a repository has no dev branch', /has no dev branch/i],
    ['sends pull requests to main', /(?<!\b(never|not)\b[^.]{0,30})((PRs?|pull requests?)( (should|must|always))? (targets?|go(es)? (to|into))|open( a)? (PRs?|pull requests?) (against|into|to))( the)?( (release|integration) branch)? main\b/i],
    ['sends pull requests to pre-dev', /(integrates? (on|into)|(PRs?|pull requests?) targets?( the)?( integration branch)?) pre-dev/i],
];

const sources = {
    'AGENTS.md': [...branches, ...preDev],
    'CONTRIBUTING.md': branches,
    'oriso-platform/coding-standards.mdx': [...branches, ...preDev],
};

// Markdown emphasis and line wrapping carry no meaning here.
const normalise = (text) => text.replace(/[`*_>]/g, '').replace(/\s+/g, ' ');

const usage = () => {
    console.error('usage: check.mjs [--root DIR] [--repo NAME=PATH]...');
    process.exit(2);
};

let root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const repositories = [];
const args = process.argv.slice(2);
while (args.length) {
    const flag = args.shift();
    const value = args.shift();
    if (flag === '--root' && value) root = resolve(value);
    else if (flag === '--repo' && value?.includes('=')) repositories.push(value.split('='));
    else usage();
}

const files = [
    ...Object.entries(sources).map(([path, required]) => [path, join(root, path), required]),
    ...repositories.map(([name, path]) => [`${name}/AGENTS.md`, join(path, 'AGENTS.md'), [...branches, ...preDev]]),
];

const findings = files.flatMap(([label, path, required]) => {
    if (!existsSync(path)) return [`${label}: file is missing`];
    const text = normalise(readFileSync(path, 'utf8'));
    return [
        ...required.filter(([, pattern]) => !pattern.test(text)).map(([rule]) => `${label}: missing rule: ${rule}`),
        ...forbidden.filter(([, pattern]) => pattern.test(text)).map(([rule]) => `${label}: ${rule}`),
    ];
});

for (const finding of findings) console.log(finding);
console.log(`${files.length} files, ${findings.length} findings`);
process.exit(findings.length ? 1 : 0);
