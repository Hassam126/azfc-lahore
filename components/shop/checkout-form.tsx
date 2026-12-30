'use client';

import { useState } from 'react';
import { CheckCircle2, Minus, Plus, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useShopData } from '@/lib/data';
import { formatPrice } from '@/lib/format';
import { mainBranch } from '@/lib/site';
import { clearSavedCustomer, saveCustomer, useSavedCustomer, type SavedCustomer } from '@/lib/saved-customer';
import { Button, ButtonLink } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { useCart } from '@/components/shop/cart-context';

const inputClass =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm placeholder:text-muted/70 focus:border-brand focus:outline-none';

const newOrderNumber = () => `AZFC-${Date.now().toString().slice(-6)}`;

export function CheckoutForm() {
  const { cart, updateQty, removeItems } = useCart();
  const { settings, branches } = useShopData();

  // Details from the customer's last order (kept in this browser only). Typing overrides them.
  const saved = useSavedCustomer();
  const [edits, setEdits] = useState<Partial<SavedCustomer>>({});
  const [remember, setRemember] = useState(true);
  const customerName = edits.name ?? saved.name;
  const customerPhone = edits.phone ?? saved.phone;
  const deliveryAddress = edits.address ?? saved.address;
  const hasSaved = Boolean(saved.name || saved.phone || saved.address);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Which cart items go into this order (all by default). Unticked items stay in the cart.
  const [excluded, setExcluded] = useState<string[]>([]);
  const selected = cart.filter((c) => !excluded.includes(c.key));
  const totalAmount = selected.reduce((sum, c) => sum + c.price * c.qty, 0);
  const allSelected = selected.length === cart.length;
  const toggleItem = (key: string) =>
    setExcluded((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  const toggleAll = () => setExcluded(allSelected ? cart.map((c) => c.key) : []);

  const minOrder = settings.min_order;
  const branch = mainBranch(branches);

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    if (selected.length === 0 || totalAmount < minOrder || !settings.is_accepting_orders) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    const orderNumber = newOrderNumber();
    const { error } = await supabase.from('orders').insert([
      {
        order_number: orderNumber,
        branch_id: branch?.id ?? 1,
        customer_name: customerName,
        customer_phone: customerPhone,
        delivery_address: deliveryAddress,
        source: 'WEBSITE',
        status: 'NEW',
        items: selected,
        total_amount: totalAmount,
        notes,
      },
    ]);
    setIsSubmitting(false);

    if (error) {
      setErrorMsg('Could not place the order: ' + error.message);
      return;
    }
    setOrderSuccess(orderNumber);
    removeItems(selected.map((c) => c.key)); // only what was ordered; the rest stays in the cart
    setExcluded([]);
    if (remember) {
      saveCustomer({ name: customerName.trim(), phone: customerPhone.trim(), address: deliveryAddress.trim() });
    } else {
      clearSavedCustomer();
    }
    setEdits({});
    setNotes('');
  }

  if (orderSuccess) {
    return (
      <Container className="max-w-lg py-16">
        <div className="animate-rise">
            <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h3 className="text-xl font-bold">Order Confirmed!</h3>
              <p className="text-sm text-muted">
                Order ID: <span className="font-mono font-bold text-brand">{orderSuccess}</span>
              </p>
              <p className="text-xs text-muted">
                Your order has been sent to the live Counter & Kitchen screen! Delivery in{' '}
                {settings.delivery_time}.
              </p>
            </div>
        </div>
        {cart.length > 0 && (
          <p className="mt-4 text-center text-sm text-muted">
            You still have {cart.length} {cart.length === 1 ? 'item' : 'items'} in your cart.
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {cart.length > 0 && <Button onClick={() => setOrderSuccess(null)}>Order the remaining items</Button>}
          <ButtonLink href="/menu" variant={cart.length > 0 ? 'secondary' : 'primary'}>
            Order more
          </ButtonLink>
        </div>
      </Container>
    );
  }

  if (cart.length === 0) {
    return (
      <Container className="py-24 text-center">
        <p className="mb-5 text-muted">Your cart is empty.</p>
        <ButtonLink href="/menu">See the menu</ButtonLink>
      </Container>
    );
  }

  return (
    <Container className="grid items-start gap-6 py-10 lg:grid-cols-[1.3fr_1fr]">
              <form onSubmit={placeOrder} className="animate-rise space-y-3 rounded-3xl border border-line bg-surface p-6">
                <h3 className="text-sm font-bold text-brand">Delivery Details (Cash on Delivery)</h3>
                <input
                  required
                  type="text"
                  autoComplete="name"
                  placeholder="Your Name (e.g. Bilal Ahmed)"
                  value={customerName}
                  onChange={(e) => setEdits((p) => ({ ...p, name: e.target.value }))}
                  className={inputClass}
                />
                <input
                  required
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  pattern="[0-9+\- ]{10,15}"
                  title="Enter a valid mobile number, e.g. 0300-1234567"
                  placeholder="Mobile Number (e.g. 0300-1234567)"
                  value={customerPhone}
                  onChange={(e) => setEdits((p) => ({ ...p, phone: e.target.value }))}
                  className={inputClass}
                />
                <textarea
                  required
                  rows={2}
                  autoComplete="street-address"
                  placeholder="Complete House / Street Address in Lahore"
                  value={deliveryAddress}
                  onChange={(e) => setEdits((p) => ({ ...p, address: e.target.value }))}
                  className={inputClass}
                />
                <input
                  type="text"
                  placeholder="Special Instructions (Extra spicy, cold drink flavor...)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={inputClass}
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <label className="flex items-center gap-2 font-medium">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-4 w-4 accent-brand"
                    />
                    Remember my details on this device
                  </label>
                  {hasSaved && (
                    <button
                      type="button"
                      onClick={() => {
                        clearSavedCustomer();
                        setEdits({});
                      }}
                      className="text-muted underline hover:text-foreground"
                    >
                      Clear saved details
                    </button>
                  )}
                </div>

                <div className="space-y-1 rounded-xl bg-background p-3 text-sm">
                  <div className="flex justify-between text-muted">
                    <span>Delivery Fee</span>
                    <span className="font-semibold text-emerald-600">FREE</span>
                  </div>
                  <div className="flex justify-between border-t border-line pt-1 text-base font-bold">
                    <span>Total Payable</span>
                    <span className="text-brand">{formatPrice(totalAmount)}</span>
                  </div>
                </div>

                {errorMsg && (
                  <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    {errorMsg}
                  </p>
                )}

                <Button
                  type="submit"
                  size="lg"
                  className="w-full font-extrabold"
                  disabled={isSubmitting || selected.length === 0 || totalAmount < minOrder || !settings.is_accepting_orders}
                >
                  {isSubmitting ? 'Placing Order...' : `Confirm Order • ${formatPrice(totalAmount)}`}
                </Button>
              </form>
      <aside className="order-first space-y-3 rounded-3xl border border-line bg-surface-2/60 p-5 lg:order-none lg:sticky lg:top-24">
        <h2 className="font-display text-3xl font-black uppercase">Your order</h2>
              <label className="flex items-center gap-2.5 text-sm font-semibold">
                <input type="checkbox" checked={allSelected} onChange={toggleAll} className="h-5 w-5 accent-brand" />
                Select all ({selected.length}/{cart.length})
              </label>
              <p className="text-xs text-muted">Only ticked items are ordered. Unticked items stay in your cart.</p>
              <ul className="space-y-2.5">
                {cart.map((item) => (
                  <li
                    key={item.key}
                    className={`flex items-center gap-2.5 rounded-xl border border-line bg-background p-3 transition ${
                      excluded.includes(item.key) ? 'opacity-50' : ''
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={!excluded.includes(item.key)}
                      onChange={() => toggleItem(item.key)}
                      aria-label={`Include ${item.name} in this order`}
                      className="h-5 w-5 shrink-0 accent-brand"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{item.name}</p>
                      <p className="text-xs text-muted">
                        {item.size} • {formatPrice(item.price * item.qty)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQty(item.key, -1)}
                        aria-label={item.qty === 1 ? `Remove ${item.name}` : `Decrease ${item.name}`}
                        className="rounded-md bg-surface-2 p-1 hover:bg-line"
                      >
                        {item.qty === 1 ? (
                          <Trash2 className="h-3.5 w-3.5 text-red-600" />
                        ) : (
                          <Minus className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <span className="w-5 text-center text-sm font-bold">{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.key, 1)}
                        aria-label={`Increase ${item.name}`}
                        className="rounded-md bg-surface-2 p-1 hover:bg-line"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              {selected.length === 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  Tick at least one item to place an order.
                </div>
              )}
              {!settings.is_accepting_orders && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  We aren’t taking online orders right now. Please try again a little later.
                </div>
              )}

              {totalAmount < minOrder && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  Minimum order for Free Delivery is <strong>{formatPrice(minOrder)}</strong>. Add{' '}
                  {formatPrice(minOrder - totalAmount)} more.
                </div>
              )}

      </aside>
    </Container>
  );
}
