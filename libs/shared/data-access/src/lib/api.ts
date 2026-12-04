/// <reference types="vite/client" />
import type { Driver, Shipment, ShipmentStatus, Vehicle, AssignmentRequest } from './types.js';

const BASE = import.meta.env.VITE_API_BASE_URL ?? '';
// Local demo only: Bearer <persona uuid>. Replaced by the FusionAuth access token later.
const DEV_BEARER = import.meta.env.VITE_DEV_BEARER as string | undefined;

type List<T> = { items: T[] };

async function http<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${BASE}${path}`, {
        ...init,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            ...(DEV_BEARER ? { Authorization: `Bearer ${DEV_BEARER}` } : {}),
            ...init?.headers,
        },
    });
    if (!res.ok) {
        const problem = (await res.json().catch(() => null)) as { detail?: string } | null;
        const detail = problem?.detail ?? `HTTP ${res.status} on ${path}`;
        throw new Error(res.status === 409 ? `CONFLICT: ${detail}` : detail);
    }
    return res.json() as Promise<T>;
}

export async function getShipments(status?: ShipmentStatus): Promise<Shipment[]> {
    if (!status) {
        const all = await Promise.all(
            (['unassigned', 'assigned', 'en_route'] as const).map((s) => getShipments(s)),
        );
        return all.flat();
    }
    return (await http<List<Shipment>>(`/v1/shipments?status=${status}`)).items;
}

export const getDrivers = async () => (await http<List<Driver>>('/v1/drivers')).items;
export const getVehicles = async () => (await http<List<Vehicle>>('/v1/vehicles')).items;

export function assignShipment({ shipmentId, ...body }: AssignmentRequest): Promise<Shipment> {
    return http<Shipment>(`/v1/shipments/${encodeURIComponent(shipmentId)}/assignment`, {
        method: 'POST',
        body: JSON.stringify(body),
    });
}