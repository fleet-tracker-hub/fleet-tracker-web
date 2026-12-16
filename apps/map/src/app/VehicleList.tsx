import { Badge, Group, Paper, Stack, Text, Title, UnstyledButton } from '@mantine/core';
import {
    formatRelativeAge,
    isPositionStale,
    mockDrivers,
    mockVehicles,
    positionAgeSeconds,
    type VehiclePosition,
} from '@fleet-tracker-web/data-access';

const nameOf = (list: { id: string; name: string }[], id?: string) =>
    list.find((x) => x.id === id)?.name;

export interface VehicleListProps {
    positions: VehiclePosition[];
    /** Current time in ms. Pass it in so the ages re-render every second and tests can fix it. */
    now: number;
    isLoading?: boolean;
    error?: unknown;
    selectedVehicleId?: string | null;
    /** Called with the vehicle id when a row is activated (click, Enter or Space). */
    onSelect?: (vehicleId: string) => void;
}

export function VehicleList({
                                positions,
                                now,
                                isLoading = false,
                                error,
                                selectedVehicleId = null,
                                onSelect,
                            }: VehicleListProps) {
    return (
        <Paper withBorder p="md" w={300} component="section" aria-labelledby="vehicle-list-title">
            <Title order={4} mb="sm" id="vehicle-list-title">
                Vehicles
            </Title>

            {error ? (
                <Text role="alert" size="sm" c="red">
                    Could not load vehicle positions.
                </Text>
            ) : isLoading ? (
                <Text size="sm" c="dimmed">
                    Loading vehicles…
                </Text>
            ) : positions.length === 0 ? (
                <Text size="sm" c="dimmed">
                    No vehicles reporting.
                </Text>
            ) : (
                <Stack
                    component="ul"
                    role="list"
                    gap="xs"
                    aria-label="Vehicle list"
                    style={{ listStyle: 'none', margin: 0, padding: 0 }}
                >
                    {positions.map((p) => {
                        const age = positionAgeSeconds(p.observedAt, now);
                        const stale = isPositionStale(p.observedAt, now);
                        const label = nameOf(mockVehicles, p.vehicleId) ?? p.vehicleId;
                        const driver = p.driverId ? (nameOf(mockDrivers, p.driverId) ?? p.driverId) : undefined;
                        const selected = p.vehicleId === selectedVehicleId;

                        return (
                            <li key={p.vehicleId}>
                                <UnstyledButton
                                    onClick={() => onSelect?.(p.vehicleId)}
                                    aria-pressed={selected}
                                    w="100%"
                                    p="xs"
                                    style={{
                                        display: 'block',
                                        border: `1px solid ${selected ? 'var(--mantine-color-indigo-5)' : 'var(--mantine-color-gray-3)'}`,
                                        borderRadius: 'var(--mantine-radius-sm)',
                                    }}
                                >
                                    <Group justify="space-between" wrap="nowrap">
                                        <Text fw={600} size="sm" span>
                                            {label}{' '}
                                            <Text span size="xs" c="dimmed">
                                                {p.vehicleId}
                                            </Text>
                                        </Text>
                                        <Badge size="xs" variant="light" color={stale ? 'orange' : 'green'}>
                                            {stale ? 'Stale' : 'Live'}
                                        </Badge>
                                    </Group>
                                    {driver && (
                                        <Text component="span" display="block" size="xs" c="dimmed">
                                            {driver}
                                        </Text>
                                    )}
                                    <Text component="span" display="block" size="xs">
                                        Last seen {formatRelativeAge(age)}
                                    </Text>
                                </UnstyledButton>
                            </li>
                        );
                    })}
                </Stack>
            )}
        </Paper>
    );
}
