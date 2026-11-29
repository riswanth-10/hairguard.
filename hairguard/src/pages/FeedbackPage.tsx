import React, { useState } from 'react';
import { MessageSquare, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_REVIEWS } from '../data/catalog';
import type { GenderOption } from '../types';

function RatingSelector({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-300">{label}</span>
        <span className="font-mono tabular-nums text-[#60A5FA]">{value} / 5</span>
      </div>
      <div className="flex items-center gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-label={`${label}: ${n} stars`}
            className={`flex-1 py-2 rounded-lg border flex items-center justify-center gap-1 text-xs font-mono transition-colors ${
              n <= value
                ? 'bg-[#2563EB]/20 border-[#3B82F6] text-white'
                : 'bg-[#07090D] border-white/10 text-slate-500 hover:text-slate-300'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${n <= value ? 'fill-[#3B82F6] text-[#3B82F6]' : ''}`} />
            <span>{n}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function FeedbackPage() {
  const { user, signInWithGoogle, feedbackList, submitFeedback } = useApp();

  const [name, setName] = useState(user?.displayName || '');
  const [gender, setGender] = useState<GenderOption>('prefer_not_to_say');
  const [helmetRating, setHelmetRating] = useState(5);
  const [hairRating, setHairRating] = useState(5);
  const [suggestions, setSuggestions] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!user) {
      setErrorMsg('Please sign in with Google to submit verified rider feedback.');
      return;
    }
    if (name.trim().length < 2 || suggestions.trim().length < 3) {
      setErrorMsg('Please enter your name and at least a brief suggestion.');
      return;
    }

    setSubmitting(true);
    try {
      await submitFeedback({
        name,
        gender,
        helmetComfortRating: helmetRating,
        hairComfortRating: hairRating,
        suggestions,
      });
      setSuggestions('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-medium text-[#60A5FA]">Rider Feedback & Evaluation</p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
          Comfort Ratings & Rider Suggestions
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Review illustrative pre-launch demo feedback below and submit your own helmet and hair
          comfort requirements directly to our product database.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Feedback Form */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-2xl bg-[#0D1117] border border-white/10 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h2 className="text-xl font-display font-semibold text-white">
                Submit Rider Feedback
              </h2>
              <p className="text-xs text-slate-400">Saved live to HAIRGUARD community database</p>
            </div>
            <MessageSquare className="w-5 h-5 text-[#3B82F6]" />
          </div>

          {!user && (
            <div className="p-4 rounded-xl bg-[#131922] border border-white/10 space-y-3">
              <p className="text-xs text-slate-300 leading-relaxed">
                Sign in with Google to submit feedback and help prevent spam entries.
              </p>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="w-full py-2.5 px-4 rounded-lg bg-white text-[#07090D] hover:bg-slate-200 text-xs font-semibold transition-colors"
              >
                Sign in with Google
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300" htmlFor="fb-name">
                Your Name
              </label>
              <input
                id="fb-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Kavya Menon"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300" htmlFor="fb-gender">
                Gender (Optional)
              </label>
              <select
                id="fb-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as GenderOption)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3B82F6]"
              >
                <option value="prefer_not_to_say">Prefer not to say</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="non_binary">Non-binary</option>
              </select>
            </div>

            <RatingSelector
              label="Helmet Comfort Rating"
              value={helmetRating}
              onChange={setHelmetRating}
            />

            <RatingSelector
              label="Hair Comfort Rating"
              value={hairRating}
              onChange={setHairRating}
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300" htmlFor="fb-suggestions">
                Suggestions & Daily Riding Experience
              </label>
              <textarea
                id="fb-suggestions"
                required
                rows={4}
                value={suggestions}
                onChange={(e) => setSuggestions(e.target.value)}
                placeholder="Tell us what liner texture, ventilation flow, or fit improvements matter most to your rides..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !user}
              className="w-full py-3 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-semibold transition-colors"
            >
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        </div>

        {/* Community + Clearly Marked Sample Demo Reviews */}
        <div className="lg:col-span-7 space-y-8">
          {/* Live Submitted Feedback */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-xl font-display font-semibold text-white">
                Community Submissions
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {feedbackList.length} recorded
              </span>
            </div>

            {feedbackList.length === 0 ? (
              <p className="text-sm text-slate-400 p-6 rounded-xl bg-[#0D1117] border border-white/10">
                No verified community submissions yet. Be the first rider to submit feedback using
                the form.
              </p>
            ) : (
              <div className="space-y-4">
                {feedbackList.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 rounded-xl bg-[#0D1117] border border-white/10 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white">{item.name}</p>
                      <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-slate-400">
                        <span>Helmet: {item.helmetComfortRating}/5</span>
                        <span aria-hidden="true">·</span>
                        <span>Hair: {item.hairComfortRating}/5</span>
                      </div>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed">{item.suggestions}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sample Demo Reviews */}
          <div className="space-y-4">
            <div className="border-b border-white/10 pb-3 space-y-1">
              <h2 className="text-xl font-display font-semibold text-white">
                Sample / Demo Reviews
              </h2>
              <p className="text-xs text-slate-400">
                Illustrative placeholder reviews shown until commercial customer deliveries begin.
              </p>
            </div>

            <div className="space-y-4">
              {DEMO_REVIEWS.map((demo) => (
                <div
                  key={demo.id}
                  className="p-5 rounded-xl bg-[#0D1117]/70 border border-white/10 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-white">{demo.name}</p>
                    <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-slate-400">
                      <span>Helmet: {demo.helmetComfortRating}/5</span>
                      <span aria-hidden="true">·</span>
                      <span>Hair: {demo.hairComfortRating}/5</span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">{demo.suggestions}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
