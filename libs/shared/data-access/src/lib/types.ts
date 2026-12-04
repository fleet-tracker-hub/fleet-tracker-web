export interface Address {
  line1: string;
  city: string;
  state: string;
  postalCode: string;
}

export type ShipmentStatus = 'unassigned' | 'assigned' | 'en_route';

export interface Shipment {
  id: string; // e.g. PL-1042
  pickupAddress: Address;
  pickupArea: string;
  dropoffAddress: Address;
  dropoffArea: string;
  windowStart: string; // HH:mm ET
  windowEnd: string;
  notes?: string | null;
  status: ShipmentStatus;
  assignedDriverId?: string | null;
  assignedVehicleId?: string | null;
}

export interface Driver {
  id: string;
  name: string;
  available: boolean;
}

export type VehicleKind = 'van' | 'sprinter' | 'cargo';

export interface Vehicle {
  id: string;
  name: string;
  kind: VehicleKind;
  available: boolean;
}

export interface AssignmentRequest {
  shipmentId: string;
  driverId: string;
  vehicleId: string;
}
