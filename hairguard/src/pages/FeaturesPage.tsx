import { useState } from 'react';
import { Cpu, Layers, Lightbulb, Shield, Wind } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LINER_CUTAWAY_IMAGE } from '../data/catalog';
import { SafeImage } from '../components/SafeImage';

type FeatureKey = 'liner' | 'airflow' | 'safety' | 'visibility';
type LedPreviewMode = 'off' | 'steady' | 'brake_pulse' | 'hazard';

const FEATURE_TABS: {
  key: FeatureKey;
  label: string;
  subtitle: string;
  icon: typeof Layers;
  bullets: { heading: string; detail: string }[];
}[] = [
  {
    key: 'liner',
    label: 'HairGuard Comfort Liner',
    subtitle: 'Low-friction crown geometry engineered for everyday hair comfort.',
    icon: Layers,
    bullets: [
      {
        heading: 'Breathable 3D Mesh Core',
        detail:
          'Open-cell spacer fabric keeps air circulating between scalp and EPS liner without compressing hair roots.',
      },
      {
        heading: 'Smooth Hair-Friendly Textile',
        detail:
          'Silky low-drag contact surface reduces mechanical friction, snagging, and friction-induced frizz.',
      },
      {
        heading: 'Removable & Washable',
        detail:
          'Magnetic/snap retention clips let riders detach and wash the inner liner in under 60 seconds.',
      },
      {
        heading: 'Men & Women Fit Options',
        detail:
          'Dual crown pad profiles accommodate varied hair volume, buns, ponytails, and cranial shapes.',
      },
    ],
  },
  {
    key: 'airflow',
    label: 'AirFlow Technology',
    subtitle: 'Active-channel ventilation paired with live microclimate sensing.',
    icon: Wind,
    bullets: [
      {
        heading: 'Sculpted Ventilation Channels',
        detail:
          'Front chin and brow intakes feed continuous laminar channels straight through to rear exhaust ports.',
      },
      {
        heading: 'Moisture & Sweat Management',
        detail:
          'Quick-wicking inner textiles pull perspiration away from the hairline to minimize damp discomfort.',
      },
      {
        heading: 'Temperature & Humidity Monitoring',
        detail:
          'Integrated digital environmental probe logs interior °C and % RH to alert riders when airflow vents should open.',
      },
    ],
  },
  {
    key: 'safety',
    label: 'Smart Safety',
    subtitle: 'ESP32 smart controller + MPU6050 motion sensing for assistive impact alerts.',
    icon: Shield,
    bullets: [
      {
        heading: 'MPU6050 6-Axis Motion Sensor',
        detail:
          'Continuously samples 3-axis acceleration and angular orientation to distinguish normal riding from sudden impact spikes.',
      },
      {
        heading: 'ESP32 Smart Controller',
        detail:
          'Low-power dual-core MCU with built-in Bluetooth Low Energy handles sensor fusion and rear LED control.',
      },
      {
        heading: 'Possible Accident Detection',
        detail:
          'When high-G deceleration is followed by prolonged stillness, the companion workflow starts a cancellable countdown.',
      },
      {
        heading: 'Emergency Phone Notifications',
        detail:
          'If not cancelled before countdown expiry, prepares an emergency alert message for designated rider contacts.',
      },
    ],
  },
  {
    key: 'visibility',
    label: 'Smart Visibility',
    subtitle: 'High-contrast rear LED array for dusk, rain, and night traffic presence.',
    icon: Lightbulb,
    bullets: [
      {
        heading: 'Rear LED Visibility Strip',
        detail:
          'Wide-angle electric blue and high-visibility red rear light bar sits flush along the aerodynamic spoiler.',
      },
      {
        heading: 'Multi-Mode Warning Signals',
        detail:
          'Switch between Steady Cruise, Brake Deceleration Pulse, and Emergency Hazard strobe modes.',
      },
      {
        heading: 'Optional Turn-Indicator Integration',
        detail:
          'BLE architecture supports handlebar-mounted wireless switch pairing for synchronized left/right turn cues.',
      },
    ],
  },
];

