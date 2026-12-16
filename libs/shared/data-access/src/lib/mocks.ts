import type { Address, Driver, Shipment, Vehicle, AssignmentRequest } from './types.js';

// Example data only — not real addresses or people.
const addr = (line1: string, city: string, postalCode: string): Address => ({
  line1, city, state: 'GA', postalCode,
});

const seed: Array<[string, Address, string, Address, string, string, string, string?]> = [
  ['PL-1042', addr('100 Peachtree St NW', 'Atlanta', '30303'), 'Downtown', addr('3500 Peachtree Rd NE', 'Atlanta', '30326'), 'Buckhead', '09:00', '11:00', 'Fragile'],
  ['PL-1043', addr('675 Ponce de Leon Ave NE', 'Atlanta', '30308'), 'Midtown', addr('1 Galleria Pkwy SE', 'Atlanta', '30339'), 'Cumberland', '09:30', '12:00'],
  ['PL-1044', addr('200 Edgewood Ave SE', 'Atlanta', '30303'), 'Old Fourth Ward', addr('2400 Pleasant Hill Rd', 'Duluth', '30096'), 'Duluth', '10:00', '13:00', 'Loading dock in back'],
  ['PL-1045', addr('1380 Atlantic Dr NW', 'Atlanta', '30363'), 'Atlantic Station', addr('4400 Ashford Dunwoody Rd', 'Dunwoody', '30346'), 'Perimeter', '10:00', '12:00'],
  ['PL-1046', addr('99 Krog St NE', 'Atlanta', '30307'), 'Inman Park', addr('1000 Cobb Pl Blvd', 'Kennesaw', '30144'), 'Kennesaw', '11:00', '14:00'],
  ['PL-1047', addr('3393 Peachtree Rd NE', 'Atlanta', '30326'), 'Buckhead', addr('6000 N Terminal Pkwy', 'Atlanta', '30320'), 'Airport', '11:30', '13:30', 'Signature required'],
  ['PL-1048', addr('1050 Howell Mill Rd NW', 'Atlanta', '30318'), 'West Midtown', addr('2100 Pleasant Hill Rd', 'Duluth', '30096'), 'Duluth', '12:00', '15:00'],
  ['PL-1049', addr('25 Park Pl NE', 'Atlanta', '30303'), 'Downtown', addr('1 Decatur Sq', 'Decatur', '30030'), 'Decatur', '12:30', '14:00'],
  ['PL-1050', addr('710 Peachtree St NE', 'Atlanta', '30308'), 'Midtown', addr('5900 N Point Pkwy', 'Alpharetta', '30022'), 'Alpharetta', '13:00', '16:00'],
  ['PL-1051', addr('1 Hartsfield Ctr Pkwy', 'Atlanta', '30354'), 'Airport', addr('200 Cobb Pkwy N', 'Marietta', '30062'), 'Marietta', '13:30', '16:30', 'Two boxes'],
  ['PL-1052', addr('1000 Piedmont Ave NE', 'Atlanta', '30309'), 'Midtown', addr('3000 Old Alabama Rd', 'Alpharetta', '30022'), 'Alpharetta', '14:00', '17:00'],
  ['PL-1053', addr('560 Dutch Valley Rd NE', 'Atlanta', '30324'), 'Morningside', addr('1500 Pleasant Hill Rd', 'Lawrenceville', '30044'), 'Lawrenceville', '15:00', '18:00'],
];

export const mockShipments: Shipment[] = seed.map(
  ([id, pickupAddress, pickupArea, dropoffAddress, dropoffArea, windowStart, windowEnd, notes]) => ({
    id, pickupAddress, pickupArea, dropoffAddress, dropoffArea, windowStart, windowEnd, notes,
    status: 'unassigned',
  }),
);

export const mockDrivers: Driver[] = [
  { id: 'D-01', name: 'Driver A (example)', available: true },
  { id: 'D-02', name: 'Driver B (example)', available: true },
  { id: 'D-03', name: 'Driver C (example)', available: false },
  { id: 'D-04', name: 'Driver D (example)', available: true },
  { id: 'D-05', name: 'Driver E (example)', available: true },
];

