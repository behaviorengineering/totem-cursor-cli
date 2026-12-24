import { expect } from 'chai';
import { agentArgs } from './agent-args';

describe('agentArgs', () => {
    it('trusts the folder when starting the ACP server', () => {
        expect(agentArgs(['acp'])).to.deep.equal(['--trust', 'acp']);
    });

    it('adds the flag only once', () => {
        expect(agentArgs(['--trust', 'acp'])).to.deep.equal(['--trust', 'acp']);
    });

    it('leaves other commands alone', () => {
        expect(agentArgs(['login'])).to.deep.equal(['login']);
    });
});
