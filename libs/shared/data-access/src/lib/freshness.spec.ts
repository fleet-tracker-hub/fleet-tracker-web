import { isPositionStale, positionAgeSeconds, STALE_AFTER_SECONDS } from './freshness.js';

const NOW = Date.parse('2026-12-16T15:00:00.000Z');
const ago = (s: number) => new Date(NOW - s * 1000).toISOString();

describe('positionAgeSeconds', () => {
    it('returns the age in whole seconds', () => {
        expect(positionAgeSeconds(ago(45), NOW)).toBe(45);
    });

    it('clamps future timestamps to 0', () => {
        expect(positionAgeSeconds(ago(-10), NOW)).toBe(0);
    });

    it('treats an invalid timestamp as infinitely old', () => {
        expect(positionAgeSeconds('not-a-date', NOW)).toBe(Number.POSITIVE_INFINITY);
    });
});

describe('isPositionStale', () => {
    it('uses 120 seconds by default', () => {
        expect(STALE_AFTER_SECONDS).toBe(120);
    });

    it('is fresh at 30s (one feed interval)', () => {
        expect(isPositionStale(ago(30), NOW)).toBe(false);
    });

    it('is not stale at exactly 120s', () => {
        expect(isPositionStale(ago(120), NOW)).toBe(false);
    });

    it('is stale after 120s', () => {
        expect(isPositionStale(ago(121), NOW)).toBe(true);
    });

    it('respects a custom threshold', () => {
        expect(isPositionStale(ago(100), NOW, 90)).toBe(true);
    });
});
