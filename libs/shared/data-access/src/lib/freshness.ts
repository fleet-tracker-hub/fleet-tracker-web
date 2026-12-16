/** Feed is expected every 30s; a vehicle is stale after 4 missed updates. */
export const STALE_AFTER_SECONDS = 120;

/** Seconds since the last observation. Never negative (clock skew). */
export function positionAgeSeconds(observedAt: string, now: number = Date.now()): number {
    const observed = Date.parse(observedAt);
    if (Number.isNaN(observed)) return Number.POSITIVE_INFINITY;
    return Math.max(0, Math.floor((now - observed) / 1000));
}

/** Stale when the last observation is older than the threshold (strictly more than 120s). */
export function isPositionStale(
    observedAt: string,
    now: number = Date.now(),
    staleAfterSeconds: number = STALE_AFTER_SECONDS,
): boolean {
    return positionAgeSeconds(observedAt, now) > staleAfterSeconds;
}