export const mockVehicles: Vehicle[] = [
  { id: 'V-01', name: 'Van 1', kind: 'van', available: true },
  { id: 'V-02', name: 'Sprinter 1', kind: 'sprinter', available: true },
  { id: 'V-03', name: 'Cargo 1', kind: 'cargo', available: false },
  { id: 'V-04', name: 'Van 2', kind: 'van', available: true },
];

// Simple async fakes; swap for real fetch + TanStack Query later.
const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));
let shipments = structuredClone(mockShipments);

export async function getShipments(status?: Shipment['status']): Promise<Shipment[]> {
  await delay();
  return status ? shipments.filter((s) => s.status === status) : shipments;
}

export async function getDrivers(): Promise<Driver[]> {
  await delay();
  return mockDrivers;
}

export async function getVehicles(): Promise<Vehicle[]> {
  await delay();
  return mockVehicles;
}

export async function assignShipment(req: AssignmentRequest): Promise<Shipment> {
  await delay();
  const s = shipments.find((x) => x.id === req.shipmentId);
  if (!s) throw new Error('Shipment not found');
  if (s.status !== 'unassigned') throw new Error('CONFLICT: already assigned');
  const updated: Shipment = { ...s, status: 'assigned', assignedDriverId: req.driverId, assignedVehicleId: req.vehicleId };
  shipments = shipments.map((x) => (x.id === s.id ? updated : x));
  return updated;
}

/** FL-2 position snapshot: GET /v1/vehicles/{vehicleId}/position (api-spec examples). */
export interface VehiclePosition {
  vehicleId: string;
  shipmentId?: string;
  position: {
    lat: number;
    lng: number;
    headingDegrees: number;
    speedMps: number;
  };
  observedAt: string; // ISO: when the vehicle reported this position
  feedTime: string; // ISO: when the feed published it
  ingestedAt: string; // ISO: when our backend stored it
  source: string;
  stale: boolean; // server's flag; the UI can also compute its own from observedAt
  staleAfterSeconds: number;
  staleReason?: string; // e.g. OBSERVATION_OLDER_THAN_THRESHOLD
  /** Mock-only extra (not in the FL-2 example) so the map list can show the driver name. */
  driverId?: string;
}

const secondsAgo = (s: number) => new Date(Date.now() - s * 1000).toISOString();

function snapshot(
    vehicleId: string,
    driverId: string,
    shipmentId: string,
    lat: number,
    lng: number,
    ageSeconds = 5,
): VehiclePosition {
  const stale = ageSeconds > 120;
  return {
    vehicleId,
    driverId,
    shipmentId,
    position: { lat, lng, headingDegrees: 90, speedMps: stale ? 0 : 6 },
    observedAt: secondsAgo(ageSeconds),
    feedTime: secondsAgo(ageSeconds - 1 > 0 ? ageSeconds - 1 : 0),
    ingestedAt: secondsAgo(Math.max(ageSeconds - 2, 0)),
    source: 'mock',
    stale,
    staleAfterSeconds: 120,
    ...(stale ? { staleReason: 'OBSERVATION_OLDER_THAN_THRESHOLD' } : {}),
  };
}

export const mockPositions: VehiclePosition[] = [
  snapshot('V-01', 'D-01', 'PL-1042', 33.7537, -84.3863),
  snapshot('V-02', 'D-02', 'PL-1043', 33.847, -84.363),
  // Silent for 5 minutes, so PR 2 has a stale vehicle to show.
  snapshot('V-04', 'D-04', 'PL-1044', 33.782, -84.411, 300),
];

const staleSince = new Map<string, string>();

export async function getVehiclePositions(): Promise<VehiclePosition[]> {
  await delay();
  // TODO: when the fleet list endpoint exists, replace the body with a real fetch.
  return mockPositions.map((p) => {
    if (p.stale) {
      // A silent vehicle keeps its last observation time.
      const observedAt = staleSince.get(p.vehicleId) ?? p.observedAt;
      staleSince.set(p.vehicleId, observedAt);
      return { ...p, observedAt };
    }
    // jitter so markers move on refresh
    return {
      ...p,
      position: {
        ...p.position,
        lat: p.position.lat + (Math.random() - 0.5) * 0.01,
        lng: p.position.lng + (Math.random() - 0.5) * 0.01,
      },
      observedAt: secondsAgo(5),
      feedTime: secondsAgo(6),
      ingestedAt: secondsAgo(4),
    };
  });
}
