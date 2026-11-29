import type { FeedbackEntry, HelmetSize, Product } from '../types';

export const HERO_HELMET_IMAGE = '/src/assets/images/hero_hairguard_helmet_1795317430997.jpg';
export const LINER_CUTAWAY_IMAGE = '/src/assets/images/liner_airflow_cutaway_1795317429588.jpg';

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'basic',
    slug: 'hairguard-basic',
    name: 'HAIRGUARD BASIC',
    tier: 'basic',
    price: 3999,
    tagline: 'Essential impact protection with low-friction comfort liner.',
    description:
      'Built around a protective shell architecture targeted for standard safety certification, paired with our removable, washable 3D breathable mesh liner and sculpted internal airflow channels to reduce scalp friction and heat buildup.',
    imageUrl: '/src/assets/images/product_hairguard_basic_1795317430053.jpg',
    stock: 48,
    active: true,
    features: [
      'Certification-target protective outer shell',
      'Removable smooth hair-friendly comfort liner',
      'Multi-channel AirFlow passive ventilation',
      'Ergonomic Men & Women interior crown sizing',
    ],
  },
  {
    id: 'smart',
    slug: 'hairguard-smart',
    name: 'HAIRGUARD SMART',
    tier: 'smart',
    price: 5999,
    tagline: 'Thermal telemetry, rear LED visibility, and Bluetooth Low Energy.',
    description:
      'Adds an integrated ESP32 BLE telemetry controller, real-time interior temperature and humidity monitoring for sweat management, and high-contrast rear LED visibility strips to enhance night-riding presence.',
    imageUrl: '/src/assets/images/product_hairguard_smart_1795317429801.jpg',
    stock: 32,
    active: true,
    features: [
      'Includes all HAIRGUARD BASIC features',
      'Internal temperature & humidity monitoring',
      'Rear LED visibility array with warning modes',
      'ESP32 Bluetooth Low Energy companion sync',
    ],
  },
  {
    id: 'premium',
    slug: 'hairguard-premium',
    name: 'HAIRGUARD PREMIUM',
    tier: 'premium',
    price: 7499,
    tagline: 'Full MPU6050 impact alert readiness, silk-touch liner, extended telemetry.',
    description:
      'Our flagship smart helmet package combining ultra-smooth anti-snag comfort textiles, MPU6050 6-axis motion sensing, configurable emergency contact alert workflows, turn-indicator LED integration readiness, and extended digital telemetry.',
    imageUrl: '/src/assets/images/product_hairguard_premium_1795317430187.jpg',
    stock: 19,
    active: true,
    features: [
      'Includes all HAIRGUARD SMART features',
      'MPU6050 motion & possible accident alert system',
      'Ultra-smooth premium comfort liner textiles',
      'Optional turn-indicator & extended BLE digital suite',
    ],
  },
];

export const SIZE_GUIDE: { size: HelmetSize; rangeCm: string; note: string }[] = [
  { size: 'XS', rangeCm: '53–54 cm', note: 'Compact crown fit' },
  { size: 'S', rangeCm: '55–56 cm', note: 'Snug urban fit' },
  { size: 'M', rangeCm: '57–58 cm', note: 'Balanced everyday fit' },
  { size: 'L', rangeCm: '59–60 cm', note: 'Relaxed crown clearance' },
  { size: 'XL', rangeCm: '61–62 cm', note: 'Generous volume clearance' },
];

export const COMPARISON_ROWS: {
  feature: string;
  basic: string;
  smart: string;
  premium: string;
}[] = [
  {
    feature: 'Protective Shell Architecture (Certification Target)',
    basic: 'Standard polycarbonate',
    smart: 'Composite reinforced',
    premium: 'Carbon-trimmed composite',
  },
  {
    feature: 'HairGuard Removable Washable Liner',
    basic: 'Smooth 3D mesh',
    smart: 'Smooth 3D mesh',
    premium: 'Ultra-smooth dual-density textile',
  },
  {
    feature: 'Men & Women Crown Fit Options',
    basic: 'XS – XL',
    smart: 'XS – XL',
    premium: 'XS – XL + micro-pad kit',
  },
  {
    feature: 'AirFlow Ventilation Channels',
    basic: '4-zone passive',
    smart: '6-zone sculpted',
    premium: '6-zone sculpted + chin curtain',
  },
  {
    feature: 'Internal Temperature & Humidity Sensor',
    basic: 'Not included',
    smart: 'Included',
    premium: 'High-precision dual sensor',
  },
  {
    feature: 'ESP32 BLE Mobile Telemetry',
    basic: 'Not included',
    smart: 'Included',
    premium: 'Included + extended logs',
  },
  {
    feature: 'Rear LED Visibility Modes',
    basic: 'Reflective trim',
    smart: 'Steady + Brake Pulse',
    premium: 'Steady + Pulse + Turn-ready',
  },
  {
    feature: 'MPU6050 Impact Alert System',
    basic: 'Not included',
    smart: 'Motion telemetry only',
    premium: 'Full countdown + alert workflow',
  },
];

export const DEMO_REVIEWS: FeedbackEntry[] = [
  {
    id: 'demo-1',
    userId: 'demo',
    name: 'Ananya Deshmukh (Sample Demo Review)',
    gender: 'female',
    helmetComfortRating: 5,
    hairComfortRating: 5,
    suggestions:
      'Illustrative demo feedback: The smooth crown lining feels noticeably gentler on long hair during daily 40-minute commutes, with far less forehead sweat and tangling.',
    isDemo: true,
  },
  {
    id: 'demo-2',
    userId: 'demo',
    name: 'Rohan Kulkarni (Sample Demo Review)',
    gender: 'male',
    helmetComfortRating: 5,
    hairComfortRating: 4,
    suggestions:
      'Illustrative demo feedback: Checking interior temperature and humidity before a humid monsoon ride helps me know when to open the top intake vents. Rear LED strip adds real confidence at dusk.',
    isDemo: true,
  },
  {
    id: 'demo-3',
    userId: 'demo',
    name: 'Meera Nair (Sample Demo Review)',
    gender: 'female',
    helmetComfortRating: 4,
    hairComfortRating: 5,
    suggestions:
      'Illustrative demo feedback: Being able to unclip and wash the 3D mesh liner every weekend makes wearing a full-face helmet practical without messing up my daily routine.',
    isDemo: true,
  },
];
