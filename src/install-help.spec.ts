import { expect } from 'chai';
import { canInstall, installHelp, INSTALL_COMMAND } from './install-help';

describe('installHelp', () => {
    for (const platform of ['darwin', 'linux'] as const) {
        it(`gives the install command on ${platform}`, () => {
            expect(canInstall(platform)).to.equal(true);
            expect(installHelp(platform)).to.contain(INSTALL_COMMAND);
        });
    }

    it('says Windows is not supported yet, without an install command', () => {
        expect(canInstall('win32')).to.equal(false);
        const text = installHelp('win32');
        expect(text).to.contain('win32 is not supported yet');
        expect(text).to.not.contain(INSTALL_COMMAND);
    });
});
