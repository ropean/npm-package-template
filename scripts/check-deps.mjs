#!/usr/bin/env node
// Fail when a dependency that consumers install is pinned to one exact version.
//
// `.npmrc` sets save-exact=true, which is right for devDependencies but also applies to `pnpm add <dep>` and
// `pnpm add --save-peer <dep>`. An exact version there forces duplicates on consumers, keeps security patches
// from them, and (for peers) rejects every other version. Use a range instead, e.g. "^1.2.3".

import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const EXACT = /^(?:npm:.+@)?[=v]*\d+\.\d+\.\d+(?:[-+][\w.+-]+)?$/;

const pinned = ['dependencies', 'peerDependencies'].flatMap((field) =>
  Object.entries(pkg[field] ?? {})
    .filter(([, range]) => EXACT.test(range.trim()))
    .map(([name, range]) => `${field}.${name}: "${range}"`),
);

if (pinned.length) {
  console.error(`Exact versions that consumers would be locked to:\n  ${pinned.join('\n  ')}`);
  console.error('Use a range, e.g. "^1.2.3", then run `pnpm install`.');
  process.exit(1);
}
console.log('Dependency ranges OK.');
