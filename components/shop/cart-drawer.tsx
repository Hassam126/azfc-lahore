'use client';

import { useEffect } from 'react';
import { Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { useShopData } from '@/lib/data';
import { formatPrice } from '@/lib/format';
import { ButtonLink } from '@/components/ui/button';
import { useCart } from '@/components/shop/cart-context';

export function CartDrawer() {
  const { cart, totalAmount, isOpen, closeCart, updateQty } = useCart();
  const { settings } = useShopData();

  const minOrder = settings.min_order;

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
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/60 backdrop-blur-sm" onClick={close}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your order"
        className="flex h-full w-full max-w-md animate-slide-in flex-col border-l border-line bg-surface"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line p-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <ShoppingCart className="h-5 w-5 text-brand" /> Your Order
            </h2>
            <p className="mt-0.5 text-xs text-muted">From AZFC Iqbal Town</p>
          </div>
          <button
            onClick={close}
            aria-label="Close cart"
            className="rounded-lg bg-surface-2 p-1.5 hover:bg-line"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <p className="py-16 text-center text-muted">Your cart is empty.</p>
          ) : (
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
          )}
        </div>

        {cart.length > 0 && (
          <div className="space-y-3 border-t border-line p-4">
            <div className="flex justify-between text-base font-bold">
              <span>Subtotal</span>
              <span className="text-brand">{formatPrice(totalAmount)}</span>
            </div>
            {totalAmount < minOrder && (
              <p className="text-xs text-muted">Add {formatPrice(minOrder - totalAmount)} more for the minimum order.</p>
            )}
            <ButtonLink href="/checkout" size="lg" className="w-full" onClick={close}>
              Go to checkout
            </ButtonLink>
          </div>
        )}
      </aside>
    </div>
  );
}
