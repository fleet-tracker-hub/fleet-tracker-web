import { Badge, Group, Loader, Paper, Table, Text } from '@mantine/core';
import { mockDrivers, mockVehicles, type Shipment } from '@fleet-tracker-web/data-access';

interface Props {
    rows: Shipment[] | null;
    error: string | null;
    onRetry: () => void;
}

const name = <T extends { id: string; name: string }>(list: T[], id?: string) =>
    list.find((x) => x.id === id)?.name ?? '—';

export function AssignedPage({ rows, error }: Props) {
    if (error) return <Text c="red">Couldn't load shipments.</Text>;
    if (!rows) return <Group justify="center" p="xl"><Loader /></Group>;
    if (rows.length === 0) return <Text c="dimmed" p="xl">Nothing assigned yet.</Text>;

    return (
        <Paper withBorder p="md">
            <Table striped verticalSpacing="sm">
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>ID</Table.Th>
                        <Table.Th>Route</Table.Th>
                        <Table.Th>Window (ET)</Table.Th>
                        <Table.Th>Driver</Table.Th>
                        <Table.Th>Vehicle</Table.Th>
                        <Table.Th>Status</Table.Th>
                    </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                    {rows.map((s) => (
                        <Table.Tr key={s.id}>
                            <Table.Td fw={600}>{s.id}</Table.Td>
                            <Table.Td>{s.pickupArea} → {s.dropoffArea}</Table.Td>
                            <Table.Td>{s.windowStart}–{s.windowEnd}</Table.Td>
                            <Table.Td>{name(mockDrivers, s.assignedDriverId)}</Table.Td>
                            <Table.Td>{name(mockVehicles, s.assignedVehicleId)}</Table.Td>
                            <Table.Td>
                                <Badge color={s.status === 'en_route' ? 'blue' : 'green'} variant="light">
                                    {s.status.replace('_', ' ')}
                                </Badge>
                            </Table.Td>
                        </Table.Tr>
                    ))}
                </Table.Tbody>
            </Table>
        </Paper>
    );
}