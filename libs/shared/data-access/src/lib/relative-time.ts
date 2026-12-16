/**
 * Formats an age in seconds as a short relative time: "just now", "12s ago", "5m ago", "2h ago".
 * Pure, so it can be tested without React.
 */
export function formatRelativeAge(ageSeconds: number): string {
    if (!Number.isFinite(ageSeconds)) return 'unknown';
    const s = Math.max(0, Math.floor(ageSeconds));
    if (s < 5) return 'just now';
    if (s < 60) return `${s}s ago`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
}
