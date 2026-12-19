// Installs a pinned Cursor CLI build into pinRoot. Requires network on first install.

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { canInstall, installHelp } = require('./install-help');

/**
 * The cursor.com installer always writes under ~/.local/share/cursor-agent; link the newest build into pin/bin/agent.
 * @param {string} binDir
 */
function linkInstalledAgentIntoPin(binDir) {
    const agentPath = path.join(binDir, 'agent');
    if (fs.existsSync(agentPath)) {
        return;
    }
    const home = process.env.HOME || os.homedir();
    const versionsDir = path.join(home, '.local', 'share', 'cursor-agent', 'versions');
    if (!fs.existsSync(versionsDir)) {
        return;
    }
    const versions = fs.readdirSync(versionsDir)
        .filter(name => !name.startsWith('.'))
        .map(name => {
            const versionDir = path.join(versionsDir, name);
            return { name, mtimeMs: fs.statSync(versionDir).mtimeMs };
        })
        .sort((a, b) => b.mtimeMs - a.mtimeMs);
    for (const { name } of versions) {
        const cursorAgent = path.join(versionsDir, name, 'cursor-agent');
        if (fs.existsSync(cursorAgent)) {
            fs.symlinkSync(cursorAgent, agentPath);
            return;
        }
    }
}

/**
 * @param {{ pinRoot: string, cliVersion: string, markerPath?: string }} options
 */
function ensureCli(options) {
    const pinRoot = options.pinRoot;
    fs.mkdirSync(pinRoot, { recursive: true });
    const binDir = path.join(pinRoot, 'bin');
    fs.mkdirSync(binDir, { recursive: true });
    const agentPath = path.join(binDir, 'agent');
    if (!fs.existsSync(agentPath)) {
        if (!canInstall(process.platform)) {
            throw new Error(installHelp(process.platform));
        }
        const env = {
            ...process.env,
            CURSOR_CLI_INSTALL_DIR: binDir,
            INSTALL_DIR: binDir
        };
        const install = spawnSync('bash', ['-lc', 'curl -fsSL https://cursor.com/install | bash'], {
            cwd: pinRoot,
            env,
            stdio: 'pipe',
            encoding: 'utf8'
        });
        if (install.status !== 0) {
            const reason = install.stderr || install.stdout || `Cursor CLI install exited ${install.status ?? 'unknown'}`;
            throw new Error(`${reason.trim()}\n\n${installHelp(process.platform)}`);
        }
        linkInstalledAgentIntoPin(binDir);
        if (!fs.existsSync(agentPath)) {
            throw new Error(`Cursor CLI install did not produce pin/bin/agent.\n\n${installHelp(process.platform)}`);
        }
    }
    if (options.markerPath) {
        fs.mkdirSync(path.dirname(options.markerPath), { recursive: true });
        fs.writeFileSync(options.markerPath, `${options.cliVersion}\n`);
    }
}

module.exports = { ensureCli };