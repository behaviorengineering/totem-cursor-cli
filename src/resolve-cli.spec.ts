import { expect } from 'chai';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resolveCliExecutable } from './resolve-cli';

describe('resolveCliExecutable', () => {
    const extensionRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'totem-cursor-resolve-'));

    after(() => {
        fs.rmSync(extensionRoot, { recursive: true, force: true });
        delete process.env.TOTEM_CURSOR_CLI;
    });

    it('prefers TOTEM_CURSOR_CLI over pin', () => {
        const stub = path.join(extensionRoot, 'stub-agent');
        fs.writeFileSync(stub, '');
        process.env.TOTEM_CURSOR_CLI = stub;
        expect(resolveCliExecutable({ extensionRoot, pinRoot: path.join(extensionRoot, 'pin') }))
            .to.equal(stub);
    });

    it('uses pin/bin/agent when present', () => {
        delete process.env.TOTEM_CURSOR_CLI;
        const pinRoot = path.join(extensionRoot, 'pin');
        const binDir = path.join(pinRoot, 'bin');
        fs.mkdirSync(binDir, { recursive: true });
        const pinned = path.join(binDir, 'agent');
        fs.writeFileSync(pinned, '');
        expect(resolveCliExecutable({ extensionRoot, pinRoot })).to.equal(pinned);
    });

    it('returns undefined when pin is missing', () => {
        delete process.env.TOTEM_CURSOR_CLI;
        const empty = path.join(extensionRoot, 'empty-pin');
        fs.mkdirSync(empty, { recursive: true });
        expect(resolveCliExecutable({ extensionRoot, pinRoot: empty })).to.equal(undefined);
    });
});