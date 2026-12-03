import { useState } from 'react';
import { Alert, Button, Group, Loader, Paper, Table, Text } from '@mantine/core';
import type { Shipment } from '@fleet-tracker-web/data-access';
import { AssignDrawer } from './AssignDrawer';

interface Props {
    rows: Shipment[] | null;
    error: string | null;
    onRetry: () => void;
    onChanged: () => void;
}

export function QueuePage({ rows, error, onRetry, onChanged }: Props) {
    const [selected, setSelected] = useState<Shipment | null>(null);

    if (error) {
        return (
            <Alert color="red" title="Couldn't load shipments">
                <Group justify="space-between">
                    <Text size="sm">{error}</Text>
                    <Button size="xs" variant="light" onClick={onRetry}>Retry</Button>
                </Group>
            </Alert>
        );
    }
    if (!rows) return <Group justify="center" p="xl"><Loader /></Group>;
    if (rows.length === 0) return <Text c="dimmed" p="xl">No unassigned shipments right now.</Text>;

    return (
        <Paper withBorder p="md">
            <Table striped highlightOnHover verticalSpacing="sm">
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>ID</Table.Th>
                        <Table.Th>Pickup</Table.Th>
                        <Table.Th>Drop-off</Table.Th>
                        <Table.Th>Window (ET)</Table.Th>
                        <Table.Th>Notes</Table.Th>
                        <Table.Th />
                    </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                    {rows.map((s) => (
                        <Table.Tr key={s.id}>
                            <Table.Td fw={600}>{s.id}</Table.Td>
                            <Table.Td>{s.pickupArea}</Table.Td>
                            <Table.Td>{s.dropoffArea}</Table.Td>
                            <Table.Td>{s.windowStart}–{s.windowEnd}</Table.Td>
                            <Table.Td c="dimmed">{s.notes ?? '—'}</Table.Td>
                            <Table.Td>
                                <Button size="xs" onClick={() => setSelected(s)}>Assign</Button>
                            </Table.Td>
                        </Table.Tr>
                    ))}
                </Table.Tbody>
            </Table>
            <AssignDrawer shipment={selected} onClose={() => setSelected(null)} onAssigned={onChanged} />
        </Paper>
    );
}