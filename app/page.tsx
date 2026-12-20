'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  ShoppingCart,
  PhoneCall,
  MapPin,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Flame,
  Search,
  X,
} from 'lucide-react';

type Branch = {
  id: number;
  name: string;
  address: string;
  phone_primary: string;
};

type MenuItem = {
  id: number;
  category: string;
  name: string;
  description: string;
  prices: Record<string, number>;
  image_url?: string;
};

type CartItem = {
  key: string;
  name: string;
  size: string;
  price: number;
  qty: number;
};

export default function CustomerStorefront() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedBranch, setSelectedBranch] = useState<number>(1);
  const [activeCategory, setActiveCategory] = useState<string>('Deals');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSizes, setSelectedSizes] = useState<Record<number, string>>({});
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Checkout fields
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const { data: branchData, error: branchErr } = await supabase
        .from('branches')
        .select('*')
        .order('id');

      const { data: menuData, error: menuErr } = await supabase
        .from('menu_items')
        .select('*')
        .eq('is_available', true)
        .order('id');

      if (branchErr) console.error('Branch error:', branchErr.message);
      if (menuErr) console.error('Menu error:', menuErr.message);

      if (branchData) setBranches(branchData);
      if (menuData) {
        setMenu(menuData);
        const defaults: Record<number, string> = {};
        menuData.forEach((item) => {
          const sizes = Object.keys(item.prices);
          defaults[item.id] = sizes.includes('Medium 10"') ? 'Medium 10"' : sizes[0];
        });
        setSelectedSizes(defaults);
      }
      setLoading(false);
    }
    loadData();
  }, []);

  const categories = ['Deals', 'Pizzas', 'Burgers', 'Sandwiches & Steaks', 'Loaded Fries & Rolls'];

  const filteredMenu = menu.filter((item) => {
    const matchesCategory = searchQuery ? true : item.category === activeCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = (item: MenuItem) => {
    const size = selectedSizes[item.id] || Object.keys(item.prices)[0];
    const price = item.prices[size];
    const key = `${item.id}-${size}`;

    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) {
        return prev.map((c) => (c.key === key ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { key, name: item.name, size, price, qty: 1 }];
    });
  };

  const updateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const MIN_ORDER = 500;

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (totalAmount < MIN_ORDER) return;
    setIsSubmitting(true);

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
    if (!error) {
      setOrderSuccess(orderNumber);
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setDeliveryAddress('');
      setNotes('');
    } else {
      alert('Order error: ' + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white font-sans">
      {/* Top Promo Banner */}
      <div className="bg-red-600 text-white text-xs sm:text-sm py-2 px-4 text-center font-semibold tracking-wide">
        🔥 FREE HOME DELIVERY IN LAHORE (Min. Order Rs. 500) • Hot & Fresh from AZFC!
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-neutral-900/95 backdrop-blur border-b border-neutral-800">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-yellow-400 text-black font-black text-xl px-3 py-1.5 rounded-lg tracking-tighter">
              AZFC
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">AZFC Pizza & Fast Food</h1>
              <p className="text-xs text-neutral-400">Lahore’s Favorite Crust & Burgers</p>
            </div>
          </div>

          {/* Branch Selector */}
          <div className="flex items-center gap-2 bg-neutral-800 px-3 py-1.5 rounded-lg border border-neutral-700">
            <MapPin className="w-4 h-4 text-yellow-400 shrink-0" />
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(Number(e.target.value))}
              className="bg-transparent text-sm text-white focus:outline-none"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id} className="bg-neutral-900">
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Actions: Counter + AI Call + Cart */}
          <div className="flex items-center gap-2">
            <a
              href="/counter"
              className="hidden md:inline-flex items-center gap-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold px-3 py-2 rounded-lg border border-neutral-700 transition"
            >
              Counter Screen →
            </a>

            <button
              onClick={() =>
                alert('AI Voice Agent Demo: Step 6 mein hum yahan Vapi Live Call SDK connect karenge!')
              }
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold px-3.5 py-2 rounded-lg transition"
            >
              <PhoneCall className="w-4 h-4" />
              <span className="hidden sm:inline">Order via AI Call</span>
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 bg-yellow-400 hover:bg-yellow-300 text-black font-bold px-4 py-2 rounded-lg transition"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Rs. {totalAmount}</span>
              {totalCount > 0 && (
                <span className="bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">
                  {totalCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero & Search */}
      <section className="max-w-6xl mx-auto px-4 pt-6 pb-4">
        <div className="bg-gradient-to-r from-neutral-900 via-neutral-900 to-red-950/40 border border-neutral-800 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider bg-yellow-400/10 text-yellow-400 px-3 py-1 rounded-full mb-2">
              <Flame className="w-3.5 h-3.5" /> Ichhra • Iqbal Town • Multan Road
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Craving Cheesy Pizza or Zinger?
            </h2>
            <p className="text-neutral-400 text-sm mt-1">
              Order online in 30 seconds or talk to our 24/7 AI Order Assistant.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search Fajita, Deal 5, Zinger..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-700 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-yellow-400"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto py-4">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSearchQuery('');
                setActiveCategory(cat);
              }}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition ${activeCategory === cat && !searchQuery
                  ? 'bg-yellow-400 text-black'
                  : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800 border border-neutral-800'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Menu Grid with Photos */}
      <main className="max-w-6xl mx-auto px-4 pb-20">
        {loading ? (
          <div className="text-center py-20 text-neutral-400">Loading AZFC Menu from Supabase...</div>
        ) : filteredMenu.length === 0 ? (
          <div className="text-center py-20 text-neutral-400">
            No items found. Check `.env.local` keys if menu is empty.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredMenu.map((item) => {
              const sizes = Object.keys(item.prices);
              const currentSize = selectedSizes[item.id] || sizes[0];
              const currentPrice = item.prices[currentSize];

              return (
                <div
                  key={item.id}
                  className="bg-neutral-900 border border-neutral-800 hover:border-yellow-400/50 rounded-2xl overflow-hidden flex flex-col justify-between transition group"
                >
                  <div>
                    {/* Item Image */}
                    <div className="relative h-44 w-full bg-neutral-800 overflow-hidden">
                      <img
                        src={
                          item.image_url ||
                          'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80'
                        }
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute top-3 right-3 bg-black/80 backdrop-blur text-yellow-400 font-extrabold text-sm px-3 py-1 rounded-lg border border-yellow-400/30">
                        Rs. {currentPrice}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <div className="p-5 pb-0">
                      <h3 className="font-bold text-lg text-white">{item.name}</h3>
                      <p className="text-neutral-400 text-xs mt-1.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Sizes & Add Button */}
                  <div className="p-5 pt-4 mt-4 border-t border-neutral-800/80">
                    {sizes.length > 1 && (
                      <div className="grid grid-cols-2 gap-1.5 mb-3">
                        {sizes.map((size) => (
                          <button
                            key={size}
                            onClick={() =>
                              setSelectedSizes((prev) => ({ ...prev, [item.id]: size }))
                            }
                            className={`text-xs py-1.5 px-2 rounded-lg border font-medium transition ${currentSize === size
                                ? 'bg-yellow-400 text-black border-yellow-400 font-bold'
                                : 'bg-neutral-950 text-neutral-300 border-neutral-800 hover:border-neutral-600'
                              }`}
                          >
                            {size} • Rs.{item.prices[size]}
                          </button>
                        ))}
                      </div>
                    )}

                    <button
                      onClick={() => addToCart(item)}
                      className="w-full bg-red-600 hover:bg-red-500 text-white font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition"
                    >
                      <Plus className="w-4 h-4" /> Add to Order
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Slide-over Cart & Checkout Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-neutral-900 h-full flex flex-col border-l border-neutral-800">
            <div className="p-4 border-b border-neutral-800 flex items-center justify-between">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-yellow-400" /> Your Order
              </h2>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setOrderSuccess(null);
                }}
                className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {orderSuccess ? (
                <div className="bg-emerald-950/50 border border-emerald-700 rounded-2xl p-6 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                  <h3 className="text-xl font-bold text-white">Order Confirmed!</h3>
                  <p className="text-sm text-neutral-300">
                    Order ID: <span className="font-mono font-bold text-yellow-400">{orderSuccess}</span>
                  </p>
                  <p className="text-xs text-neutral-400">
                    Aapka order live Counter & Kitchen screen par bhej diya gaya hai! Delivery in 35–45 mins.
                  </p>
                </div>
              ) : cart.length === 0 ? (
                <p className="text-center text-neutral-500 py-16">Your cart is empty.</p>
              ) : (
                <>
                  {/* Cart Items */}
                  <div className="space-y-2.5">
                    {cart.map((item) => (
                      <div
                        key={item.key}
                        className="bg-neutral-950 border border-neutral-800 p-3 rounded-xl flex items-center justify-between gap-2"
                      >
                        <div>
                          <p className="font-semibold text-sm">{item.name}</p>
                          <p className="text-xs text-neutral-400">
                            {item.size} • Rs. {item.price * item.qty}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQty(item.key, -1)}
                            className="p-1 bg-neutral-800 rounded-md hover:bg-neutral-700"
                          >
                            {item.qty === 1 ? <Trash2 className="w-3.5 h-3.5 text-red-400" /> : <Minus className="w-3.5 h-3.5" />}
                          </button>
                          <span className="text-sm font-bold w-5 text-center">{item.qty}</span>
                          <button
                            onClick={() => updateQty(item.key, 1)}
                            className="p-1 bg-neutral-800 rounded-md hover:bg-neutral-700"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Minimum Order Warning */}
                  {totalAmount < MIN_ORDER && (
                    <div className="bg-red-950/50 border border-red-800 text-red-300 text-xs p-3 rounded-xl">
                      Minimum order for Free Delivery is <strong>Rs. {MIN_ORDER}</strong>. Add Rs.{' '}
                      {MIN_ORDER - totalAmount} more.
                    </div>
                  )}

                  {/* Checkout Form */}
                  <form onSubmit={placeOrder} className="space-y-3 pt-2 border-t border-neutral-800">
                    <h3 className="font-bold text-sm text-yellow-400">Delivery Details (Cash on Delivery)</h3>
                    <input
                      required
                      type="text"
                      placeholder="Your Name (e.g. Bilal Ahmed)"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-sm"
                    />
                    <input
                      required
                      type="tel"
                      placeholder="Mobile Number (e.g. 0300-1234567)"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-sm"
                    />
                    <textarea
                      required
                      rows={2}
                      placeholder="Complete House / Street Address in Lahore"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Special Instructions (Extra spicy, cold drink flavor...)"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-sm"
                    />

                    <div className="bg-neutral-950 p-3 rounded-xl space-y-1 text-sm">
                      <div className="flex justify-between text-neutral-400">
                        <span>Delivery Fee</span>
                        <span className="text-emerald-400 font-semibold">FREE</span>
                      </div>
                      <div className="flex justify-between font-bold text-base pt-1 border-t border-neutral-800">
                        <span>Total Payable</span>
                        <span className="text-yellow-400">Rs. {totalAmount}</span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting || totalAmount < MIN_ORDER}
                      className="w-full bg-yellow-400 hover:bg-yellow-300 disabled:bg-neutral-700 disabled:text-neutral-400 text-black font-extrabold py-3 rounded-xl transition"
                    >
                      {isSubmitting ? 'Placing Order...' : `Confirm Order • Rs. ${totalAmount}`}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}