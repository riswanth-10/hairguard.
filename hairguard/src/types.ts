export type PageRoute =
  | 'home'
  | 'features'
  | 'dashboard'
  | 'shop'
  | 'about'
  | 'feedback'
  | 'admin'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'safety';

export type HelmetTier = 'basic' | 'smart' | 'premium';
export type HelmetSize = 'XS' | 'S' | 'M' | 'L' | 'XL';
export type HelmetFit = 'men' | 'women';

export interface Product {
  id: string;
  slug: string;
  name: string;
  tier: HelmetTier;
  price: number;
  tagline: string;
  description: string;
  imageUrl: string;
  stock: number;
  active: boolean;
  features: string[];
  updatedAt?: unknown;
}

export interface CartItem {
  productId: string;
  name: string;
  tier: HelmetTier;
  price: number;
  imageUrl: string;
  size: HelmetSize;
  fit: HelmetFit;
  quantity: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Order {
  id?: string;
  userId: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  postalCode: string;
  items: CartItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type GenderOption = 'prefer_not_to_say' | 'male' | 'female' | 'non_binary';

export interface FeedbackEntry {
  id?: string;
  userId: string;
  name: string;
  gender?: GenderOption;
  helmetComfortRating: number;
  hairComfortRating: number;
  suggestions: string;
  createdAt?: unknown;
  isDemo?: boolean;
}

export interface UserPrivateProfile {
  userId: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelation: string;
  preferredFit?: HelmetFit;
  preferredSize?: HelmetSize;
  updatedAt?: unknown;
}

export interface Inquiry {
  id?: string;
  userId: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt?: unknown;
}

export type BleConnectionMode = 'simulated' | 'ble_connecting' | 'ble_connected' | 'disconnected';
export type AccidentAlertState = 'nominal' | 'countdown' | 'dispatched' | 'cancelled';

export interface TelemetryPoint {
  time: string;
  temperature: number;
  humidity: number;
}

export interface TelemetrySnapshot {
  temperatureC: number;
  humidityPct: number;
  batteryPct: number;
  accelG: number;
  tiltDeg: number;
  airflowLpm: number;
  motionStatus: string;
  ledMode: 'off' | 'steady' | 'brake_pulse' | 'hazard';
  timestamp: string;
}
