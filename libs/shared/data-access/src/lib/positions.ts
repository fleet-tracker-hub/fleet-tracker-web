import { useQuery } from '@tanstack/react-query';
import { getVehiclePositions } from './mocks.js';

export const vehiclePositionsKey = ['vehicle-positions'] as const;

/** Polls vehicle positions. Same 5s cadence FleetMap used before. */
export function useVehiclePositions(refetchIntervalMs = 5000) {
    return useQuery({
        queryKey: vehiclePositionsKey,
        queryFn: getVehiclePositions,
        refetchInterval: refetchIntervalMs,
    });
}