export function FeaturesPage() {
  const { navigate } = useApp();
  const [activeKey, setActiveKey] = useState<FeatureKey>('liner');
  const [ledMode, setLedMode] = useState<LedPreviewMode>('steady');

  const activeFeature = FEATURE_TABS.find((f) => f.key === activeKey) ?? FEATURE_TABS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="space-y-4 max-w-3xl">
        <p className="text-xs font-medium text-[#60A5FA]">Engineering Breakdown</p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight [text-wrap:balance]">
          Four integrated subsystems built for protection and hair comfort
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          Explore how HAIRGUARD combines breathable comfort textiles, channeled aerodynamics, ESP32
          telemetry, and high-visibility LED lighting inside one balanced helmet shell.
        </p>
      </div>

      {/* Interactive Subsystem Tabs + Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-3">
          {FEATURE_TABS.map((tab) => {
            const Icon = tab.icon;
            const selected = tab.key === activeKey;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveKey(tab.key)}
                className={`w-full text-left p-5 rounded-xl border transition-colors duration-150 flex items-start gap-4 ${
                  selected
                    ? 'bg-[#131922] border-[#3B82F6] text-white'
                    : 'bg-[#0D1117] border-white/10 text-slate-300 hover:border-white/25'
                }`}
              >
                <Icon
                  className={`w-5 h-5 mt-0.5 shrink-0 ${
                    selected ? 'text-[#3B82F6]' : 'text-slate-400'
                  }`}
                />
                <div className="space-y-1">
                  <p className="text-base font-display font-semibold">{tab.label}</p>
                  <p className="text-xs text-slate-400 leading-relaxed">{tab.subtitle}</p>
                </div>
              </button>
            );
          })}

          <div className="pt-4">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="w-full py-3 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
            >
              Test Simulated Telemetry Dashboard
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 sm:p-8 rounded-2xl bg-[#0D1117] border border-white/10 space-y-6">
            <div className="space-y-1 border-b border-white/10 pb-4">
              <h2 className="text-2xl font-display font-bold text-white">{activeFeature.label}</h2>
              <p className="text-sm text-slate-400">{activeFeature.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {activeFeature.bullets.map((b) => (
                <div key={b.heading} className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-white">{b.heading}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{b.detail}</p>
                </div>
              ))}
            </div>

            {activeKey === 'visibility' && (
              <div className="pt-4 border-t border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-medium text-slate-300">
                    Interactive Rear LED Mode Preview
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ['off', 'Off'],
                        ['steady', 'Steady'],
                        ['brake_pulse', 'Brake Pulse'],
                        ['hazard', 'Hazard'],
                      ] as [LedPreviewMode, string][]
                    ).map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setLedMode(mode)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                          ledMode === mode
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-[#131922] text-slate-300 hover:text-white border border-white/10'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Rear LED Lightbar Visual Simulator */}
                <div className="p-6 rounded-xl bg-[#07090D] border border-white/10 flex flex-col items-center justify-center gap-3">
                  <div className="w-full max-w-sm h-4 rounded-full bg-[#131922] border border-white/10 overflow-hidden flex items-center justify-center">
                    <div
                      className={`h-2 w-4/5 rounded-full transition-all duration-300 ${
                        ledMode === 'off'
                          ? 'bg-slate-800 opacity-30'
                          : ledMode === 'steady'
                            ? 'bg-[#3B82F6] shadow-[0_0_20px_#3B82F6]'
                            : ledMode === 'brake_pulse'
                              ? 'bg-red-500 shadow-[0_0_24px_#EF4444] animate-pulse'
                              : 'bg-amber-400 shadow-[0_0_24px_#F59E0B] animate-pulse'
                      }`}
                    />
                  </div>
                  <p className="text-xs font-mono text-slate-400">
                    Mode: {ledMode.replace('_', ' ')} · High-Visibility Rear Spoiler Array
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Technical Cutaway Image */}
          <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#0D1117]">
            <SafeImage
              src={LINER_CUTAWAY_IMAGE}
              alt="HAIRGUARD internal comfort liner and ventilation cutaway diagram"
              className="w-full h-64 sm:h-80 object-cover"
            />
          </div>
        </div>
      </div>

      {/* ESP32 + MPU6050 Technical Architecture Diagram */}
      <section className="p-6 sm:p-8 rounded-2xl bg-[#0D1117] border border-white/10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#60A5FA]">Hardware Architecture</p>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
              ESP32 Smart Controller & Sensor Signal Pipeline
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <Cpu className="w-4 h-4 text-[#3B82F6]" />
            <span>BLE GATT 0x180F / Custom Telemetry</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-[#131922] border border-white/10 space-y-2">
            <p className="text-xs font-mono text-[#60A5FA]">Input · Motion</p>
            <p className="text-sm font-semibold text-white">MPU6050 IMU</p>
            <p className="text-xs text-slate-400 leading-relaxed">
              I2C 6-axis accelerometer & gyroscope sampling G-force spikes and tilt angle.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#131922] border border-white/10 space-y-2">
            <p className="text-xs font-mono text-[#60A5FA]">Input · Microclimate</p>
            <p className="text-sm font-semibold text-white">Thermal & Humidity Probe</p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Monitors internal crown temperature (°C) and sweat humidity (% RH).
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#131922] border border-[#3B82F6]/40 space-y-2">
            <p className="text-xs font-mono text-[#60A5FA]">Core Controller</p>
            <p className="text-sm font-semibold text-white">ESP32 BLE Module</p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Sensor fusion, LED PWM driver, battery telemetry, and BLE 5.0 GATT notifications.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#131922] border border-white/10 space-y-2">
            <p className="text-xs font-mono text-[#60A5FA]">Output · Rider App</p>
            <p className="text-sm font-semibold text-white">Alert & LED Sync</p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Streams live telemetry to mobile/web app and manages emergency contact countdown.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
