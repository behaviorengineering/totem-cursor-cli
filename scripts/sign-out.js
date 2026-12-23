#!/usr/bin/env node

// Totem's `signOut` script: signs this instance out with `agent logout`. Totem runs it with a named instance's folder
// in TOTEM_CURSOR_HOME, after the user confirms, and checks the status again once it ends. A named instance keeps its
// sign-in in its own home folder's auth.json, so only that sign-in is cleared; the default instance's is the Keychain's.

const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { findAgent } = require('../src/cursor-auth');
const { instanceEnv } = require('../src/cursor-home');

const extensionRoot = path.join(__dirname, '..');
const agent = findAgent(extensionRoot);
if (!agent) {
    process.stderr.write('No Cursor CLI found: neither the pinned one nor `agent` on the PATH.\n');
    process.exit(1);
}
const result = spawnSync(agent, ['logout'], {
    stdio: 'inherit',
    cwd: extensionRoot,
    env: instanceEnv(process.env),
    timeout: 12000
});
process.exit(result.status ?? 1);
