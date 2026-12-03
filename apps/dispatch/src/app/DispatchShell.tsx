import { useCallback, useEffect, useState } from 'react';
import { Tabs } from '@mantine/core';
import { getShipments, type Shipment } from '@fleet-tracker-web/data-access';
import { QueuePage } from './QueuePage';
import { AssignedPage } from './AssignedPage';

export function DispatchShell() {
    const [shipments, setShipments] = useState<Shipment[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(() => {
        setError(null);
        getShipments().then(setShipments).catch((e) => setError(String(e)));
    }, []);

    useEffect(load, [load]);

    const queue = shipments?.filter((s) => s.status === 'unassigned') ?? null;
    const assigned = shipments?.filter((s) => s.status !== 'unassigned') ?? null;

    return (
        <Tabs defaultValue="queue">
            <Tabs.List mb="md">
                <Tabs.Tab value="queue">Queue {queue ? `(${queue.length})` : ''}</Tabs.Tab>
                <Tabs.Tab value="assigned">Assigned {assigned ? `(${assigned.length})` : ''}</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="queue">
                <QueuePage rows={queue} error={error} onRetry={load} onChanged={load} />
            </Tabs.Panel>
            <Tabs.Panel value="assigned">
                <AssignedPage rows={assigned} error={error} onRetry={load} />
            </Tabs.Panel>
        </Tabs>
    );
}