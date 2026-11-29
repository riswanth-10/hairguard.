import { useState } from 'react';
import { Lock, Package, RefreshCw, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { OrderStatus, Product } from '../types';

type AdminTab = 'products' | 'orders' | 'feedback' | 'inquiries';

export function AdminPage() {
  const {
    user,
    isAdmin,
    signInWithGoogle,
    products,
    orders,
    feedbackList,
    inquiries,
    updateProductAdmin,
    updateOrderStatusAdmin,
    deleteFeedbackAdmin,
    seedCatalogIfEmpty,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('products');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<{
    name: string;
    price: number;
    stock: number;
    tagline: string;
    description: string;
    active: boolean;
    featuresText: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setDraft({
      name: p.name,
      price: p.price,
      stock: p.stock,
      tagline: p.tagline,
      description: p.description,
      active: p.active,
      featuresText: p.features.join('\n'),
    });
  };

  const handleSaveProduct = async (productId: string) => {
    if (!draft) return;
    setSaving(true);
    try {
      await updateProductAdmin(productId, {
        name: draft.name,
        price: Number(draft.price),
        stock: Number(draft.stock),
        tagline: draft.tagline,
        description: draft.description,
        active: draft.active,
        features: draft.featuresText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setEditingId(null);
      setDraft(null);
    } finally {
      setSaving(false);
    }
  };

  if (!user || !isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20">
        <div className="p-8 rounded-2xl bg-[#0D1117] border border-white/10 space-y-5 text-center">
          <Lock className="w-8 h-8 text-[#3B82F6] mx-auto" />
          <h1 className="text-2xl font-display font-bold text-white">Administrator Console</h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {user
              ? `Signed in as ${user.email}. This account does not have administrator privileges for catalog pricing and order management.`
              : 'Sign in with an authorized HAIRGUARD administrator Google account to manage product pricing, inventory, pre-orders, and rider feedback.'}
          </p>
          {!user && (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-6 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
            >
              Sign in with Google
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#60A5FA]">Operations & Catalog Control</p>
          <h1 className="text-3xl font-display font-bold text-white">HAIRGUARD Admin Console</h1>
          <p className="text-xs text-slate-400">Authorized session: {user.email}</p>
        </div>

        <button
          type="button"
          onClick={() => void seedCatalogIfEmpty()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#131922] hover:bg-[#1A2230] border border-white/15 text-xs font-medium text-white whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reset / Sync Default Catalog
        </button>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[#0D1117] border border-white/10 space-y-1">
          <p className="text-xs text-slate-400">Active Products</p>
          <p className="text-2xl font-mono tabular-nums font-bold text-white">
            {products.filter((p) => p.active).length}
          </p>
        </div>
        <div className="p-5 rounded-xl bg-[#0D1117] border border-white/10 space-y-1">
          <p className="text-xs text-slate-400">Pre-Order Reservations</p>
          <p className="text-2xl font-mono tabular-nums font-bold text-white">{orders.length}</p>
        </div>
        <div className="p-5 rounded-xl bg-[#0D1117] border border-white/10 space-y-1">
          <p className="text-xs text-slate-400">Community Feedback</p>
          <p className="text-2xl font-mono tabular-nums font-bold text-white">
            {feedbackList.length}
          </p>
        </div>
        <div className="p-5 rounded-xl bg-[#0D1117] border border-white/10 space-y-1">
          <p className="text-xs text-slate-400">Contact Inquiries</p>
          <p className="text-2xl font-mono tabular-nums font-bold text-white">{inquiries.length}</p>
        </div>
      </div>

      {/* Segmented Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0D1117] border border-white/10">
        {(
          [
            ['products', 'Products & Pricing'],
            ['orders', `Orders (${orders.length})`],
            ['feedback', `Feedback (${feedbackList.length})`],
            ['inquiries', `Inquiries (${inquiries.length})`],
          ] as [AdminTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              tab === key ? 'bg-[#2563EB] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Products & Pricing Manager */}
      {tab === 'products' && (
        <div className="space-y-4">
          {products.map((product) => {
            const isEditing = editingId === product.id && draft !== null;
            return (
              <div
                key={product.id}
                className="p-6 rounded-2xl bg-[#0D1117] border border-white/10 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Package className="w-5 h-5 text-[#3B82F6]" />
                    <div>
                      <h2 className="text-lg font-display font-semibold text-white">
                        {product.name}
                      </h2>
                      <p className="text-xs text-slate-400 font-mono tabular-nums">
                        Tier: {product.tier} · Price: ₹{product.price.toLocaleString('en-IN')} ·
                        Stock: {product.stock} · {product.active ? 'Active' : 'Paused'}
                      </p>
                    </div>
                  </div>
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => startEdit(product)}
                      className="px-4 py-2 rounded-lg bg-[#131922] hover:bg-[#1A2230] border border-white/15 text-xs font-medium text-white"
                    >
                      Edit Price / Stock / Copy
                    </button>
                  )}
                </div>

                {isEditing && draft && (
                  <div className="pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Package Name</label>
                      <input
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Proposed Price (₹)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={draft.price}
                          onChange={(e) =>
                            setDraft({ ...draft, price: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Inventory</label>
                        <input
                          type="number"
                          min={0}
                          value={draft.stock}
                          onChange={(e) =>
                            setDraft({ ...draft, stock: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white font-mono"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs text-slate-400 mb-1">Tagline</label>
                      <input
                        value={draft.tagline}
                        onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Description</label>
                      <textarea
                        rows={4}
                        value={draft.description}
                        onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        Bullet Features (one per line)
                      </label>
                      <textarea
                        rows={4}
                        value={draft.featuresText}
                        onChange={(e) => setDraft({ ...draft, featuresText: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white"
                      />
                    </div>

                    <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-2">
                      <label className="inline-flex items-center gap-2 text-sm text-slate-300">
                        <input
                          type="checkbox"
                          checked={draft.active}
                          onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
                          className="rounded"
                        />
                        <span>Available for pre-order reservation</span>
                      </label>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setDraft(null);
                          }}
                          className="px-4 py-2 rounded-lg border border-white/15 text-xs font-medium text-slate-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void handleSaveProduct(product.id)}
                          className="px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold"
                        >
                          {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Orders Table */}
      {tab === 'orders' && (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0D1117]">
          {orders.length === 0 ? (
            <p className="p-8 text-sm text-slate-400">No pre-order reservations recorded yet.</p>
          ) : (
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-white/10 text-xs text-slate-400">
                  <th className="py-3.5 px-5 font-medium">Order</th>
                  <th className="py-3.5 px-5 font-medium">Customer</th>
                  <th className="py-3.5 px-5 font-medium">Items</th>
                  <th className="py-3.5 px-5 font-medium text-right">Total</th>
                  <th className="py-3.5 px-5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-5 font-mono text-white">{o.orderNumber}</td>
                    <td className="py-3.5 px-5">
                      <p className="text-white font-medium">{o.customerName}</p>
                      <p className="text-xs text-slate-400">
                        {o.customerEmail} · {o.customerPhone}
                      </p>
                      <p className="text-xs text-slate-500">
                        {o.shippingAddress}, {o.city} {o.postalCode}
                      </p>
                    </td>
                    <td className="py-3.5 px-5 text-slate-300">
                      {o.items
                        .map((i) => `${i.name} (${i.size}/${i.fit}) ×${i.quantity}`)
                        .join(', ')}
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono tabular-nums text-white">
                      ₹{o.totalAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-5">
                      <select
                        value={o.status}
                        onChange={(e) =>
                          o.id && void updateOrderStatusAdmin(o.id, e.target.value as OrderStatus)
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-[#07090D] border border-white/15 text-xs text-white"
                      >
                        <option value="pending">pending</option>
                        <option value="confirmed">confirmed</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Feedback Moderation */}
      {tab === 'feedback' && (
        <div className="space-y-3">
          {feedbackList.length === 0 ? (
            <p className="p-8 rounded-2xl bg-[#0D1117] border border-white/10 text-sm text-slate-400">
              No rider feedback submissions yet.
            </p>
          ) : (
            feedbackList.map((fb) => (
              <div
                key={fb.id}
                className="p-5 rounded-xl bg-[#0D1117] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="text-sm font-semibold text-white">{fb.name}</span>
                    {fb.gender && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{fb.gender.replace(/_/g, ' ')}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Helmet {fb.helmetComfortRating}/5 · Hair {fb.hairComfortRating}/5
                    </span>
                  </div>
                  <p className="text-sm text-slate-300">{fb.suggestions}</p>
                </div>
                {fb.id && (
                  <button
                    type="button"
                    onClick={() => void deleteFeedbackAdmin(fb.id!)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-white/5 self-start sm:self-center"
                    aria-label="Delete feedback"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Inquiries */}
      {tab === 'inquiries' && (
        <div className="space-y-3">
          {inquiries.length === 0 ? (
            <p className="p-8 rounded-2xl bg-[#0D1117] border border-white/10 text-sm text-slate-400">
              No contact inquiries yet.
            </p>
          ) : (
            inquiries.map((inq) => (
              <div
                key={inq.id}
                className="p-5 rounded-xl bg-[#0D1117] border border-white/10 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="text-sm font-semibold text-white">{inq.name}</span>
                  <span>
                    {inq.email} · {inq.topic}
                  </span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{inq.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
