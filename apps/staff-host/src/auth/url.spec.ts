import { clearLeftoverOidcParams } from './url';

function setUrl(path: string) {
    window.history.replaceState(null, '', path);
}

describe('clearLeftoverOidcParams', () => {
    it('removes ?state left over after sign-out', () => {
        setUrl('/?state=abc123');
        clearLeftoverOidcParams();
        expect(window.location.pathname + window.location.search).toBe('/');
    });

    it('keeps the hash and unrelated query params', () => {
        setUrl('/?state=abc123&tab=x#map');
        clearLeftoverOidcParams();
        expect(window.location.search).toBe('?tab=x');
        expect(window.location.hash).toBe('#map');
    });

    it('removes session_state and iss too', () => {
        setUrl('/?session_state=s1&iss=http%3A%2F%2Flocalhost%3A9011');
        clearLeftoverOidcParams();
        expect(window.location.search).toBe('');
    });

    it('leaves a sign-in callback (?code=&state=) alone', () => {
        setUrl('/?code=c1&state=abc123');
        clearLeftoverOidcParams();
        expect(window.location.search).toBe('?code=c1&state=abc123');
    });

    it('leaves an error callback (?error=&state=) alone', () => {
        setUrl('/?error=access_denied&state=abc123');
        clearLeftoverOidcParams();
        expect(window.location.search).toBe('?error=access_denied&state=abc123');
    });

    it('does nothing when there is nothing to clean', () => {
        setUrl('/?tab=x#dispatch');
        const spy = vi.spyOn(window.history, 'replaceState');
        clearLeftoverOidcParams();
        expect(spy).not.toHaveBeenCalled();
        spy.mockRestore();
    });
});
