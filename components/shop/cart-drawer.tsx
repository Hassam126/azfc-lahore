'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useShopData } from '@/lib/data';
import { formatPrice } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { useCart } from '@/components/shop/cart-context';

const inputClass =
  'w-full rounded-xl border border-line bg-background px-3.5 py-2.5 text-sm placeholder:text-neutral-500 focus:border-brand focus:outline-none';

export function CartDrawer() {
  const { cart, totalAmount, selectedBranch, isOpen, closeCart, updateQty, clearCart } = useCart();
  const { settings, branches } = useShopData();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const minOrder = settings.min_order;
  const branchName = branches.find((b) => b.id === selectedBranch)?.name;

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  function close() {
    closeCart();
    setOrderSuccess(null);
    setErrorMsg(null);
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    if (totalAmount < minOrder || !settings.is_accepting_orders) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    const orderNumber = `AZFC-${Math.floor(1000 + Math.random() * 9000)}`;
    const { error } = await supabase.from('orders').insert([
      {
        order_number: orderNumber,
        branch_id: selectedBranch,
        customer_name: customerName,
        customer_phone: customerPhone,
        delivery_address: deliveryAddress,
        source: 'WEBSITE',
        status: 'NEW',
        items: cart,
        total_amount: totalAmount,
        notes,
      },
    ]);
    setIsSubmitting(false);

    if (error) {
      setErrorMsg('Order place nahi ho saka: ' + error.message);
      return;
    }
    setOrderSuccess(orderNumber);
    clearCart();
    setCustomerName('');
    setCustomerPhone('');
    setDeliveryAddress('');
    setNotes('');
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm" onClick={close}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your order"
        className="flex h-full w-full max-w-md flex-col border-l border-line bg-surface"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line p-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <ShoppingCart className="h-5 w-5 text-brand" /> Your Order
            </h2>
            {branchName && <p className="mt-0.5 text-xs text-muted">From {branchName}</p>}
          </div>
          <button
            onClick={close}
            aria-label="Close cart"
            className="rounded-lg bg-surface-2 p-1.5 hover:bg-neutral-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {orderSuccess ? (
            <div className="space-y-3 rounded-2xl border border-emerald-700 bg-emerald-950/50 p-6 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
              <h3 className="text-xl font-bold">Order Confirmed!</h3>
              <p className="text-sm text-neutral-300">
                Order ID: <span className="font-mono font-bold text-brand">{orderSuccess}</span>
              </p>
              <p className="text-xs text-muted">
                Aapka order live Counter & Kitchen screen par bhej diya gaya hai! Delivery in{' '}
                {settings.delivery_time}.
              </p>
            </div>
          ) : cart.length === 0 ? (
            <p className="py-16 text-center text-neutral-500">Your cart is empty.</p>
          ) : (
            <>
              <ul className="space-y-2.5">
                {cart.map((item) => (
                  <li
                    key={item.key}
                    className="flex items-center justify-between gap-2 rounded-xl border border-line bg-background p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{item.name}</p>
                      <p className="text-xs text-muted">
                        {item.size} • {formatPrice(item.price * item.qty)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQty(item.key, -1)}
                        aria-label={item.qty === 1 ? `Remove ${item.name}` : `Decrease ${item.name}`}
                        className="rounded-md bg-surface-2 p-1 hover:bg-neutral-700"
                      >
                        {item.qty === 1 ? (
                          <Trash2 className="h-3.5 w-3.5 text-red-400" />
                        ) : (
                          <Minus className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <span className="w-5 text-center text-sm font-bold">{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.key, 1)}
                        aria-label={`Increase ${item.name}`}
                        className="rounded-md bg-surface-2 p-1 hover:bg-neutral-700"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {!settings.is_accepting_orders && (
                <div className="rounded-xl border border-amber-700 bg-amber-950/50 p-3 text-xs text-amber-200">
                  We aren’t taking online orders right now. Please try again a little later.
                </div>
              )}

              {totalAmount < minOrder && (
                <div className="rounded-xl border border-red-800 bg-red-950/50 p-3 text-xs text-red-300">
                  Minimum order for Free Delivery is <strong>{formatPrice(minOrder)}</strong>. Add{' '}
                  {formatPrice(minOrder - totalAmount)} more.
                </div>
              )}

              <form onSubmit={placeOrder} className="space-y-3 border-t border-line pt-4">
                <h3 className="text-sm font-bold text-brand">Delivery Details (Cash on Delivery)</h3>
                <input
                  required
                  type="text"
                  autoComplete="name"
                  placeholder="Your Name (e.g. Bilal Ahmed)"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className={inputClass}
                />
                <input
                  required
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  pattern="[0-9+\- ]{10,15}"
                  title="Valid mobile number likhein, e.g. 0300-1234567"
                  placeholder="Mobile Number (e.g. 0300-1234567)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className={inputClass}
                />
                <textarea
                  required
                  rows={2}
                  autoComplete="street-address"
                  placeholder="Complete House / Street Address in Lahore"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className={inputClass}
                />
                <input
                  type="text"
                  placeholder="Special Instructions (Extra spicy, cold drink flavor...)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={inputClass}
                />

                <div className="space-y-1 rounded-xl bg-background p-3 text-sm">
                  <div className="flex justify-between text-muted">
                    <span>Delivery Fee</span>
                    <span className="font-semibold text-emerald-400">FREE</span>
                  </div>
                  <div className="flex justify-between border-t border-line pt-1 text-base font-bold">
                    <span>Total Payable</span>
                    <span className="text-brand">{formatPrice(totalAmount)}</span>
                  </div>
                </div>

                {errorMsg && (
                  <p role="alert" className="rounded-xl border border-red-800 bg-red-950/50 p-3 text-xs text-red-300">
                    {errorMsg}
                  </p>
                )}

                <Button
                  type="submit"
                  size="lg"
                  className="w-full font-extrabold"
                  disabled={isSubmitting || totalAmount < minOrder || !settings.is_accepting_orders}
                >
                  {isSubmitting ? 'Placing Order...' : `Confirm Order • ${formatPrice(totalAmount)}`}
                </Button>
              </form>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
