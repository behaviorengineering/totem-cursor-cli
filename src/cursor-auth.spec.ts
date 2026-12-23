import { expect } from 'chai';
import { loginLink, statusReport } from './cursor-auth';

describe('statusReport', () => {
    it('names the email Cursor fetched for the signed-in user', () => {
        expect(statusReport('{ "status": "authenticated", "isAuthenticated": true, "userInfo": { "email": " me@example.com " } }'))
            .to.deep.equal({ signedIn: true, account: 'me@example.com' });
    });

    it('says signed in with no account when Cursor could not fetch the user details', () => {
        expect(statusReport('{ "status": "authenticated", "isAuthenticated": true, "message": "Logged in (unable to fetch user details)" }'))
            .to.deep.equal({ signedIn: true });
    });

    it('says signed out when nobody is signed in', () => {
        expect(statusReport('{ "status": "unauthenticated", "isAuthenticated": false }')).to.deep.equal({ signedIn: false });
    });

    it('says nothing when the output is not Cursor\'s status', () => {
        expect(statusReport('Not logged in')).to.equal(undefined);
        expect(statusReport('{ "status": "authenticated" }')).to.equal(undefined);
        expect(statusReport('')).to.equal(undefined);
    });
});

describe('loginLink', () => {
    it('reads the link Cursor prints with its browser turned off', () => {
        expect(loginLink('Open a browser and navigate to this link: https://cursor.com/loginDeepControl?challenge=abc&uuid=1'))
            .to.equal('https://cursor.com/loginDeepControl?challenge=abc&uuid=1');
    });

    it('reads the link Cursor prints after it opened a browser', () => {
        expect(loginLink('If your browser didn\'t open, use this link: https://cursor.com/loginDeepControl?uuid=2'))
            .to.equal('https://cursor.com/loginDeepControl?uuid=2');
    });

    it('leaves out the terminal colour codes around the link', () => {
        expect(loginLink('Open a browser and navigate to this link: \u001b[36mhttps://cursor.com/loginDeepControl?uuid=3\u001b[39m'))
            .to.equal('https://cursor.com/loginDeepControl?uuid=3');
    });

    it('finds nothing in the other lines', () => {
        expect(loginLink('Waiting for browser authentication...')).to.equal(undefined);
    });
});
