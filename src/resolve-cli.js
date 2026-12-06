// Plain resolver for the Cursor agent binary Totem spawns. No vscode API.

const fs = require('node:fs');
const path = require('node:path');

/**
 * @param {{ extensionRoot: string, pinRoot?: string }} options
 * @returns {string | undefined}
 */
function resolveCliExecutable(options) {
    const test = process.env.TOTEM_CURSOR_CLI;
    if (test) {
        return test;
    }
    const pinRoot = options.pinRoot ?? path.join(options.extensionRoot, 'pin');
    const candidates = [
        path.join(pinRoot, 'bin', 'agent'),
        path.join(pinRoot, 'agent'),
        path.join(pinRoot, 'cursor-agent', 'agent')
    ];
    for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
            return candidate;
        }
    }
    return undefined;
}

module.exports = { resolveCliExecutable };