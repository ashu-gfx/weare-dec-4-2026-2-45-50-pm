import { useState } from 'react';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import type { ProductItem } from '../data/catalog';

export interface CartEntry {
  product: ProductItem;
  size: string;
  colorName: string;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartEntry[];
  onClose: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [checkoutStep, setCheckoutStep] = useState<'bag' | 'shipping' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [address, setAddress] = useState('');

  if (!open) return null;

  const subtotal = items.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutStep('confirmed');
    onClearCart();
  };

  const handleClose = () => {
    if (checkoutStep === 'confirmed') setCheckoutStep('bag');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        onClick={handleClose}
        aria-hidden="true"
        className="absolute inset-0 bg-[#171615]/25 transition-opacity"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        className="relative z-10 w-full max-w-[440px] h-full bg-[#F6F5F2] text-[#171615] border-l border-[#171615]/12 flex flex-col justify-between p-6 sm:p-8 overflow-y-auto"
      >
        <div>
          <div className="flex items-center justify-between border-b border-[#171615]/12 pb-5">
            <span className="text-xs font-medium tracking-[0.2em] uppercase">
              SHOPPING BAG ({items.reduce((acc, i) => acc + i.quantity, 0)})
            </span>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close bag"
              className="p-1.5 hover:opacity-60 transition-opacity"
            >
              <X className="w-4 h-4 stroke-[1.5]" />
            </button>
          </div>

          {checkoutStep === 'confirmed' ? (
            <div className="py-16 space-y-4">
              <div className="text-[10px] tracking-[0.2em] uppercase text-[#8C8984]">
                Order Confirmed
              </div>
              <h2 className="font-editorial text-3xl font-light tracking-wide">
                Order #WR-4092 Confirmed
              </h2>
              <p className="text-xs leading-relaxed text-[#8C8984]">
                Thank you{customerName ? `, ${customerName}` : ''}. Your pieces are being prepared in our studio for complimentary express dispatch.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCheckoutStep('bag');
                  onClose();
                }}
                className="mt-4 w-full py-3.5 border border-[#171615] text-[11px] font-medium tracking-[0.2em] uppercase hover:bg-[#171615] hover:text-[#F6F5F2] transition-colors"
              >
                Continue Browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <p className="font-editorial text-2xl font-light">Your bag is empty</p>
              <p className="text-xs text-[#8C8984]">
                Select any piece from the collection to view sizing and add to bag.
              </p>
            </div>
          ) : checkoutStep === 'shipping' ? (
            <form onSubmit={handleConfirmOrder} className="py-6 space-y-5">
              <button
                type="button"
                onClick={() => setCheckoutStep('bag')}
                className="text-[10px] tracking-[0.18em] uppercase text-[#8C8984] hover:text-[#171615]"
              >
                ← Back to Bag
              </button>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] tracking-[0.18em] uppercase text-[#8C8984] mb-1.5">
                    Full Name
                  </label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="w-full bg-transparent border-b border-[#171615]/25 py-2 text-xs focus:outline-none focus:border-[#171615]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.18em] uppercase text-[#8C8984] mb-1.5">
                    Email
                  </label>
                  <input
                    required
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="alex@studio.com"
                    className="w-full bg-transparent border-b border-[#171615]/25 py-2 text-xs focus:outline-none focus:border-[#171615]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.18em] uppercase text-[#8C8984] mb-1.5">
                    Shipping Address
                  </label>
                  <input
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="14 Mercer Street, New York"
                    className="w-full bg-transparent border-b border-[#171615]/25 py-2 text-xs focus:outline-none focus:border-[#171615]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#171615]/12 flex items-baseline justify-between">
                <span className="text-[10px] tracking-[0.18em] uppercase text-[#8C8984]">
                  Total Due
                </span>
                <span className="text-lg font-editorial tabular-nums">$ {subtotal}</span>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#171615] text-[#F6F5F2] text-[11px] font-medium tracking-[0.2em] uppercase hover:opacity-85 transition-opacity"
              >
                Place Order
              </button>
            </form>
          ) : (
            <ul className="divide-y divide-[#171615]/10">
              {items.map((entry, idx) => (
                <li
                  key={`${entry.product.id}-${entry.size}-${entry.colorName}`}
                  className="py-5 flex gap-4 items-center"
                >
                  <div className="w-16 aspect-[3/4] rounded-full overflow-hidden bg-[#ECEAE4] shrink-0">
                    <img
                      src={entry.product.image}
                      alt={entry.product.title}
                      referrerPolicy="no-referrer"
                      style={{ objectPosition: entry.product.objectPosition ?? '50% 20%' }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] tracking-[0.16em] uppercase text-[#8C8984]">
                      {entry.product.designer}
                    </div>
                    <div className="text-xs font-medium text-[#171615] truncate mt-0.5">
                      {entry.product.title}
                    </div>
                    <div className="text-[10px] text-[#8C8984] mt-1">
                      {entry.size} · {entry.colorName}
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#171615]/20 rounded-full">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(idx, -1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 hover:opacity-60"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs tabular-nums">{entry.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(idx, 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 hover:opacity-60"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-editorial tabular-nums">
                          $ {entry.product.price * entry.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(idx)}
                          aria-label="Remove item"
                          className="text-[#8C8984] hover:text-[#171615]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && checkoutStep === 'bag' && (
          <div className="pt-6 border-t border-[#171615]/12 space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-[10px] tracking-[0.2em] uppercase text-[#8C8984]">
                Subtotal (Complimentary Express)
              </span>
              <span className="text-xl font-editorial tabular-nums">$ {subtotal}</span>
            </div>
            <button
              type="button"
              onClick={() => setCheckoutStep('shipping')}
              className="w-full py-3.5 bg-[#171615] text-[#F6F5F2] text-[11px] font-medium tracking-[0.2em] uppercase hover:opacity-85 transition-opacity"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
