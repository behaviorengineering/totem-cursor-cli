#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { ensureCli } = require('../src/ensure-cli');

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

function resolveAgentLogin() {
    const pinned = path.join(pinRoot, 'bin', 'agent');
    if (fs.existsSync(pinned)) {
        return { command: pinned, args: ['login'] };
    }
    const which = spawnSync('which', ['agent'], { encoding: 'utf8' });
    if (which.status === 0 && which.stdout.trim()) {
        return { command: which.stdout.trim(), args: ['login'] };
    }
    return undefined;
}

const login = resolveAgentLogin();
if (!login) {
    process.stderr.write(
        'Pinned CLI is installed. Sign in with Cursor CLI (`agent login` on your PATH).\n'
    );
    process.exit(0);
}

const result = spawnSync(login.command, login.args, { stdio: 'inherit', cwd: extensionRoot, env: process.env });
process.exit(result.status ?? 1);