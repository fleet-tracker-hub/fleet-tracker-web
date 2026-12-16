// Query params that OIDC redirects can leave in the address bar.
const OIDC_PARAMS = ['state', 'session_state', 'iss'];

/**
 * Removes leftover OIDC params (for example `?state=...` after sign-out) from the
 * address bar without reloading. Keeps the path, other query params and the hash
 * (staff-host uses the hash to pick Dispatch or Map).
 *
 * Does nothing on a sign-in callback (`code` or `error` together with `state`),
 * because react-oidc-context still needs those params to finish signing in.
 */
export function clearLeftoverOidcParams(win: Window = window): void {
    const url = new URL(win.location.href);
    const params = url.searchParams;
    const isSigninCallback = (params.has('code') || params.has('error')) && params.has('state');
    if (isSigninCallback) return;

    const hadLeftovers = OIDC_PARAMS.some((name) => params.has(name));
    if (!hadLeftovers) return;

    for (const name of OIDC_PARAMS) params.delete(name);
    const search = params.toString();
    win.history.replaceState(
        win.history.state,
        '',
        `${url.pathname}${search ? `?${search}` : ''}${url.hash}`,
    );
}
