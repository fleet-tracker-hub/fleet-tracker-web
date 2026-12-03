import { useEffect, useState } from 'react';
import { Badge, Button, Group, Loader, Paper, Table, Text, Title } from '@mantine/core';
import { getShipments, type Shipment } from '@fleet-tracker-web/data-access';

export function QueuePage() {
    const [rows, setRows] = useState<Shipment[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        getShipments('unassigned').then(setRows).catch((e) => setError(String(e)));
    }, []);

    if (error) return <Text c="red">Couldn't load shipments: {error}</Text>;
    if (!rows) return <Group justify="center" p="xl"><Loader /></Group>;
    if (rows.length === 0) return <Text c="dimmed" p="xl">No unassigned shipments right now.</Text>;

    return (
        <Paper withBorder p="md">
            <Group justify="space-between" mb="md">
                <Title order={3}>Unassigned queue</Title>
                <Badge variant="light">{rows.length} waiting</Badge>
            </Group>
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
                                <Button size="xs" disabled>Assign</Button>
                            </Table.Td>
                        </Table.Tr>
                    ))}
                </Table.Tbody>
            </Table>
        </Paper>
    );
}