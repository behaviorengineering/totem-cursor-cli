const fs = require('node:fs');
const path = require('node:path');
const vscode = require('vscode');
const { ensureCli } = require('./src/ensure-cli');

function readVersion(fileName) {
    return fs.readFileSync(path.join(__dirname, fileName), 'utf8').trim();
}

async function runEnsureCli(context) {
    const storage = context.globalStorageUri.fsPath;
    const pinRoot = path.join(storage, 'pin');
    const marker = path.join(context.extensionPath, '.totem-cli-ready');
    ensureCli({
        pinRoot,
        cliVersion: readVersion('cli-version'),
        markerPath: marker
    });
    vscode.window.showInformationMessage('Cursor CLI pinned install finished.');
}

function activate(context) {
    const ensure = vscode.commands.registerCommand('totem.cursorCli.ensureCli', async () => {
        try {
            await runEnsureCli(context);
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            vscode.window.showErrorMessage(`Install pinned CLI failed: ${message}`);
        }
    });
    context.subscriptions.push(ensure);
}

module.exports = { activate, runEnsureCli };