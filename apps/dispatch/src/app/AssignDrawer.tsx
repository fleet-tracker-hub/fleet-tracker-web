import { useEffect, useState } from 'react';
import { Button, Drawer, Select, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
    assignShipment, getDrivers, getVehicles,
    type Driver, type Shipment, type Vehicle,
} from '@fleet-tracker-web/data-access';

interface Props {
    shipment: Shipment | null;
    onClose: () => void;
    onAssigned: () => void;
}

export function AssignDrawer({ shipment, onClose, onAssigned }: Props) {
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [driverId, setDriverId] = useState<string | null>(null);
    const [vehicleId, setVehicleId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!shipment) return;
        setDriverId(null);
        setVehicleId(null);
        getDrivers().then(setDrivers);
        getVehicles().then(setVehicles);
    }, [shipment]);

    async function submit() {
        if (!shipment || !driverId || !vehicleId) return;
        setSaving(true);
        try {
            await assignShipment({ shipmentId: shipment.id, driverId, vehicleId });
            notifications.show({ color: 'green', title: 'Assigned', message: `${shipment.id} is assigned.` });
            onAssigned();
            onClose();
        } catch (e) {
            const conflict = String(e).includes('CONFLICT');
            notifications.show({
                color: conflict ? 'yellow' : 'red',
                title: conflict ? 'Already assigned' : 'Assignment failed',
                message: conflict ? 'Someone else assigned this shipment. The queue has been refreshed.' : String(e),
            });
            if (conflict) { onAssigned(); onClose(); }
        } finally {
            setSaving(false);
        }
    }

    return (
        <Drawer opened={!!shipment} onClose={onClose} position="right" title={`Assign ${shipment?.id ?? ''}`}>
            {shipment && (
                <Stack>
                    <Text size="sm">
                        {shipment.pickupArea} → {shipment.dropoffArea}, {shipment.windowStart}–{shipment.windowEnd} ET
                    </Text>
                    {shipment.notes && <Text size="sm" c="dimmed">Notes: {shipment.notes}</Text>}
                    <Select
                        label="Driver"
                        placeholder="Pick a driver"
                        data={drivers.map((d) => ({ value: d.id, label: d.name, disabled: !d.available }))}
                        value={driverId}
                        onChange={setDriverId}
                    />
                    <Select
                        label="Vehicle"
                        placeholder="Pick a vehicle"
                        data={vehicles.map((v) => ({ value: v.id, label: `${v.name} (${v.kind})`, disabled: !v.available }))}
                        value={vehicleId}
                        onChange={setVehicleId}
                    />
                    <Button onClick={submit} loading={saving} disabled={!driverId || !vehicleId}>
                        Assign shipment
                    </Button>
                </Stack>
            )}
        </Drawer>
    );
}