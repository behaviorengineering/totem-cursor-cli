#!/usr/bin/env node

// Totem's `status` script: prints who this instance is signed in as, from `agent status --format json`. Totem runs it
// with a named instance's folder in TOTEM_CURSOR_HOME, and reads `{ "signedIn": ..., "account": ... }` from the last line.

const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { findAgent, statusReport } = require('../src/cursor-auth');
const { instanceEnv } = require('../src/cursor-home');

const extensionRoot = path.join(__dirname, '..');
const agent = findAgent(extensionRoot);
if (!agent) {
    process.stderr.write('No Cursor CLI found: neither the pinned one nor `agent` on the PATH.\n');
    process.exit(1);
}
const result = spawnSync(agent, ['status', '--format', 'json'], {
    encoding: 'utf8',
    cwd: extensionRoot,
    env: instanceEnv(process.env),
    timeout: 12000
});
const report = statusReport(result.stdout ?? '');
if (!report) {
    process.stderr.write(`Cursor did not report its sign-in.${result.stderr ? `\n${result.stderr}` : '\n'}`);
    process.exit(1);
}
process.stdout.write(`${JSON.stringify(report)}\n`);
