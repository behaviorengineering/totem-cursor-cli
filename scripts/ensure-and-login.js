#!/usr/bin/env node

// Totem's `signIn` script: pins the Cursor CLI, then runs `agent login` for this instance. Totem runs it in a terminal
// with a named instance's folder in TOTEM_CURSOR_HOME, so the sign-in lands in that instance's own home folder.
//
// Cursor ignores BROWSER and opens the default browser. When BROWSER is set, as Totem sets it to open the sign-in in
// a browser of the instance's own, this script turns Cursor's browser off with NO_OPEN_BROWSER=1 and hands the link
// Cursor prints to BROWSER instead. Why is in Totem's decision point 167.

const fs = require('node:fs');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { ensureCli } = require('../src/ensure-cli');
const { findAgent, loginLink } = require('../src/cursor-auth');
const { instanceEnv } = require('../src/cursor-home');

const extensionRoot = path.join(__dirname, '..');
const pinRoot = path.join(extensionRoot, 'pin');
const marker = path.join(extensionRoot, '.totem-cli-ready');

function readVersion(fileName) {
    return fs.readFileSync(path.join(extensionRoot, fileName), 'utf8').trim();
}

ensureCli({
    pinRoot,
    cliVersion: readVersion('cli-version'),
    markerPath: marker
});

const agent = findAgent(extensionRoot);
if (!agent) {
    process.stderr.write('Pinned CLI is installed. Sign in with Cursor CLI (`agent login` on your PATH).\n');
    process.exit(0);
}

const env = instanceEnv(process.env);
const browser = env.BROWSER?.trim();
if (!browser) {
    const result = spawnSync(agent, ['login'], { stdio: 'inherit', cwd: extensionRoot, env });
    process.exit(result.status ?? 1);
}

const child = spawn(agent, ['login'], {
    cwd: extensionRoot,
    env: { ...env, NO_OPEN_BROWSER: '1' },
    stdio: ['inherit', 'pipe', 'inherit']
});
let pending = '';
let opened = false;
child.stdout.on('data', chunk => {
    process.stdout.write(chunk);
    if (opened) {
        return;
    }
    pending += chunk.toString('utf8');
    const lines = pending.split(/\r?\n/);
    pending = lines.pop() ?? '';
    for (const line of lines) {
        const link = loginLink(line);
        if (link) {
            opened = true;
            openInBrowser(browser, link);
            return;
        }
    }
});
child.on('exit', code => process.exit(code ?? 1));
child.on('error', err => {
    process.stderr.write(`${err.message}\n`);
    process.exit(1);
});

/**
 * Hands the link to the program BROWSER names, and leaves it running after this script ends.
 * @param {string} command
 * @param {string} link
 */
function openInBrowser(command, link) {
    const opener = spawn(command, [link], { detached: true, stdio: 'ignore' });
    opener.on('error', err => {
        process.stderr.write(`Could not open the sign-in link with ${command}: ${err.message}. Open the link above yourself.\n`);
    });
    opener.unref();
}
