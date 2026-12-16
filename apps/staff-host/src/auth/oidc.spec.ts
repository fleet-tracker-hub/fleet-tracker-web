// oidc.ts reads VITE_OIDC_* when it is imported, and Vitest doesn't load
// .env.development, so stub them before the dynamic import.
vi.stubEnv('VITE_OIDC_AUTHORITY', 'http://localhost:9011');
vi.stubEnv('VITE_OIDC_CLIENT_ID', 'test-client');
vi.stubEnv('VITE_OIDC_REDIRECT_URI', 'http://localhost:5200/');

const { oidcConfig } = await import('./oidc');

describe('oidcConfig', () => {
    it('requests offline_access so FusionAuth issues a refresh token', () => {
        expect(oidcConfig.scope?.split(' ')).toContain('offline_access');
    });

    it('keeps the OpenID scopes', () => {
        expect(oidcConfig.scope?.split(' ')).toEqual(
            expect.arrayContaining(['openid', 'profile', 'email']),
        );
    });

    it('renews the access token silently', () => {
        expect(oidcConfig.automaticSilentRenew).toBe(true);
    });
});
