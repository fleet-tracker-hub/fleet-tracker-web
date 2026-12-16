import { MantineProvider } from '@mantine/core';
import { fireEvent, render, screen, within } from '@testing-library/react';
import type { VehiclePosition } from '@fleet-tracker-web/data-access';
import { VehicleList } from './VehicleList';

const NOW = Date.parse('2026-12-16T15:00:00.000Z');
const ago = (s: number) => new Date(NOW - s * 1000).toISOString();

function position(vehicleId: string, ageSeconds: number, driverId?: string): VehiclePosition {
    return {
        vehicleId,
        driverId,
        position: { lat: 33.75, lng: -84.39, headingDegrees: 90, speedMps: 5 },
        observedAt: ago(ageSeconds),
        feedTime: ago(ageSeconds),
        ingestedAt: ago(ageSeconds),
        source: 'mock',
        stale: ageSeconds > 120,
        staleAfterSeconds: 120,
    };
}

function renderList(props: Partial<React.ComponentProps<typeof VehicleList>> = {}) {
    return render(
        <MantineProvider>
            <VehicleList positions={[]} now={NOW} {...props} />
        </MantineProvider>,
    );
}

const rowFor = (text: string) => screen.getByRole('button', { name: new RegExp(text) });

describe('VehicleList', () => {
    it('renders an accessible list with one item per vehicle', () => {
        renderList({ positions: [position('V-01', 5, 'D-01'), position('V-04', 300, 'D-04')] });
        const list = screen.getByRole('list', { name: 'Vehicle list' });
        expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    });

    it('shows the vehicle label, id and driver', () => {
        renderList({ positions: [position('V-01', 5, 'D-01')] });
        const row = rowFor('Van 1');
        expect(row.textContent).toContain('V-01');
        expect(row.textContent).toContain('Driver A (example)');
    });

    it('shows the relative last-seen age', () => {
        renderList({ positions: [position('V-01', 12)] });
        expect(rowFor('Van 1').textContent).toContain('Last seen 12s ago');
    });

    it('updates the age when now moves on', () => {
        const positions = [position('V-01', 12)];
        const { rerender } = renderList({ positions });
        rerender(
            <MantineProvider>
                <VehicleList positions={positions} now={NOW + 30_000} />
            </MantineProvider>,
        );
        expect(rowFor('Van 1').textContent).toContain('Last seen 42s ago');
    });

    it('shows a Stale badge for a vehicle silent for more than 120s, and Live otherwise', () => {
        renderList({ positions: [position('V-01', 30), position('V-04', 300)] });
        expect(rowFor('Van 1').textContent).toContain('Live');
        expect(rowFor('Van 1').textContent).not.toContain('Stale');
        expect(rowFor('Van 2').textContent).toContain('Stale');
        expect(rowFor('Van 2').textContent).toContain('Last seen 5m ago');
    });

    it('is not stale at exactly 120s', () => {
        renderList({ positions: [position('V-01', 120)] });
        expect(rowFor('Van 1').textContent).toContain('Live');
    });

    it('calls onSelect with the vehicle id when a row is activated', () => {
        const onSelect = vi.fn();
        renderList({ positions: [position('V-01', 5), position('V-04', 300)], onSelect });
        fireEvent.click(rowFor('Van 2'));
        expect(onSelect).toHaveBeenCalledWith('V-04');

        // A real <button> turns Enter/Space into a click, so a click event covers keyboard use.
        rowFor('Van 1').focus();
        expect(document.activeElement).toBe(rowFor('Van 1'));
        fireEvent.click(rowFor('Van 1'));
        expect(onSelect).toHaveBeenCalledWith('V-01');
    });

    it('marks the selected row as pressed', () => {
        renderList({ positions: [position('V-01', 5), position('V-04', 300)], selectedVehicleId: 'V-04' });
        expect(rowFor('Van 2').getAttribute('aria-pressed')).toBe('true');
        expect(rowFor('Van 1').getAttribute('aria-pressed')).toBe('false');
    });

    it('shows loading, error and empty states', () => {
        const { rerender } = renderList({ isLoading: true });
        expect(screen.getByText('Loading vehicles…')).toBeTruthy();

        rerender(
            <MantineProvider>
                <VehicleList positions={[]} now={NOW} error={new Error('boom')} />
            </MantineProvider>,
        );
        expect(screen.getByRole('alert').textContent).toContain('Could not load vehicle positions.');

        rerender(
            <MantineProvider>
                <VehicleList positions={[]} now={NOW} />
            </MantineProvider>,
        );
        expect(screen.getByText('No vehicles reporting.')).toBeTruthy();
    });
});
