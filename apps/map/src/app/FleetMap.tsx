import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { Map as MlMap, Marker } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { Badge, Box, Group, Paper, Stack, Text, Title } from '@mantine/core';
import {
    getVehiclePositions, mockDrivers, mockVehicles, type VehiclePosition,
} from '@fleet-tracker-web/data-access';
// Built bundles can't find MapLibre's worker next to its own module, so Vite emits it as an
// asset. Resolve it against this module (:5202), not staff-host's page (:5200).
maplibregl.setWorkerUrl(new URL(workerUrl, import.meta.url).href);

const name = (list: { id: string; name: string }[], id?: string) =>
    list.find((x) => x.id === id)?.name ?? '—';

export function FleetMap() {
    const container = useRef<HTMLDivElement>(null);
    const map = useRef<MlMap | null>(null);
    const markers = useRef<Record<string, Marker>>({});
    const [positions, setPositions] = useState<VehiclePosition[]>([]);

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

    // poll mock positions (SSE later)
    useEffect(() => {
        const load = () => getVehiclePositions().then(setPositions);
        load();
        const id = setInterval(load, 5000);
        return () => clearInterval(id);
    }, []);

    // sync markers
    useEffect(() => {
        if (!map.current) return;
        for (const p of positions) {
            const existing = markers.current[p.vehicleId];
            if (existing) {
                existing.setLngLat([p.lng, p.lat]);
            } else {
                markers.current[p.vehicleId] = new maplibregl.Marker({ color: '#4c6ef5' })
                    .setLngLat([p.lng, p.lat])
                    .setPopup(new maplibregl.Popup({ offset: 24 }).setText(
                        `${name(mockVehicles, p.vehicleId)} · ${name(mockDrivers, p.driverId)}`,
                    ))
                    .addTo(map.current);
            }
        }
    }, [positions]);

    const flyTo = (p: VehiclePosition) =>
        map.current?.flyTo({ center: [p.lng, p.lat], zoom: 14 });

    return (
        <Group align="stretch" gap="md" wrap="nowrap" p="md">
            <Paper withBorder p="md" w={280}>
                <Title order={4} mb="sm">Active vehicles</Title>
                <Stack gap="xs">
                    {positions.map((p) => (
                        <Paper key={p.vehicleId} withBorder p="xs" style={{ cursor: 'pointer' }} onClick={() => flyTo(p)}>
                            <Group justify="space-between">
                                <Text fw={600} size="sm">{name(mockVehicles, p.vehicleId)}</Text>
                                <Badge size="xs" variant="light" color="green">live</Badge>
                            </Group>
                            <Text size="xs" c="dimmed">{name(mockDrivers, p.driverId)}</Text>
                        </Paper>
                    ))}
                </Stack>
            </Paper>
            <Box ref={container} style={{ flex: 1, height: 'calc(100vh - 120px)', borderRadius: 8, overflow: 'hidden' }} />
        </Group>
    );
}