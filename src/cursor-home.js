// Plain helpers that give each Totem instance of Cursor CLI a home folder of its own. No vscode API.
//
// Cursor keeps its sign-in in the Keychain under a fixed name, so a second account needs another store. With
// AGENT_CLI_CREDENTIAL_STORE=file it keeps the sign-in in $HOME/.cursor/auth.json instead, so each instance runs with
// HOME set to a folder of its own: links to every entry of the real home, and a .cursor of its own whose entries link
// to the real ~/.cursor, except auth.json. Git, gh, ssh and the rest still find their settings; only the sign-in differs.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

/** The variable Totem fills with a named instance's folder. The default instance has none. */
const INSTANCE_ENV = 'TOTEM_CURSOR_HOME';

/** The file Cursor keeps its sign-in in when the credential store is a file. */
const AUTH_FILE = 'auth.json';

/**
 * The environment Cursor runs in for one instance: unchanged for the default instance, else with HOME set to the
 * instance's own home folder, made or brought up to date here, and the sign-in kept in a file there.
 * @param {NodeJS.ProcessEnv} env
 * @param {string} [realHome] the user's own home folder
 * @returns {NodeJS.ProcessEnv}
 */
function instanceEnv(env, realHome = os.userInfo().homedir) {
    const folder = env[INSTANCE_ENV];
    if (!folder || !folder.trim()) {
        return env;
    }
    const home = instanceHome(expandHome(folder.trim(), realHome));
    buildHome(home, realHome);
    return { ...env, HOME: home, AGENT_CLI_CREDENTIAL_STORE: 'file' };
}

/**
 * The home folder inside an instance's folder.
 * @param {string} instanceFolder
 * @returns {string}
 */
function instanceHome(instanceFolder) {
    return path.join(instanceFolder, 'home');
}

/**
 * Makes or updates an instance's home folder: a link for each entry of the real home except .cursor, and a .cursor of
 * its own with a link for each entry of the real ~/.cursor except auth.json. Keeps what the instance wrote itself,
 * such as its auth.json, and drops links whose entry has gone from the real home.
 * @param {string} home
 * @param {string} realHome
 */
function buildHome(home, realHome) {
    fs.mkdirSync(home, { recursive: true });
    linkEntries(realHome, home, name => name === '.cursor' || contains(path.join(realHome, name), home));
    const cursor = path.join(home, '.cursor');
    fs.mkdirSync(cursor, { recursive: true });
    const realCursor = path.join(realHome, '.cursor');
    if (fs.existsSync(realCursor)) {
        linkEntries(realCursor, cursor, name => name === AUTH_FILE);
    }
}

/**
 * Links each entry of `from` into `to` that `to` lacks, and removes links in `to` into `from` whose entry is gone.
 * @param {string} from
 * @param {string} to
 * @param {(name: string) => boolean} skip
 */
function linkEntries(from, to, skip) {
    for (const name of fs.readdirSync(from)) {
        if (skip(name)) {
            continue;
        }
        const target = path.join(to, name);
        if (!exists(target)) {
            fs.symlinkSync(path.join(from, name), target);
        }
    }
    for (const name of fs.readdirSync(to)) {
        const target = path.join(to, name);
        if (!fs.lstatSync(target).isSymbolicLink()) {
            continue;
        }
        const source = fs.readlinkSync(target);
        if (path.dirname(source) === from && !exists(source)) {
            fs.unlinkSync(target);
        }
    }
}

/**
 * True when the path exists, as a file, a folder or a link, even a link to nothing.
 * @param {string} file
 * @returns {boolean}
 */
function exists(file) {
    try {
        fs.lstatSync(file);
        return true;
    } catch {
        return false;
    }
}

/**
 * True when `inner` is `outer` or sits inside it, so a home folder never links to the folder that holds it.
 * @param {string} outer
 * @param {string} inner
 * @returns {boolean}
 */
function contains(outer, inner) {
    const relative = path.relative(outer, inner);
    return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

/**
 * Expands a leading ~ to the real home, as Totem does before it sets the variable.
 * @param {string} folder
 * @param {string} realHome
 * @returns {string}
 */
function expandHome(folder, realHome) {
    if (folder === '~') {
        return realHome;
    }
    return folder.startsWith('~/') ? path.join(realHome, folder.slice(2)) : folder;
}

module.exports = { INSTANCE_ENV, instanceEnv, instanceHome };
