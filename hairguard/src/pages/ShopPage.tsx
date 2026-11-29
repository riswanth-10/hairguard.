import { useState } from 'react';
import { Check, Info, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPARISON_ROWS, SIZE_GUIDE } from '../data/catalog';
import type { HelmetFit, HelmetSize } from '../types';
import { SafeImage } from '../components/SafeImage';

export function ShopPage() {
  const { products, addToCart, user, orders, cancelMyOrder, signInWithGoogle } = useApp();

  const [selectedFits, setSelectedFits] = useState<Record<string, HelmetFit>>({
    basic: 'men',
    smart: 'women',
    premium: 'men',
  });
  const [selectedSizes, setSelectedSizes] = useState<Record<string, HelmetSize>>({
    basic: 'M',
    smart: 'M',
    premium: 'L',
  });

  const handleSetFit = (id: string, fit: HelmetFit) => {
    setSelectedFits((prev) => ({ ...prev, [id]: fit }));
  };

  const handleSetSize = (id: string, size: HelmetSize) => {
    setSelectedSizes((prev) => ({ ...prev, [id]: size }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header & Pre-Launch Disclosure */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#60A5FA]">Pre-Launch Catalog</p>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
              Choose Your HAIRGUARD Package
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Select your shell tier, ergonomic Men’s or Women’s crown fit, and size. Proposed
              launch pricing is subject to final production verification; no live payment is
              charged at reservation.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#131922] border border-white/10 text-xs text-slate-300 flex items-start gap-2.5 max-w-sm">
            <Info className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
            <span>
              Pre-order reservations do not process payments until official certification testing
              and payment gateway onboarding are completed.
            </span>
          </div>
        </div>
      </div>

      {/* Product Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {products.map((product) => {
          const fit = selectedFits[product.id] ?? 'men';
          const size = selectedSizes[product.id] ?? 'M';
          const inStock = product.active && product.stock > 0;

          return (
            <div
              key={product.id}
              className="rounded-2xl bg-[#0D1117] border border-white/10 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] bg-[#07090D] overflow-hidden">
                  <SafeImage
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-6 space-y-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Proposed Launch Price</span>
                      <span className="font-mono tabular-nums">
                        {inStock ? `${product.stock} reserved slots left` : 'Batch paused'}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="text-xl font-display font-bold text-white">{product.name}</h2>
                      <p className="text-xl font-mono tabular-nums font-bold text-[#60A5FA]">
                        ₹{product.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed pt-1">
                      {product.description}
                    </p>
                  </div>

                  {/* Feature List */}
                  <ul className="space-y-2 border-t border-white/10 pt-4">
                    {product.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-300">
                        <Check className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Fit Selector */}
                  <div className="space-y-2 pt-2">
                    <p className="text-xs font-medium text-slate-300">Interior Crown Fit</p>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          ['men', "Men's Fit"],
                          ['women', "Women's Fit"],
                        ] as [HelmetFit, string][]
                      ).map(([fitKey, label]) => (
                        <button
                          key={fitKey}
                          type="button"
                          onClick={() => handleSetFit(product.id, fitKey)}
                          className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
                            fit === fitKey
                              ? 'bg-[#2563EB]/20 border-[#3B82F6] text-white'
                              : 'bg-[#131922] border-white/10 text-slate-400 hover:text-white'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Size Selector */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-300">Shell Size</span>
                      <span className="text-slate-400 font-mono">
                        {SIZE_GUIDE.find((s) => s.size === size)?.rangeCm}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {SIZE_GUIDE.map((s) => (
                        <button
                          key={s.size}
                          type="button"
                          onClick={() => handleSetSize(product.id, s.size)}
                          className={`py-2 rounded-lg text-xs font-mono font-medium border transition-colors ${
                            size === s.size
                              ? 'bg-[#2563EB] border-[#3B82F6] text-white'
                              : 'bg-[#131922] border-white/10 text-slate-300 hover:border-white/25'
                          }`}
                        >
                          {s.size}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => addToCart(product, size, fit)}
                  className="w-full py-3 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-40 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {inStock ? 'Add to Reservation Bag' : 'Currently Unavailable'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Product Comparison Matrix */}
      <section className="space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#60A5FA]">Side-by-Side Comparison</p>
          <h2 className="text-2xl font-display font-bold text-white">
            Compare HAIRGUARD Editions
          </h2>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0D1117]">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400">
                <th className="py-4 px-5 font-medium">Specification</th>
                <th className="py-4 px-5 font-semibold text-white">HAIRGUARD BASIC</th>
                <th className="py-4 px-5 font-semibold text-white">HAIRGUARD SMART</th>
                <th className="py-4 px-5 font-semibold text-white">HAIRGUARD PREMIUM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-sm">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-5 text-slate-300 font-medium">{row.feature}</td>
                  <td className="py-3.5 px-5 text-slate-400">{row.basic}</td>
                  <td className="py-3.5 px-5 text-slate-200">{row.smart}</td>
                  <td className="py-3.5 px-5 text-white">{row.premium}</td>
                </tr>
              ))}
              <tr className="bg-[#131922]/60 font-semibold">
                <td className="py-4 px-5 text-white">Proposed Launch Price</td>
                {products.map((p) => (
                  <td key={p.id} className="py-4 px-5 font-mono tabular-nums text-[#60A5FA]">
                    ₹{p.price.toLocaleString('en-IN')}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Rider Reservation History */}
      <section className="p-6 sm:p-8 rounded-2xl bg-[#0D1117] border border-white/10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-display font-bold text-white">
              Your Pre-Order Reservations
            </h2>
            <p className="text-xs text-slate-400">
              Track your recorded HAIRGUARD reservation requests
            </p>
          </div>
          {!user && (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold"
            >
              Sign in to View Reservations
            </button>
          )}
        </div>

        {user && orders.length === 0 && (
          <p className="text-sm text-slate-400">
            No pre-order reservations recorded under {user.email} yet.
          </p>
        )}

        {user && orders.length > 0 && (
          <div className="space-y-3">
            {orders.map((order) => (
              <div
                key={order.id}
                className="p-4 rounded-xl bg-[#131922] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono font-semibold text-white">{order.orderNumber}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{order.status}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {order.city}, {order.postalCode}
                    </span>
                  </div>
                  <p className="text-sm text-slate-200">
                    {order.items
                      .map(
                        (i) =>
                          `${i.name} (${i.size}, ${i.fit === 'women' ? 'Women' : 'Men'}) × ${i.quantity}`
                      )
                      .join(', ')}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-mono tabular-nums font-semibold text-white">
                    ₹{order.totalAmount.toLocaleString('en-IN')}
                  </span>
                  {order.status === 'pending' && order.id && (
                    <button
                      type="button"
                      onClick={() => void cancelMyOrder(order.id!)}
                      className="px-3 py-1.5 rounded-lg border border-red-500/30 text-red-300 hover:bg-red-500/10 text-xs font-medium"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
