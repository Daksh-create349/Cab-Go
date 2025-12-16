export interface Coordinates {
  lat: number;
  lng: number;
}

export enum AppState {
  WELCOME = 'WELCOME',
  AUTH = 'AUTH',
  IDLE = 'IDLE',
  REQUESTING_PERMISSION = 'REQUESTING_PERMISSION',
  LOCATING = 'LOCATING',
  ACTIVE = 'ACTIVE',
  ERROR = 'ERROR',
}

export interface LocationError {
  code: number;
  message: string;
}

// New Types
export interface Place {
  display_name: string;
  lat: number;
  lng: number;
  type?: string;
}

export interface RouteDetails {
  coordinates: [number, number][]; // [lat, lng]
  distance: number; // meters
  duration: number; // seconds
}

export interface CabOption {
  id: string;
  type: 'auto' | 'mini' | 'sedan';
  name: string;
  price: number;
  eta: number; // minutes to arrive
  capacity: number;
  description: string;
}

export interface SimulatedVehicle {
  id: string;
  type: 'auto' | 'mini' | 'sedan';
  lat: number;
  lng: number;
  heading: number; // 0-360
  speed: number;
}

export interface DriverDetails {
  id: string;
  name: string;
  rating: number;
  carModel: string;
  plateNumber: string;
  phoneNumber: string;
  photoUrl?: string; // Optional
  otp: string;
  vehicleType: 'auto' | 'mini' | 'sedan';
}

export type BookingStep = 'SELECT_PICKUP' | 'SELECT_DROP' | 'ROUTE_PREVIEW' | 'RIDE_CONFIRMED';