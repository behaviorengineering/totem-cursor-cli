// The arguments the wrapper starts Cursor's agent with. No vscode API.
//
// Cursor asks you to trust a folder before it works there. Totem starts `agent acp` in the background, where it cannot
// ask, so every session in a new folder was refused. `--trust` trusts the folder the chat is opened in.

/**
 * @param {string[]} args what Totem passed, such as ['acp']
 * @returns {string[]}
 */
function agentArgs(args) {
    return args.includes('acp') && !args.includes('--trust') ? ['--trust', ...args] : args;
}

module.exports = { agentArgs };
