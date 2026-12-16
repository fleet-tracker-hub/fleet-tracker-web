import { act, renderHook } from '@testing-library/react';
// import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useNow } from './useNow';

describe('useNow', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('ticks every second', () => {
        const start = Date.now();
        const { result } = renderHook(() => useNow());
        expect(result.current).toBe(start);
        act(() => vi.advanceTimersByTime(3000));
        expect(result.current).toBe(start + 3000);
    });
});
