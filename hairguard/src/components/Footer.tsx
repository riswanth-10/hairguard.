import { useApp } from '../context/AppContext';
import type { PageRoute } from '../types';

export function Footer() {
  const { navigate, user, isAdmin, signInWithGoogle, signOutUser } = useApp();

  const linkBtn = (label: string, target: PageRoute) => (
    <button
      key={target}
      type="button"
      onClick={() => navigate(target)}
      className="text-sm text-slate-400 hover:text-white transition-colors text-left"
    >
      {label}
    </button>
  );

  return (
    <footer className="border-t border-white/10 bg-[#07090D] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-3">
          <p className="text-lg font-display font-bold tracking-tight text-white">HAIRGUARD</p>
          <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
            Protect Your Head, Preserve Your Hair. Designed to reduce friction, heat, and
            sweat-related discomfort without compromising rider protection.
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold tracking-wide text-slate-300">Product & Telemetry</p>
          <div className="flex flex-col gap-2">
            {linkBtn('Smart Features', 'features')}
            {linkBtn('Helmet Dashboard', 'dashboard')}
            {linkBtn('Shop Packages', 'shop')}
            {linkBtn('About HAIRGUARD', 'about')}
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold tracking-wide text-slate-300">Community & Operations</p>
          <div className="flex flex-col gap-2">
            {linkBtn('Customer Feedback', 'feedback')}
            {linkBtn('Contact Support', 'contact')}
            {linkBtn('Admin Console', 'admin')}
            {user ? (
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="text-sm text-slate-400 hover:text-white transition-colors text-left"
              >
                Sign out ({user.email?.split('@')[0]}{isAdmin ? ' · Admin' : ''})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="text-sm text-[#60A5FA] hover:text-white transition-colors text-left"
              >
                Rider Sign In (Google)
              </button>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold tracking-wide text-slate-300">Legal & Safety</p>
          <div className="flex flex-col gap-2">
            {linkBtn('Safety Disclaimer', 'safety')}
            {linkBtn('Privacy Policy', 'privacy')}
            {linkBtn('Terms & Conditions', 'terms')}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} HAIRGUARD Mobility Technologies. Concept & Pre-Launch Showcase.</p>
          <p>Safety Note: HAIRGUARD does not claim to prevent hair loss. Commercial certification pending.</p>
        </div>
      </div>
    </footer>
  );
}
