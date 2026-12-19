// Plain text for what to do when the Cursor CLI is missing or its install fails. No vscode API.

const INSTALL_COMMAND = 'curl -fsSL https://cursor.com/install | bash';

/**
 * @param {NodeJS.Platform} platform
 * @returns {boolean} Whether this extension can install the CLI on that platform.
 */
function canInstall(platform) {
    return platform === 'darwin' || platform === 'linux';
}

/**
 * Steps to show a person when the automatic install did not leave a CLI behind.
 * @param {NodeJS.Platform} platform
 * @returns {string}
 */
function installHelp(platform) {
    if (!canInstall(platform)) {
        return [
            `This extension installs the Cursor CLI on macOS and Linux only; ${platform} is not supported yet.`,
            'Use Totem on macOS or Linux to run the Cursor CLI harness.'
        ].join('\n');
    }
    return [
        'To install the Cursor CLI yourself, run this in a terminal:',
        `  ${INSTALL_COMMAND}`,
        'Then choose Set up a harness… in Totem again and sign in, or run `agent login`.'
    ].join('\n');
}

module.exports = { canInstall, installHelp, INSTALL_COMMAND };
