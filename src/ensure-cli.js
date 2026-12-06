// Installs a pinned Cursor CLI build into pinRoot. Requires network on first install.

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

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
        if (install.status !== 0 || !fs.existsSync(agentPath)) {
            throw new Error(install.stderr || install.stdout || `Cursor CLI install exited ${install.status ?? 'unknown'}`);
        }
    }
    if (options.markerPath) {
        fs.mkdirSync(path.dirname(options.markerPath), { recursive: true });
        fs.writeFileSync(options.markerPath, `${options.cliVersion}\n`);
    }
}

module.exports = { ensureCli };