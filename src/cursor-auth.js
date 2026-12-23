// Plain helpers for the sign-in, status and sign-out scripts Totem runs. No vscode API.

const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { resolveCliExecutable } = require('./resolve-cli');

/**
 * The Cursor CLI: the one the wrapper runs (TOTEM_CURSOR_CLI or the pin), else `agent` on the PATH.
 * @param {string} extensionRoot
 * @returns {string | undefined}
 */
function findAgent(extensionRoot) {
    const resolved = resolveCliExecutable({ extensionRoot, pinRoot: path.join(extensionRoot, 'pin') });
    if (resolved) {
        return resolved;
    }
    const which = spawnSync('which', ['agent'], { encoding: 'utf8' });
    return which.status === 0 && which.stdout.trim() ? which.stdout.trim() : undefined;
}

/**
 * What Totem's `status` script prints, from `agent status --format json`: `{ signedIn, account }`, the account being
 * the email Cursor names when it could fetch the user's details. Undefined when the output is not that JSON.
 * @param {string} stdout
 * @returns {{ signedIn: boolean, account?: string } | undefined}
 */
function statusReport(stdout) {
    let parsed;
    try {
        parsed = JSON.parse(stdout);
    } catch {
        return undefined;
    }
    if (!parsed || typeof parsed !== 'object' || typeof parsed.isAuthenticated !== 'boolean') {
        return undefined;
    }
    if (!parsed.isAuthenticated) {
        return { signedIn: false };
    }
    const email = parsed.userInfo && typeof parsed.userInfo.email === 'string' ? parsed.userInfo.email.trim() : '';
    return email ? { signedIn: true, account: email } : { signedIn: true };
}

/**
 * The sign-in link in a line `agent login` prints: "Open a browser and navigate to this link: <link>" with
 * NO_OPEN_BROWSER set, or "If your browser didn't open, use this link: <link>" without it.
 * @param {string} line
 * @returns {string | undefined}
 */
function loginLink(line) {
    // eslint-disable-next-line no-control-regex
    const plain = line.replace(/\u001b\[[0-9;]*m/g, '');
    const match = /link:\s*(https:\/\/\S+)/.exec(plain);
    return match ? match[1] : undefined;
}

module.exports = { findAgent, statusReport, loginLink };
