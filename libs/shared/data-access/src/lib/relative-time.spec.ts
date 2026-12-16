import { formatRelativeAge } from './relative-time.js';

describe('formatRelativeAge', () => {
    it('says "just now" under 5 seconds', () => {
        expect(formatRelativeAge(0)).toBe('just now');
        expect(formatRelativeAge(4)).toBe('just now');
    });

    it('shows seconds under a minute', () => {
        expect(formatRelativeAge(5)).toBe('5s ago');
        expect(formatRelativeAge(12)).toBe('12s ago');
        expect(formatRelativeAge(59)).toBe('59s ago');
    });

    it('shows minutes under an hour', () => {
        expect(formatRelativeAge(60)).toBe('1m ago');
        expect(formatRelativeAge(300)).toBe('5m ago');
        expect(formatRelativeAge(3599)).toBe('59m ago');
    });

    it('shows hours, then days', () => {
        expect(formatRelativeAge(7200)).toBe('2h ago');
        expect(formatRelativeAge(90000)).toBe('1d ago');
    });

    it('clamps negative ages and handles unknown ages', () => {
        expect(formatRelativeAge(-3)).toBe('just now');
        expect(formatRelativeAge(Number.POSITIVE_INFINITY)).toBe('unknown');
    });
});
