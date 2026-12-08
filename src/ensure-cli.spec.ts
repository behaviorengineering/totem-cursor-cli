import { expect } from 'chai';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ensureCli } from './ensure-cli';

describe('ensureCli', () => {
    it('installs agent under pin/bin', function () {
        this.timeout(300000);
        if (process.env.TOTEM_SKIP_CLI_ENSURE === '1') {
            this.skip();
        }
        const pinRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'totem-cursor-ensure-'));
        try {
            ensureCli({
                pinRoot,
                cliVersion: 'pinned',
                markerPath: path.join(pinRoot, 'ready.marker')
            });
            expect(fs.existsSync(path.join(pinRoot, 'bin', 'agent'))).to.equal(true);
            expect(fs.existsSync(path.join(pinRoot, 'ready.marker'))).to.equal(true);
        } finally {
            fs.rmSync(pinRoot, { recursive: true, force: true });
        }
    });
});