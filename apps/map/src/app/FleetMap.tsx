import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { Map as MlMap, Marker } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { Box, Group } from '@mantine/core';
import {
    isPositionStale, mockDrivers, mockVehicles, useVehiclePositions,
} from '@fleet-tracker-web/data-access';
import { VehicleList } from './VehicleList';
import { useNow } from './useNow';
// Built bundles can't find MapLibre's worker next to its own module, so Vite emits it as an
// asset. Resolve it against this module (:5202), not staff-host's page (:5200).
maplibregl.setWorkerUrl(new URL(workerUrl, import.meta.url).href);

const name = (list: { id: string; name: string }[], id?: string) =>
    list.find((x) => x.id === id)?.name ?? '—';

export function FleetMap() {
    const container = useRef<HTMLDivElement>(null);
    const map = useRef<MlMap | null>(null);
    const markers = useRef<Record<string, Marker>>({});
    const { data: positions = [], isPending, error } = useVehiclePositions();
    const now = useNow();
    const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

    // init map once
    useEffect(() => {
        if (!container.current || map.current) return;
        map.current = new maplibregl.Map({
            container: container.current,
            style: 'https://tiles.openfreemap.org/styles/liberty',
            center: [-84.388, 33.78],
            zoom: 11,
        });
        map.current.addControl(new maplibregl.NavigationControl(), 'top-right');
        return () => { map.current?.remove(); map.current = null; };
    }, []);

    // sync markers
    useEffect(() => {
        if (!map.current) return;
        for (const p of positions) {
            const stale = isPositionStale(p.observedAt, now);
            const existing = markers.current[p.vehicleId];
            if (existing) {
                existing.setLngLat([p.position.lng, p.position.lat]);
                existing.getElement().style.opacity = stale ? '0.6' : '1';
            } else {
                markers.current[p.vehicleId] = new maplibregl.Marker({ color: stale ? '#868e96' : '#4c6ef5' })
                    .setLngLat([p.position.lng, p.position.lat])
                    .setPopup(new maplibregl.Popup({ offset: 24 }).setText(
                        `${name(mockVehicles, p.vehicleId)} · ${name(mockDrivers, p.driverId)}`,
                    ))
                    .addTo(map.current);
            }
        }
    }, [positions, now]);

    const selectVehicle = (vehicleId: string) => {
        setSelectedVehicleId(vehicleId);
        const p = positions.find((x) => x.vehicleId === vehicleId);
        if (p) map.current?.flyTo({ center: [p.position.lng, p.position.lat], zoom: 14 });
    };

    return (
        <Group align="stretch" gap="md" wrap="nowrap" p="md">
            <VehicleList
                positions={positions}
                now={now}
                isLoading={isPending}
                error={error}
                selectedVehicleId={selectedVehicleId}
                onSelect={selectVehicle}
            />
            <Box ref={container} style={{ flex: 1, height: 'calc(100vh - 120px)', borderRadius: 8, overflow: 'hidden' }} />
        </Group>
    );
}
