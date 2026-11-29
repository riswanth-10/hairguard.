import React, { useEffect, useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Order } from '../types';
import { SafeImage } from './SafeImage';

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
    user,
    signInWithGoogle,
    placePreOrder,
    navigate,
  } = useApp();

  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user?.displayName && !customerName) setCustomerName(user.displayName);
    if (user?.email && !customerEmail) setCustomerEmail(user.email);
  }, [user, customerName, customerEmail]);

  if (!isCartOpen) return null;

  const handleClose = () => {
    setIsCartOpen(false);
    if (step === 'confirmed') {
      setStep('cart');
      setConfirmedOrder(null);
    }
  };

  const handleStartCheckout = () => {
    if (!customerName && user?.displayName) setCustomerName(user.displayName);
    if (!customerEmail && user?.email) setCustomerEmail(user.email);
    setErrorMsg('');
    setStep('checkout');
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!user) {
      setErrorMsg('Please sign in with Google before submitting your pre-order reservation.');
      return;
    }
    if (customerPhone.trim().length < 7 || shippingAddress.trim().length < 5) {
      setErrorMsg('Please enter a valid phone number and complete shipping address.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await placePreOrder({
        customerName: customerName || user.displayName || 'Rider',
        customerEmail: customerEmail || user.email || '',
        customerPhone,
        shippingAddress,
        city,
        postalCode,
      });
      setConfirmedOrder(created);
      setStep('confirmed');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to record pre-order reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Pre-Order Checkout"
    >
      <div className="w-full max-w-md bg-[#0D1117] border-l border-white/10 h-full flex flex-col">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-lg font-display font-semibold text-white">
            {step === 'cart' && 'Your Pre-Order Bag'}
            {step === 'checkout' && 'Reservation Details'}
            {step === 'confirmed' && 'Reservation Recorded'}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 min-h-[40px] min-w-[40px] flex items-center justify-center"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {step === 'cart' && (
            <>
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <ShoppingBag className="w-10 h-10 text-slate-500 mx-auto" />
                  <div className="space-y-1">
                    <p className="text-base font-medium text-white">Your bag is empty</p>
                    <p className="text-sm text-slate-400">
                      Configure a HAIRGUARD package with your preferred size and fit.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      navigate('shop');
                    }}
                    className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors"
                  >
                    Browse Packages
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div
                      key={`${item.productId}-${item.size}-${item.fit}`}
                      className="flex gap-4 p-4 rounded-xl bg-[#131922] border border-white/10"
                    >
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-20 h-16 rounded-lg object-cover shrink-0 bg-[#07090D]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-white truncate">{item.name}</p>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId, item.size, item.fit)}
                            className="text-slate-400 hover:text-red-400 p-1"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {item.fit === 'women' ? "Women's Fit" : "Men's Fit"} · Size {item.size}
                        </p>
                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center border border-white/15 rounded-lg bg-[#07090D]">
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(item.productId, item.size, item.fit, -1)
                              }
                              className="px-2.5 py-1.5 text-slate-300 hover:text-white"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-mono tabular-nums text-white">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(item.productId, item.size, item.fit, 1)
                              }
                              className="px-2.5 py-1.5 text-slate-300 hover:text-white"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-sm font-mono tabular-nums font-medium text-white">
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="preorder-checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              <div className="p-3.5 rounded-lg bg-[#2563EB]/10 border border-[#3B82F6]/30 text-xs text-slate-200 leading-relaxed">
                Proposed launch pricing only. No online payment is collected until commercial
                certification and payment gateway integration are finalized.
              </div>

              {!user && (
                <div className="p-4 rounded-xl bg-[#131922] border border-white/10 space-y-3">
                  <p className="text-sm text-slate-200">
                    Sign in with Google to link this pre-order reservation to your rider account.
                  </p>
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="w-full py-2.5 px-4 rounded-lg bg-white text-[#07090D] hover:bg-slate-200 text-sm font-semibold transition-colors"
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

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300" htmlFor="co-name">
                  Full Name
                </label>
                <input
                  id="co-name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#131922] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3B82F6]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300" htmlFor="co-email">
                  Email Address
                </label>
                <input
                  id="co-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="rider@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#131922] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3B82F6]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300" htmlFor="co-phone">
                  Mobile Number
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#131922] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3B82F6]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300" htmlFor="co-address">
                  Delivery Street Address
                </label>
                <input
                  id="co-address"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Flat 402, Indiranagar 100ft Road"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#131922] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3B82F6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300" htmlFor="co-city">
                    City
                  </label>
                  <input
                    id="co-city"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Bengaluru"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#131922] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300" htmlFor="co-pin">
                    Postal Code
                  </label>
                  <input
                    id="co-pin"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="560038"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#131922] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3B82F6]"
                  />
                </div>
              </div>
            </form>
          )}

          {step === 'confirmed' && confirmedOrder && (
            <div className="py-8 space-y-6">
              <div className="flex items-center gap-3 text-emerald-400">
                <CheckCircle2 className="w-7 h-7 shrink-0" />
                <div>
                  <p className="text-xs font-mono text-slate-400">Pre-Order Reference</p>
                  <p className="text-xl font-display font-bold text-white tabular-nums">
                    {confirmedOrder.orderNumber}
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                Your HAIRGUARD reservation has been saved to your account. No payment has been
                charged. We will notify {confirmedOrder.customerEmail} once production verification
                is complete.
              </p>

              <div className="p-4 rounded-xl bg-[#131922] border border-white/10 space-y-3">
                {confirmedOrder.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.size}-${item.fit}`}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-slate-200">
                      {item.name} ({item.size}, {item.fit === 'women' ? 'Women' : 'Men'}) ×{' '}
                      {item.quantity}
                    </span>
                    <span className="font-mono tabular-nums text-white">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between font-semibold">
                  <span className="text-slate-300">Estimated Launch Total</span>
                  <span className="font-mono tabular-nums text-white">
                    ₹{confirmedOrder.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors"
              >
                Done
              </button>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {step === 'cart' && cart.length > 0 && (
          <div className="p-6 border-t border-white/10 space-y-4 bg-[#0D1117]">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Estimated Launch Subtotal</span>
              <span className="text-lg font-mono tabular-nums font-semibold text-white">
                ₹{cartTotal.toLocaleString('en-IN')}
              </span>
            </div>
            <button
              type="button"
              onClick={handleStartCheckout}
              className="w-full py-3 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
            >
              Proceed to Reservation
            </button>
          </div>
        )}

        {step === 'checkout' && (
          <div className="p-6 border-t border-white/10 flex items-center gap-3 bg-[#0D1117]">
            <button
              type="button"
              onClick={() => setStep('cart')}
              className="px-4 py-2.5 rounded-lg border border-white/15 text-slate-300 hover:text-white text-sm font-medium"
            >
              Back
            </button>
            <button
              type="submit"
              form="preorder-checkout-form"
              disabled={submitting || !user}
              className="flex-1 py-2.5 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-semibold transition-colors"
            >
              {submitting ? 'Recording...' : `Confirm Reservation · ₹${cartTotal.toLocaleString('en-IN')}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
