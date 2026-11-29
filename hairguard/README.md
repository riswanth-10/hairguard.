# HAIRGUARD — Smart Hair-Friendly Safety Helmet

**Tagline:** *Protect Your Head, Preserve Your Hair.*

HAIRGUARD is a web platform and companion telemetry showcase for a smart motorcycle helmet designed to reduce mechanical friction, pulling, pressure points, and sweat-related discomfort while emphasizing certified head protection.

> **Pre-Launch Notice:** All product pricing (`₹3,999` / `₹5,999` / `₹7,499`) represents proposed launch pricing. Pre-order checkout records reservations only and does not process payments. Smart helmet dashboard readings are simulated unless paired via Web Bluetooth with compatible ESP32 hardware. HAIRGUARD does not claim to prevent medical hair loss, and official safety certifications are pending compliance testing prior to commercial release.

---

## Features

- **Home & Product Showcase:** 3D-style hero helmet showcase, core architecture highlights, cutaway liner preview, and tier overview.
- **Interactive Features Page:** Subsystem explorer covering the HairGuard Comfort Liner, AirFlow Technology, Smart Safety (ESP32 + MPU6050), and Smart Visibility (interactive Rear LED mode simulator).
- **Smart Helmet Dashboard:** Simulated telemetry (temperature, humidity, battery, MPU6050 g-force & tilt), cancellable 10-second accident alert countdown simulator, emergency contact profile persistence, and Web Bluetooth Low Energy (`navigator.bluetooth`) pairing architecture.
- **Pre-Order Shop & Cart:** Three configurable tiers (`HAIRGUARD BASIC`, `HAIRGUARD SMART`, `HAIRGUARD PREMIUM`), Men's & Women's crown fit options, `XS`–`XL` size selector, side-by-side comparison matrix, cart drawer, reservation checkout, and order history.
- **Community Feedback & Legal Pages:** Live Firestore-backed rider comfort feedback form alongside clearly labeled sample/demo reviews, plus About, Contact, Privacy Policy, Terms & Conditions, and Safety Disclaimer pages.
- **Admin Console:** Protected by Firebase Google Auth (`rizzlyp85@gmail.com`) to manage product prices, inventory, descriptions, pre-order statuses, feedback moderation, and inquiries.

---

## Project Structure

```text
HAIRGUARD/
├── package.json
├── index.html
├── vite.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── firebase-applet-config.json
├── firebase-blueprint.json
├── firestore.rules
├── metadata.json
├── README.md
├── public/
│   └── favicon.ico
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── firebase.ts
    ├── types.ts
    ├── assets/images/
    ├── components/
    │   ├── CartDrawer.tsx
    │   ├── ErrorBoundary.tsx
    │   ├── Footer.tsx
    │   ├── Navbar.tsx
    │   └── SafeImage.tsx
    ├── context/
    │   └── AppContext.tsx
    ├── data/
    │   └── catalog.ts
    ├── pages/
    │   ├── AboutPage.tsx
    │   ├── AdminPage.tsx
    │   ├── DashboardPage.tsx
    │   ├── FeaturesPage.tsx
    │   ├── FeedbackPage.tsx
    │   ├── HomePage.tsx
    │   ├── LegalAndContactPages.tsx
    │   └── ShopPage.tsx
    └── services/
        └── esp32BleService.ts
```

---

## Local Development

```bash
npm install
npm run dev
```

To create a production build (`dist/`):

```bash
npm run build
```

To run TypeScript type checks:

```bash
npm run lint
```
