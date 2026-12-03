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
export interface VehiclePosition {
  vehicleId: string;
  driverId?: string;
  lat: number;
  lng: number;
  updatedAt: string; // ISO
}

export const mockPositions: VehiclePosition[] = [
  { vehicleId: 'V-01', driverId: 'D-01', lat: 33.7537, lng: -84.3863, updatedAt: new Date().toISOString() },
  { vehicleId: 'V-02', driverId: 'D-02', lat: 33.8470, lng: -84.3630, updatedAt: new Date().toISOString() },
  { vehicleId: 'V-04', driverId: 'D-04', lat: 33.7820, lng: -84.4110, updatedAt: new Date().toISOString() },
];

export async function getVehiclePositions(): Promise<VehiclePosition[]> {
  await delay();
  // jitter so markers move on refresh
  return mockPositions.map((p) => ({
    ...p,
    lat: p.lat + (Math.random() - 0.5) * 0.01,
    lng: p.lng + (Math.random() - 0.5) * 0.01,
    updatedAt: new Date().toISOString(),
  }));
}