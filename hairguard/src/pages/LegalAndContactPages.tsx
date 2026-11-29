import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ContactPage() {
  const { user, signInWithGoogle, submitInquiry } = useApp();
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [topic, setTopic] = useState('Pre-Order & Sizing');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!user) {
      setError('Please sign in with Google to submit a verified contact message.');
      return;
    }
    setSending(true);
    try {
      await submitInquiry({ name, email, topic, message });
      setSent(true);
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-medium text-[#60A5FA]">Contact HAIRGUARD</p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white">
          Engineering, Pre-Order & Partnership Inquiries
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          Reach our product team regarding helmet sizing, ESP32 telemetry integration, or fleet
          pilot programs.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-4">
          <div className="p-6 rounded-2xl bg-[#0D1117] border border-white/10 space-y-4">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#3B82F6] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">Support & Pre-Launch Desk</p>
                <p className="text-xs text-slate-400">support@hairguard-mobility.example</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#3B82F6] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">Prototyping Lab</p>
                <p className="text-xs text-slate-400">Bengaluru Urban Mobility Hub, India</p>
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-7 p-6 sm:p-8 rounded-2xl bg-[#0D1117] border border-white/10 space-y-4">
          {sent ? (
            <div className="py-8 space-y-3 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <h2 className="text-xl font-display font-semibold text-white">Inquiry Received</h2>
              <p className="text-sm text-slate-400">
                Your message is logged in our system. We will respond via email shortly.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="px-4 py-2 rounded-lg bg-[#131922] border border-white/15 text-xs font-medium text-white"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {!user && (
                <div className="p-3.5 rounded-xl bg-[#131922] border border-white/10 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-300">Sign in required to send inquiry.</span>
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="px-3.5 py-1.5 rounded-lg bg-white text-[#07090D] text-xs font-semibold whitespace-nowrap"
                  >
                    Sign in with Google
                  </button>
                </div>
              )}

              {error && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1" htmlFor="ct-name">
                    Name
                  </label>
                  <input
                    id="ct-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1" htmlFor="ct-email">
                    Email
                  </label>
                  <input
                    id="ct-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1" htmlFor="ct-topic">
                  Topic
                </label>
                <select
                  id="ct-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white"
                >
                  <option value="Pre-Order & Sizing">Pre-Order & Sizing</option>
                  <option value="ESP32 & BLE Hardware">ESP32 & BLE Hardware</option>
                  <option value="Safety & Testing">Safety & Testing</option>
                  <option value="Partnerships">Partnerships</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1" htmlFor="ct-msg">
                  Message
                </label>
                <textarea
                  id="ct-msg"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white"
                />
              </div>

              <button
                type="submit"
                disabled={sending || !user}
                className="w-full py-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-semibold"
              >
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <p className="text-xs font-medium text-[#60A5FA]">Legal Documentation</p>
      <h1 className="text-3xl font-display font-bold text-white">Privacy Policy</h1>
      <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
        <p>
          HAIRGUARD respects rider privacy across both our web platform and companion telemetry
          architecture.
        </p>
        <h2 className="text-lg font-display font-semibold text-white pt-2">
          1. Account & Pre-Order Information
        </h2>
        <p>
          When you sign in via Google Authentication or submit a pre-order reservation, we store
          your name, email, phone number, and delivery address in isolated Firestore records
          accessible only to your account and authorized administrators.
        </p>
        <h2 className="text-lg font-display font-semibold text-white pt-2">
          2. Telemetry & Bluetooth Low Energy Data
        </h2>
        <p>
          Simulated dashboard telemetry runs locally in your browser. When paired via Web
          Bluetooth with compatible ESP32 helmet hardware, temperature, humidity, and motion
          readings are processed locally in real time and are not sold to third parties.
        </p>
        <h2 className="text-lg font-display font-semibold text-white pt-2">
          3. Emergency Contact Isolation
        </h2>
        <p>
          Emergency contact numbers saved in your rider profile are stored in a private
          user-scoped collection strictly protected by owner-only access rules.
        </p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <p className="text-xs font-medium text-[#60A5FA]">Legal Documentation</p>
      <h1 className="text-3xl font-display font-bold text-white">Terms & Conditions</h1>
      <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
        <h2 className="text-lg font-display font-semibold text-white pt-2">
          1. Pre-Launch Concept & Reservations
        </h2>
        <p>
          All packages listed on HAIRGUARD (BASIC, SMART, PREMIUM) reflect proposed launch
          specifications and pricing. Submitting a reservation records interest and preferred
          configuration; it does not constitute a binding commercial sale or process payment.
        </p>
        <h2 className="text-lg font-display font-semibold text-white pt-2">
          2. No Live Payment Processing
        </h2>
        <p>
          No credit card, UPI, or bank details are collected on this platform. Pricing may be
          updated by the administrator prior to official retail availability.
        </p>
        <h2 className="text-lg font-display font-semibold text-white pt-2">
          3. Certification Verification
        </h2>
        <p>
          Commercial helmets will only ship following official third-party safety certification
          testing in applicable jurisdictions.
        </p>
      </div>
    </div>
  );
}

export function SafetyDisclaimerPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="flex items-center gap-3 text-amber-400">
        <ShieldAlert className="w-6 h-6" />
        <p className="text-xs font-medium">Important Rider Notice</p>
      </div>
      <h1 className="text-3xl font-display font-bold text-white">Safety & Product Disclaimer</h1>
      <div className="p-6 rounded-2xl bg-[#0D1117] border border-white/10 space-y-4 text-sm text-slate-300 leading-relaxed">
        <p>
          <strong className="text-white">Hair Comfort vs. Medical Claims:</strong> HAIRGUARD inner
          liners are designed to reduce friction, pulling, pressure points, and sweat-related
          discomfort. HAIRGUARD does not claim to prevent, treat, or cure hair loss or any medical
          scalp condition.
        </p>
        <p>
          <strong className="text-white">Assistive Smart Safety Features:</strong> MPU6050 impact
          detection, rear LED visibility, and emergency contact notifications are assistive
          features and are not a substitute for defensive riding, certified impact protection, or
          local emergency services.
        </p>
        <p>
          <strong className="text-white">Simulated Telemetry Notice:</strong> Unless explicitly
          paired via Web Bluetooth to physical ESP32 hardware, all telemetry readings and accident
          alert countdowns shown in the Smart Helmet Dashboard are simulated demonstrations.
        </p>
        <p>
          <strong className="text-white">Pre-Commercial Certification Status:</strong> Official
          safety certifications (such as ISI / DOT / ECE) will be verified and disclosed upon
          completion of accredited laboratory compliance testing prior to commercial release.
        </p>
      </div>
    </div>
  );
}
