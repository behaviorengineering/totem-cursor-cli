import { expect } from 'chai';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { INSTANCE_ENV, instanceEnv, instanceHome } from './cursor-home';

describe('instanceEnv', () => {
    let root: string;
    let realHome: string;
    let instance: string;

    beforeEach(() => {
        root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'totem-cursor-home-')));
        realHome = path.join(root, 'real-home');
        instance = path.join(realHome, '.totem-harness', 'cursor-cli', 'work');
        fs.mkdirSync(path.join(realHome, '.cursor'), { recursive: true });
        fs.mkdirSync(path.join(realHome, '.ssh'));
        fs.writeFileSync(path.join(realHome, '.gitconfig'), '[user]\n');
        fs.writeFileSync(path.join(realHome, '.cursor', 'cli-config.json'), '{}');
        fs.writeFileSync(path.join(realHome, '.cursor', 'auth.json'), '{"real":true}');
    });

    afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

    it('leaves the default instance on the real home and the Keychain', () => {
        const env = { PATH: '/usr/bin' };
        expect(instanceEnv(env, realHome)).to.equal(env);
    });

    it('runs a named instance in its own home, with its sign-in kept in a file there', () => {
        const env = instanceEnv({ [INSTANCE_ENV]: instance, HOME: realHome }, realHome);
        expect(env.HOME).to.equal(instanceHome(instance));
        expect(env.AGENT_CLI_CREDENTIAL_STORE).to.equal('file');
    });

    it('links each entry of the real home, so git and ssh still find their settings', () => {
        const home = instanceEnv({ [INSTANCE_ENV]: instance }, realHome).HOME as string;
        expect(fs.readlinkSync(path.join(home, '.gitconfig'))).to.equal(path.join(realHome, '.gitconfig'));
        expect(fs.readlinkSync(path.join(home, '.ssh'))).to.equal(path.join(realHome, '.ssh'));
    });

    it('gives the instance a .cursor of its own that never links the real sign-in', () => {
        const home = instanceEnv({ [INSTANCE_ENV]: instance }, realHome).HOME as string;
        const cursor = path.join(home, '.cursor');
        expect(fs.lstatSync(cursor).isSymbolicLink()).to.equal(false);
        expect(fs.readlinkSync(path.join(cursor, 'cli-config.json'))).to.equal(path.join(realHome, '.cursor', 'cli-config.json'));
        expect(fs.existsSync(path.join(cursor, 'auth.json'))).to.equal(false);
    });

    it('never links the folder that holds the instance, so the home does not hold itself', () => {
        const home = instanceEnv({ [INSTANCE_ENV]: instance }, realHome).HOME as string;
        expect(fs.existsSync(path.join(home, '.totem-harness'))).to.equal(false);
    });

    it('keeps the instance\'s own sign-in each time it runs', () => {
        const home = instanceEnv({ [INSTANCE_ENV]: instance }, realHome).HOME as string;
        fs.writeFileSync(path.join(home, '.cursor', 'auth.json'), '{"instance":true}');
        instanceEnv({ [INSTANCE_ENV]: instance }, realHome);
        expect(fs.readFileSync(path.join(home, '.cursor', 'auth.json'), 'utf8')).to.equal('{"instance":true}');
    });

    it('adds entries new to the real home and drops links to entries that are gone', () => {
        const home = instanceEnv({ [INSTANCE_ENV]: instance }, realHome).HOME as string;
        fs.writeFileSync(path.join(realHome, '.npmrc'), '');
        fs.rmSync(path.join(realHome, '.gitconfig'));
        instanceEnv({ [INSTANCE_ENV]: instance }, realHome);
        expect(fs.readlinkSync(path.join(home, '.npmrc'))).to.equal(path.join(realHome, '.npmrc'));
        expect(fs.existsSync(path.join(home, '.gitconfig'))).to.equal(false);
        expect(() => fs.lstatSync(path.join(home, '.gitconfig'))).to.throw();
    });

    it('expands a leading ~ in the instance folder', () => {
        const env = instanceEnv({ [INSTANCE_ENV]: '~/.totem-harness/cursor-cli/work' }, realHome);
        expect(env.HOME).to.equal(instanceHome(instance));
    });
});
