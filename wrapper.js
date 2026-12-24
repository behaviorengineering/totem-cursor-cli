#!/usr/bin/env node

const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { resolveCliExecutable } = require('./src/resolve-cli');
const { installHelp } = require('./src/install-help');
const { instanceEnv } = require('./src/cursor-home');
const { agentArgs } = require('./src/agent-args');

const extensionRoot = __dirname;
const pinRoot = process.env.TOTEM_CURSOR_CLI_PIN_ROOT || path.join(extensionRoot, 'pin');

const executable = resolveCliExecutable({ extensionRoot, pinRoot });
if (!executable) {
    process.stderr.write(`Cursor CLI is not installed. Choose Set up a harness… and sign in, or run Install pinned CLI on the Cursor CLI extension.\n${installHelp(process.platform)}\n`);
    process.exit(1);
}

const marker = path.join(extensionRoot, '.totem-cli-ready');
try {
    fs.mkdirSync(path.dirname(marker), { recursive: true });
    fs.writeFileSync(marker, `${Date.now()}\n`);
} catch {
    // Totem also checks after ensureCli; a failed marker must not block the agent.
}

const args = agentArgs(process.argv.slice(2));
const run = executable.endsWith('.js') ? { command: process.execPath, args: [executable, ...args] }
    : { command: executable, args };
// A named instance runs in its own home folder, so its chats use its own sign-in.
const child = spawn(run.command, run.args, { stdio: 'inherit', env: instanceEnv(process.env) });
child.on('exit', code => process.exit(code ?? 1));
child.on('error', err => {
    process.stderr.write(`${err.message}\n`);
    process.exit(1);
});