'use client';

import { useEffect, useRef, useState } from 'react';
import Vapi from '@vapi-ai/web';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Mic,
  Phone,
  PhoneCall,
  PhoneOff,
  Truck,
  UtensilsCrossed,
  Volume2,
  X,
} from 'lucide-react';
import { useShopData } from '@/lib/data';
import { formatPrice, getImageSrc, isDealCategory } from '@/lib/format';
import { SITE, telHref } from '@/lib/site';
import { Button, ButtonLink, buttonStyles } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { FoodImage } from '@/components/shop/food-image';

interface OrderFormState {
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  landmark: string;
  items: string;
  total_amount: string;
}

type CallViewMode = 'voice' | 'menu' | 'form';

const STORAGE_KEY = 'azfc_customer_details';

export function Hero() {
  const { menu, settings } = useShopData();
  const showcase = menu.filter((m) => isDealCategory(m.category) && getImageSrc(m)).slice(0, 2);

  const vapiRef = useRef<Vapi | null>(null);
  const [callStatus, setCallStatus] = useState<'idle' | 'connecting' | 'active'>('idle');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  // Smart Screen Flow: start clean ('voice') -> 'menu' -> 'form'
  const [viewMode, setViewMode] = useState<CallViewMode>('voice');
  const [menuSearch, setMenuSearch] = useState('');
  const [subtitle, setSubtitle] = useState('Connecting to AZFC AI Assistant...');
  const [speaker, setSpeaker] = useState<'assistant' | 'user'>('assistant');
  const [submitting, setSubmitting] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [form, setForm] = useState<OrderFormState>({
    customer_name: '',
    customer_phone: '',
    delivery_address: '',
    landmark: '',
    items: '',
    total_amount: '',
  });

  // Load saved customer details from localStorage for repeat orders
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setForm((prev) => ({
          ...prev,
          customer_name: parsed.customer_name || '',
          customer_phone: parsed.customer_phone || '',
          delivery_address: parsed.delivery_address || '',
          landmark: parsed.landmark || '',
        }));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
    if (!publicKey) return;

    const vapi = new Vapi(publicKey);
    vapiRef.current = vapi;

    vapi.on('call-start', () => {
      setCallStatus('active');
      setCallDuration(0);
      setViewMode('voice'); // Start with clean voice screen (NO form yet)
      setMenuSearch('');
      setOrderConfirmed(null);
      setErrorMsg(null);
      setSubtitle('Salam! Tell me what you would like to eat today.');
    });

    vapi.on('call-end', () => {
      setCallStatus('idle');
      setIsSpeaking(false);
      setCallDuration(0);
      setViewMode('voice');
      setMenuSearch('');
    });

    vapi.on('speech-start', () => setIsSpeaking(true));
    vapi.on('speech-end', () => setIsSpeaking(false));

    vapi.on('message', (message: any) => {
      // 1. Live Subtitles + smart menu filter backup
      if (message?.type === 'transcript' && message?.transcript) {
        const text = String(message.transcript);
        setSpeaker(message.role === 'user' ? 'user' : 'assistant');
        setSubtitle(text);

        if (message.role === 'user' && message.transcriptType === 'final') {
          const lower = text.toLowerCase();
          if (lower.includes('menu') || lower.includes('show me') || lower.includes('what do you have')) {
            setViewMode('menu');
            setMenuSearch('');
          } else if (lower.includes('zinger')) {
            setViewMode('menu');
            setMenuSearch('zinger');
          } else if (lower.includes('pizza')) {
            setViewMode('menu');
            setMenuSearch('pizza');
          } else if (lower.includes('burger')) {
            setViewMode('menu');
            setMenuSearch('burger');
          } else if (lower.includes('deal')) {
            setViewMode('menu');
            setMenuSearch('deal');
          }
        }
      }

      // 2. Vapi Tool Calls -> Switch screen & auto-fill form
      if (message?.type === 'tool-calls') {
        const calls = message.toolCallList || message.toolCalls || [];
        for (const call of calls) {
          const name = call?.function?.name;
          const rawArgs = call?.function?.arguments;
          let args: any = {};

          if (typeof rawArgs === 'string') {
            try {
              args = JSON.parse(rawArgs);
            } catch {
              args = {};
            }
          } else if (rawArgs && typeof rawArgs === 'object') {
            args = rawArgs;
          }

          if (name === 'ShowMenu') {
            setViewMode('menu');
            setMenuSearch(args.query || args.category || args.item || '');
          }

          if (name === 'UpdateOrderForm') {
            // Switch to form ONLY when AI starts collecting/confirming order details
            setViewMode('form');
            setForm((prev) => ({
              ...prev,
              ...(args.customer_name ? { customer_name: String(args.customer_name) } : {}),
              ...(args.customer_phone ? { customer_phone: String(args.customer_phone) } : {}),
              ...(args.delivery_address ? { delivery_address: String(args.delivery_address) } : {}),
              ...(args.landmark ? { landmark: String(args.landmark) } : {}),
              ...(args.items
                ? {
                  items: Array.isArray(args.items)
                    ? args.items
                      .map((i: any) => (typeof i === 'string' ? i : `${i.qty || 1}x ${i.name}`))
                      .join(', ')
                    : String(args.items),
                }
                : {}),
              ...(args.total_amount || args.total
                ? { total_amount: String(args.total_amount || args.total) }
                : {}),
            }));
          }
        }
      }
    });

    vapi.on('error', (err) => {
      console.error('Vapi error:', err);
      setCallStatus('idle');
      setIsSpeaking(false);
      setCallDuration(0);
    });

    return () => {
      vapi.stop();
    };
  }, []);

  useEffect(() => {
    if (callStatus !== 'active') return;
    const interval = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [callStatus]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const filteredMenu = menuSearch.trim()
    ? menu.filter(
      (m) =>
        m.name.toLowerCase().includes(menuSearch.toLowerCase()) ||
        m.category.toLowerCase().includes(menuSearch.toLowerCase())
    )
    : menu;

  const handleFormChange = (field: keyof OrderFormState, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (['customer_name', 'customer_phone', 'delivery_address', 'landmark'].includes(field)) {
        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
              customer_name: next.customer_name,
              customer_phone: next.customer_phone,
              delivery_address: next.delivery_address,
              landmark: next.landmark,
            })
          );
        } catch {
          // ignore
        }
      }
      return next;
    });
  };

  const handleAiCall = async () => {
    const vapi = vapiRef.current;
    const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

    if (!vapi || !assistantId) {
      alert('Vapi keys are missing in Vercel Environment Variables.');
      return;
    }

    if (callStatus === 'active' || callStatus === 'connecting') {
      vapi.stop();
      setCallStatus('idle');
      setIsSpeaking(false);
      setCallDuration(0);
      setViewMode('voice');
      setMenuSearch('');
      return;
    }

    try {
      setCallStatus('connecting');
      setViewMode('voice');
      setMenuSearch('');
      setOrderConfirmed(null);
      setErrorMsg(null);
      setSubtitle('Connecting call...');

      await vapi.start(assistantId, {
        variableValues: {
          customer_name: form.customer_name || '',
          customer_phone: form.customer_phone || '',
          delivery_address: form.delivery_address || '',
        },
      });
    } catch (err) {
      console.error('Failed to start Vapi call:', err);
      setCallStatus('idle');
      setIsSpeaking(false);
      setCallDuration(0);
    }
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!form.customer_name || !form.customer_phone || !form.delivery_address || !form.items) {
      setErrorMsg('Please fill name, phone, address, and items.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/vapi/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: {
            toolCalls: [
              {
                id: `ui-${Date.now()}`,
                function: {
                  name: 'PlaceOrder',
                  arguments: {
                    customer_name: form.customer_name,
                    customer_phone: form.customer_phone,
                    delivery_address: form.delivery_address,
                    landmark: form.landmark || null,
                    items: form.items,
                    total_amount: Number(form.total_amount) || 0,
                    notes: 'Confirmed via live AI Call Form',
                  },
                },
              },
            ],
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to place order');
      }

      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            customer_name: form.customer_name,
            customer_phone: form.customer_phone,
            delivery_address: form.delivery_address,
            landmark: form.landmark,
          })
        );
      } catch {
        // ignore
      }

      setOrderConfirmed(data?.results?.[0]?.result || 'Order confirmed and saved!');
      vapiRef.current?.stop();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not confirm order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="overflow-hidden bg-brand text-white">
        <Container className="grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-12">
          <div>
            <p className="mb-4 inline-block animate-rise rounded-full bg-accent px-4 py-1 text-sm font-bold text-ink">
              {settings.tagline}
            </p>
            <h1 className="animate-rise font-display text-4xl font-black uppercase leading-none sm:text-5xl">
              Pizza, zinger <span className="text-accent">& deals</span> at your door.
            </h1>
            <p className="mt-5 max-w-md animate-rise [animation-delay:150ms] text-lg text-white/85">
              Fresh from our Iqbal Town kitchen. Order online and pay cash on delivery, or talk to our 24/7 AI Order Assistant.
            </p>
            <div className="mt-7 flex animate-rise flex-wrap gap-3 [animation-delay:250ms]">
              <ButtonLink href="/menu" variant="secondary" size="lg">
                Order now
              </ButtonLink>
              <ButtonLink href="/deals" variant="flame" size="lg">
                See deals
              </ButtonLink>
              <Button
                variant="secondary"
                size="lg"
                onClick={handleAiCall}
                disabled={callStatus === 'connecting'}
              >
                {callStatus === 'active' ? (
                  <>
                    <PhoneOff className="h-4 w-4" /> End AI Call
                  </>
                ) : callStatus === 'connecting' ? (
                  <>
                    <PhoneCall className="h-4 w-4 animate-pulse" /> Connecting...
                  </>
                ) : (
                  <>
                    <PhoneCall className="h-4 w-4" /> Order via AI Call
                  </>
                )}
              </Button>
              <a
                href={telHref(SITE.phone)}
                className={buttonStyles({
                  variant: 'ghost',
                  size: 'lg',
                  className: 'text-white hover:bg-white/10 hover:text-white',
                })}
              >
                <Phone className="h-4 w-4" /> Call us
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-sm font-bold">
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-accent" /> {settings.delivery_time}
              </span>
              <span className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-accent" /> Free over {formatPrice(settings.min_order)}
              </span>
            </div>
          </div>

          {showcase.length > 0 && (
            <div className="relative mx-auto flex w-full max-w-lg items-center justify-center">
              {showcase.map((item, i) => (
                <div
                  key={item.id}
                  className={`w-3/5 animate-float rounded-3xl ${i ? '[animation-delay:-2.5s]' : ''
                    } bg-white p-3 shadow-2xl shadow-black/30 ${i === 0 ? 'z-10 -rotate-6' : '-ml-10 translate-y-8 rotate-6'
                    }`}
                >
                  <FoodImage item={item} className="aspect-square w-full rounded-2xl" />
                </div>
              ))}
            </div>
          )}
        </Container>
      </section>

      <div aria-hidden className="overflow-hidden bg-accent py-2 font-display text-xl font-black uppercase text-ink">
        <div className="flex w-max animate-marquee whitespace-nowrap">
          {[0, 1].map((n) => (
            <span key={n}>{'Pizza ★ Zinger ★ Burgers ★ Deals ★ Free home delivery ★ '.repeat(3)}</span>
          ))}
        </div>
      </div>

      {/* Smart Calling Screen Overlay: voice -> menu -> form */}
      {(callStatus !== 'idle' || orderConfirmed) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/10 bg-neutral-900 text-white shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${callStatus === 'connecting'
                      ? 'bg-yellow-500'
                      : isSpeaking
                        ? 'bg-red-600'
                        : 'bg-emerald-600'
                    }`}
                >
                  {callStatus === 'connecting' ? (
                    <PhoneCall className="h-4 w-4 animate-pulse text-white" />
                  ) : isSpeaking ? (
                    <Volume2 className="h-4 w-4 text-white" />
                  ) : (
                    <Mic className="h-4 w-4 text-white" />
                  )}
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold uppercase tracking-wide">
                    AZFC AI Assistant
                  </h3>
                  <p className="text-xs text-neutral-400">
                    {orderConfirmed
                      ? 'Order Confirmed'
                      : callStatus === 'connecting'
                        ? 'Connecting...'
                        : isSpeaking
                          ? 'AI is speaking...'
                          : `Listening • ${formatTime(callDuration)}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {!orderConfirmed && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setViewMode(viewMode === 'menu' ? 'voice' : 'menu');
                        setMenuSearch('');
                      }}
                      className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${viewMode === 'menu'
                          ? 'border-accent bg-accent text-ink'
                          : 'border-white/15 hover:bg-white/10'
                        }`}
                    >
                      <UtensilsCrossed className="h-3.5 w-3.5" />
                      Menu
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode(viewMode === 'form' ? 'voice' : 'form')}
                      className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${viewMode === 'form'
                          ? 'border-accent bg-accent text-ink'
                          : 'border-white/15 hover:bg-white/10'
                        }`}
                    >
                      <ClipboardList className="h-3.5 w-3.5" />
                      Form
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    vapiRef.current?.stop();
                    setCallStatus('idle');
                    setOrderConfirmed(null);
                  }}
                  className="rounded-full p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Live Subtitles */}
            {!orderConfirmed && (
              <div className="border-b border-white/10 bg-black/40 px-5 py-3">
                <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  {speaker === 'user' ? 'You said' : 'AI Agent'}
                </p>
                <p className="text-sm leading-snug text-white">{subtitle}</p>
              </div>
            )}

            {/* Dynamic Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {orderConfirmed ? (
                <div className="flex flex-col items-center gap-3 py-6 text-center">
                  <CheckCircle2 className="h-12 w-12 text-emerald-400" />
                  <p className="text-sm font-medium text-emerald-200">{orderConfirmed}</p>
                  <button
                    type="button"
                    onClick={() => setOrderConfirmed(null)}
                    className="mt-2 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
                  >
                    Done
                  </button>
                </div>
              ) : viewMode === 'voice' ? (
                /* 1. CLEAN VOICE-FIRST SCREEN (Default when call starts) */
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="relative mb-5 flex h-24 w-24 items-center justify-center">
                    <span
                      className={`absolute inline-flex h-full w-full rounded-full opacity-40 ${callStatus === 'connecting'
                          ? 'animate-ping bg-yellow-500'
                          : isSpeaking
                            ? 'animate-ping bg-red-500'
                            : 'animate-pulse bg-emerald-500'
                        }`}
                    />
                    <div
                      className={`relative flex h-20 w-20 items-center justify-center rounded-full shadow-lg ${callStatus === 'connecting'
                          ? 'bg-yellow-500'
                          : isSpeaking
                            ? 'bg-red-600'
                            : 'bg-emerald-600'
                        }`}
                    >
                      {callStatus === 'connecting' ? (
                        <PhoneCall className="h-8 w-8 animate-pulse text-white" />
                      ) : isSpeaking ? (
                        <Volume2 className="h-8 w-8 text-white" />
                      ) : (
                        <Mic className="h-8 w-8 text-white" />
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-neutral-300">
                    Ask for <span className="font-semibold text-white">"Zinger"</span>,{' '}
                    <span className="font-semibold text-white">"Pizza"</span>, or{' '}
                    <span className="font-semibold text-white">"Show me the menu"</span>
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    The menu and order form will appear automatically as you talk.
                  </p>
                </div>
              ) : viewMode === 'menu' ? (
                /* 2. SMART MENU VIEW (Filtered by what the customer asks for) */
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wide text-accent">
                      {menuSearch ? `Showing: "${menuSearch}"` : 'AZFC Full Menu'}
                    </p>
                    {menuSearch && (
                      <button
                        type="button"
                        onClick={() => setMenuSearch('')}
                        className="text-xs text-neutral-400 underline hover:text-white"
                      >
                        Show all
                      </button>
                    )}
                  </div>

                  <div className="grid max-h-64 gap-2 overflow-y-auto">
                    {filteredMenu.length > 0 ? (
                      filteredMenu.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 p-2.5"
                        >
                          {getImageSrc(item) && (
                            <FoodImage
                              item={item}
                              className="h-12 w-12 shrink-0 rounded-lg object-cover"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-white">{item.name}</p>
                            <p className="text-xs text-neutral-400">{item.category}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="py-4 text-center text-xs text-neutral-400">
                        No items matched "{menuSearch}". Ask the AI for something else!
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                /* 3. AUTO-FILLING EDITABLE FORM (Appears when confirming order) */
                <form onSubmit={handleConfirmOrder} className="space-y-2.5">
                  <p className="text-xs text-neutral-400">
                    AI auto-fills as you speak. Please check your details below:
                  </p>

                  <input
                    type="text"
                    placeholder="Your Name"
                    value={form.customer_name}
                    onChange={(e) => handleFormChange('customer_name', e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-accent focus:outline-none"
                  />

                  <input
                    type="tel"
                    placeholder="Phone / WhatsApp (e.g. 03001234567)"
                    value={form.customer_phone}
                    onChange={(e) => handleFormChange('customer_phone', e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-accent focus:outline-none"
                  />

                  <input
                    type="text"
                    placeholder="Delivery Address"
                    value={form.delivery_address}
                    onChange={(e) => handleFormChange('delivery_address', e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-accent focus:outline-none"
                  />

                  <input
                    type="text"
                    placeholder="Landmark (optional)"
                    value={form.landmark}
                    onChange={(e) => handleFormChange('landmark', e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-accent focus:outline-none"
                  />

                  <textarea
                    rows={2}
                    placeholder="Order Items (e.g. 2 Zinger Burgers)"
                    value={form.items}
                    onChange={(e) => handleFormChange('items', e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-accent focus:outline-none"
                  />

                  <input
                    type="number"
                    placeholder="Total Amount (PKR)"
                    value={form.total_amount}
                    onChange={(e) => handleFormChange('total_amount', e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-accent focus:outline-none"
                  />

                  {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full bg-accent py-3 text-sm font-bold text-ink transition hover:opacity-90 disabled:opacity-60"
                  >
                    {submitting ? 'Placing Order...' : 'Confirm & Place Order'}
                  </button>
                </form>
              )}
            </div>

            {/* Footer Call Control */}
            {!orderConfirmed && (
              <div className="border-t border-white/10 bg-black/30 px-5 py-3">
                <button
                  onClick={handleAiCall}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-red-600 py-3 text-sm font-bold text-white transition hover:bg-red-700 active:scale-95"
                >
                  <PhoneOff className="h-4 w-4" />
                  End AI Call
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}