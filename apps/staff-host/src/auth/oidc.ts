import type { User } from 'oidc-client-ts';
import type { AuthProviderProps } from 'react-oidc-context';

function requireEnv(name: keyof ImportMetaEnv): string {
  const value = import.meta.env[name];
  if (!value) throw new Error(`Missing ${name}. See apps/staff-host/.env.development`);
  return value;
}

// Public OIDC client: oidc-client-ts always does authorization code + PKCE (S256)
// and sends no client secret, which matches FusionAuth's
// clientAuthenticationPolicy NotRequired.
export const oidcConfig: AuthProviderProps = {
  authority: requireEnv('VITE_OIDC_AUTHORITY'),
  client_id: requireEnv('VITE_OIDC_CLIENT_ID'),
  redirect_uri: requireEnv('VITE_OIDC_REDIRECT_URI'),
  // `profile` and `email` fill in the id_token name claims.
  // `offline_access` asks FusionAuth for a refresh token. FusionAuth only issues
  // one when the app requests this scope and the application allows refresh tokens.
  scope: 'openid profile email offline_access',
  // Before the access token expires, oidc-client-ts renews it with the refresh
  // token (a plain POST to /oauth2/token, no hidden iframe), so the user stays
  // signed in. If the renewal fails, AuthGate still signs the user out when the
  // access token expires.
  automaticSilentRenew: true,

  // Drop ?code=&state= from the address bar once the callback is processed.
  onSigninCallback: () => {
    window.history.replaceState({}, document.title, window.location.pathname);
  },
};

type Claims = { roles?: unknown };

// FusionAuth puts the user's roles for this application in the *access token*
// `roles` claim (not the id_token). This reads the claim for DISPLAY ONLY. The
// browser cannot verify the signature, so never use it to enforce access: the
// backend must validate the JWT and check roles itself.
export function rolesFromUser(user: User | null | undefined): string[] {
  const token = user?.access_token;
  if (!token) return [];
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(payload), (c) => c.charCodeAt(0));
    const claims = JSON.parse(new TextDecoder().decode(bytes)) as Claims;
    return Array.isArray(claims.roles)
      ? claims.roles.filter((r): r is string => typeof r === 'string')
      : [];
  } catch {
    return [];
  }
}

export function displayName(user: User | null | undefined): string {
  const p = user?.profile;
  if (!p) return '';
  const full = [p.given_name, p.family_name].filter(Boolean).join(' ');
  return p.name ?? (full || p.email || p.preferred_username || p.sub);
}
