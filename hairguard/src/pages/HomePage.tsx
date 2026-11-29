import { ArrowRight, Bell, Cpu, ShieldCheck, Thermometer, Wind } from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { HERO_HELMET_IMAGE, LINER_CUTAWAY_IMAGE } from '../data/catalog';
import { SafeImage } from '../components/SafeImage';

const HIGHLIGHTS = [
  {
    index: '01',
    title: 'Hair-Friendly Comfort Liner',
    desc: 'Smooth, low-friction 3D textile interior engineered to reduce pulling, snagging, and crown pressure points for men and women.',
    icon: ShieldCheck,
  },
  {
    index: '02',
    title: 'Smart Ventilation',
    desc: 'Sculpted multi-zone AirFlow channels route cool intake air across the scalp and exhaust warm humid air at the rear spoiler.',
    icon: Wind,
  },
  {
    index: '03',
    title: 'Sweat & Thermal Monitoring',
    desc: 'Internal temperature and humidity sensors stream microclimate readings to help manage heat and moisture buildup.',
    icon: Thermometer,
  },
  {
    index: '04',
    title: 'Accident Detection',
    desc: 'MPU6050 6-axis motion sensing paired with an ESP32 smart controller detects sudden impact spikes and abnormal tilt.',
    icon: Cpu,
  },
  {
    index: '05',
    title: 'Emergency Alerts',
    desc: 'Configurable countdown workflow prepares emergency contact notifications if an uncancelled impact event occurs.',
    icon: Bell,
  },
];

export function HomePage() {
  const { navigate, products } = useApp();

  return (
    <div className="space-y-24 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#07090D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <p className="text-xs font-medium tracking-wide text-[#60A5FA]">
              Protect Your Head, Preserve Your Hair
            </p>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-display font-bold tracking-tight text-white leading-[1.08] [text-wrap:balance]">
              Your Hair Deserves Comfort. Your Life Deserves Protection.
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              Meet HAIRGUARD — the next generation of smart, hair-friendly motorcycle helmets
              designed to reduce friction, pulling, pressure, and sweat-related discomfort while
              keeping rider safety first.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('shop')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold whitespace-nowrap transition-colors duration-150"
              >
                Buy Now
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate('features')}
                className="inline-flex items-center px-5 py-3 rounded-lg bg-[#131922] hover:bg-[#1A2230] border border-white/15 text-white text-sm font-medium whitespace-nowrap transition-colors duration-150"
              >
                Discover Smart Features
              </button>

              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="inline-flex items-center px-4 py-3 rounded-lg text-slate-300 hover:text-white text-sm font-medium whitespace-nowrap transition-colors duration-150"
              >
                Explore HAIRGUARD Telemetry
              </button>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
              <span>Men & Women Fit Architecture</span>
              <span aria-hidden="true">·</span>
              <span>ESP32 + MPU6050 Telemetry Ready</span>
              <span aria-hidden="true">·</span>
              <span>Proposed Launch from ₹3,999</span>
            </div>
          </motion.div>

          {/* Right 3D Hero Helmet Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-white/10 bg-[#0D1117] min-h-[300px] lg:min-h-[460px]"
          >
            <SafeImage
              src={HERO_HELMET_IMAGE}
              alt="HAIRGUARD 3D-style smart motorcycle helmet in matte black, silver, and electric blue"
              fallbackTitle="HAIRGUARD Smart Helmet"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07090D]/80 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 text-xs text-slate-300">
              <span>Acoustic Aero Shell · Rear LED Visibility Array</span>
              <span className="font-mono tabular-nums text-[#60A5FA]">Concept Pre-Launch</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Product Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#60A5FA]">Core Architecture</p>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Five integrated systems built around rider comfort and head safety
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('features')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#60A5FA] hover:text-white whitespace-nowrap transition-colors"
          >
            View technical breakdown
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.index}
                className="p-6 rounded-xl bg-[#0D1117] border border-white/10 flex flex-col justify-between space-y-4 hover:border-white/20 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-500">{item.index}</span>
                    <Icon className="w-4 h-4 text-[#3B82F6]" />
                  </div>
                  <h3 className="text-base font-display font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Cutaway & Telemetry Dual Feature Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-white/10 bg-[#0D1117]">
          <SafeImage
            src={LINER_CUTAWAY_IMAGE}
            alt="Technical cutaway of HAIRGUARD comfort liner, airflow channels, and internal sensor module"
            className="w-full h-full object-cover min-h-[320px]"
          />
        </div>

        <div className="lg:col-span-5 p-8 rounded-2xl bg-[#0D1117] border border-white/10 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-[#60A5FA]">Interactive Engineering</p>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight [text-wrap:balance]">
              Engineered to reduce friction, heat, and daily helmet reluctance
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Many riders skip helmets on short trips due to sweat, tangling, and flat-pressure
              discomfort. HAIRGUARD pairs a removable washable 3D comfort liner with real-time
              thermal awareness and impact alert readiness.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Note: HAIRGUARD is designed for comfort and reduced mechanical friction; it does not
              claim to prevent medical hair loss.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
            >
              Open Smart Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="px-5 py-2.5 rounded-lg bg-[#131922] hover:bg-[#1A2230] border border-white/15 text-white text-sm font-medium transition-colors"
            >
              Our Mission
            </button>
          </div>
        </div>
      </section>

      {/* Launch Packages Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#60A5FA]">Proposed Launch Editions</p>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Three configurations tailored to every daily ride
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#60A5FA] hover:text-white whitespace-nowrap"
          >
            Compare & Reserve
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="rounded-xl bg-[#0D1117] border border-white/10 overflow-hidden flex flex-col justify-between"
            >
              <div className="aspect-[4/3] bg-[#07090D] overflow-hidden">
                <SafeImage
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-lg font-display font-semibold text-white">
                      {product.name}
                    </h3>
                    <span className="text-base font-mono tabular-nums font-semibold text-[#60A5FA]">
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400 leading-relaxed">{product.tagline}</p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#131922] hover:bg-[#1A2230] border border-white/15 text-white text-sm font-medium transition-colors"
                >
                  Select Size & Fit
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
