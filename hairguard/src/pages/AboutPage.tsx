import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HERO_HELMET_IMAGE, LINER_CUTAWAY_IMAGE } from '../data/catalog';
import { SafeImage } from '../components/SafeImage';

export function AboutPage() {
  const { navigate } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Intro & Mission */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
          <p className="text-xs font-medium text-[#60A5FA]">About HAIRGUARD</p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight [text-wrap:balance]">
            Make every ride safer without compromising everyday comfort.
          </h1>
          <p className="text-base text-slate-300 leading-relaxed">
            Across cities every day, riders hesitate to wear full protective helmets on commutes
            because of trapped heat, forehead sweat, tangling, pulling, and pressure on hairstyles.
            That everyday friction creates a dangerous trade-off between personal comfort and head
            protection.
          </p>
          <p className="text-base text-slate-300 leading-relaxed">
            HAIRGUARD was conceived to bridge that gap. By pairing a removable, smooth,
            breathable inner liner with engineered airflow channels and smart ESP32 safety
            telemetry, we aim to make wearing a protective helmet effortless for both men and women.
          </p>

          <div className="p-5 rounded-xl bg-[#0D1117] border border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldCheck className="w-4 h-4 text-[#3B82F6]" />
              <span>Honest Engineering Pledge</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              HAIRGUARD is engineered to reduce friction, pulling, pressure, and sweat-related
              discomfort inside the helmet. We do not claim that any helmet prevents medical hair
              loss, and official impact certifications will be independently verified prior to
              commercial sales.
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-white/10 bg-[#0D1117]">
          <SafeImage
            src={HERO_HELMET_IMAGE}
            alt="HAIRGUARD helmet industrial design profile"
            className="w-full h-full object-cover min-h-[320px]"
          />
        </div>
      </section>

      {/* Three Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-white/10 pt-12">
        <div className="p-6 rounded-xl bg-[#0D1117] border border-white/10 space-y-2">
          <p className="text-xs font-mono text-[#60A5FA]">01. Comfort First</p>
          <h2 className="text-lg font-display font-semibold text-white">
            Designed Around Real Hair & Scalp Geometry
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Removable, washable 3D mesh pads and low-friction textiles minimize tugging when putting
            on or removing your helmet.
          </p>
        </div>
        <div className="p-6 rounded-xl bg-[#0D1117] border border-white/10 space-y-2">
          <p className="text-xs font-mono text-[#60A5FA]">02. Thermal Awareness</p>
          <h2 className="text-lg font-display font-semibold text-white">
            Active Microclimate Feedback
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Internal temperature and humidity monitoring empowers riders to manage vent airflow
            before sweat buildup becomes uncomfortable.
          </p>
        </div>
        <div className="p-6 rounded-xl bg-[#0D1117] border border-white/10 space-y-2">
          <p className="text-xs font-mono text-[#60A5FA]">03. Assistive Safety</p>
          <h2 className="text-lg font-display font-semibold text-white">
            Connected Peace of Mind
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Rear LED visibility and MPU6050 impact alert workflows keep riders visible in traffic
            and connected to trusted emergency contacts.
          </p>
        </div>
      </section>

      {/* CTA Strip */}
      <section className="rounded-2xl bg-[#0D1117] border border-white/10 p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 rounded-xl overflow-hidden border border-white/10">
          <SafeImage
            src={LINER_CUTAWAY_IMAGE}
            alt="HAIRGUARD airflow and comfort liner cutaway"
            className="w-full h-52 object-cover"
          />
        </div>
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-2xl font-display font-bold text-white">
            Help shape the final production liner
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Share your daily helmet comfort challenges and suggestions directly with our product
            team, or explore our simulated telemetry dashboard.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('feedback')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
            >
              Share Rider Feedback
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="px-5 py-2.5 rounded-lg bg-[#131922] hover:bg-[#1A2230] border border-white/15 text-white text-sm font-medium transition-colors"
            >
              Contact Team
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
