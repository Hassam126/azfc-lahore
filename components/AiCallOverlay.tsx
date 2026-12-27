'use client';

import { useEffect, useState } from 'react';
import { PhoneOff, UtensilsCrossed, CheckCircle2, Mic, MicOff, X } from 'lucide-react';

export interface OrderFormState {
    customer_name: string;
    customer_phone: string;
    delivery_address: string;
    landmark: string;
    items: string;
    total_amount: string;
}

interface AiCallOverlayProps {
    vapi: any; // your existing Vapi client instance
    isOpen: boolean;
    onClose: () => void;
    menuItems?: Array<{ id: number; name: string; category?: string; prices?: any }>;
}

const STORAGE_KEY = 'azfc_customer_details';

export default function AiCallOverlay({
    vapi,
    isOpen,
    onClose,
    menuItems = [],
}: AiCallOverlayProps) {
    const [status, setStatus] = useState<'connecting' | 'active' | 'ended'>('connecting');
    const [isMuted, setIsMuted] = useState(false);
    const [subtitle, setSubtitle] = useState('Connecting to AZFC AI assistant...');
    const [speaker, setSpeaker] = useState<'assistant' | 'user'>('assistant');
    const [showMenu, setShowMenu] = useState(false);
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

    // 1. Load saved customer details for repeat orders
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

    // 2. Listen to Vapi live transcripts & client-side tool calls
    useEffect(() => {
        if (!vapi || !isOpen) return;

        const onCallStart = () => {
            setStatus('active');
            setSubtitle('Salam! Tell me what you would like to order today.');
        };

        const onCallEnd = () => {
            setStatus('ended');
        };

        const onMessage = (message: any) => {
            // Live Subtitles
            if (message?.type === 'transcript') {
                setSpeaker(message.role === 'user' ? 'user' : 'assistant');
                if (message.transcript) {
                    setSubtitle(message.transcript);
                }
            }

            // Live Auto-Fill Form & Show Menu Tool Calls
            if (message?.type === 'tool-calls') {
                const calls = message.toolCallList || message.toolCalls || [];
                for (const call of calls) {
                    const name = call?.function?.name;
                    const rawArgs = call?.function?.arguments;
                    const args =
                        typeof rawArgs === 'string'
                            ? (() => {
                                try {
                                    return JSON.parse(rawArgs);
                                } catch {
                                    return {};
                                }
                            })()
                            : rawArgs || {};

                    if (name === 'UpdateOrderForm') {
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

                    if (name === 'ShowMenu') {
                        setShowMenu(true);
                    }
                }
            }
        };

        vapi.on('call-start', onCallStart);
        vapi.on('call-end', onCallEnd);
        vapi.on('message', onMessage);

        return () => {
            vapi.off('call-start', onCallStart);
            vapi.off('call-end', onCallEnd);
            vapi.off('message', onMessage);
        };
    }, [vapi, isOpen]);

    const handleChange = (field: keyof OrderFormState, value: string) => {
        setForm((prev) => {
            const next = { ...prev, [field]: value };
            // Remember identity for next time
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

    const toggleMute = () => {
        if (!vapi) return;
        const next = !isMuted;
        vapi.setMuted(next);
        setIsMuted(next);
    };

    const endCall = () => {
        if (vapi) vapi.stop();
        onClose();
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

            setOrderConfirmed(data?.results?.[0]?.result || 'Order confirmed!');
            if (vapi) vapi.stop();
        } catch (err: any) {
            setErrorMsg(err?.message || 'Could not confirm order');
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm">
            <div className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-white shadow-2xl">
                {/* Top Bar */}
                <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
                    <div className="flex items-center gap-2">
                        <span
                            className={`h-2.5 w-2.5 rounded-full ${status === 'active' ? 'animate-pulse bg-emerald-500' : 'bg-amber-400'
                                }`}
                        />
                        <span className="text-sm font-semibold">
                            {status === 'active' ? 'AZFC AI Call Live' : 'Connecting...'}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setShowMenu((v) => !v)}
                            className="flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1 text-xs hover:bg-zinc-800"
                        >
                            <UtensilsCrossed className="h-3.5 w-3.5" />
                            {showMenu ? 'Hide Menu' : 'Show Menu'}
                        </button>
                        <button
                            type="button"
                            onClick={endCall}
                            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* Live Subtitles */}
                <div className="border-b border-zinc-800 bg-zinc-900/70 px-4 py-3">
                    <p className="mb-1 text-[11px] uppercase tracking-wider text-zinc-400">
                        {speaker === 'user' ? 'You said' : 'AI Agent'}
                    </p>
                    <p className="text-sm leading-relaxed text-zinc-100">{subtitle}</p>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {/* Optional Menu Drawer */}
                    {showMenu && (
                        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-3">
                            <p className="mb-2 text-xs font-semibold text-amber-400">AZFC Quick Menu</p>
                            {menuItems.length > 0 ? (
                                <div className="grid max-h-40 grid-cols-1 gap-1.5 overflow-y-auto text-xs">
                                    {menuItems.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between rounded-lg bg-zinc-950 px-2.5 py-1.5"
                                        >
                                            <span>{item.name}</span>
                                            <span className="text-zinc-400">
                                                {item.category || ''}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-zinc-400">
                                    Ask the AI agent about Zinger Burgers, Pizzas, or Deals!
                                </p>
                            )}
                        </div>
                    )}

                    {/* Confirmation State */}
                    {orderConfirmed ? (
                        <div className="flex flex-col items-center gap-2 rounded-xl border border-emerald-700/50 bg-emerald-950/30 p-5 text-center">
                            <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                            <p className="text-sm font-medium text-emerald-200">{orderConfirmed}</p>
                            <button
                                type="button"
                                onClick={onClose}
                                className="mt-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                            >
                                Done
                            </button>
                        </div>
                    ) : (
                        /* Auto-Filling Editable Form */
                        <form onSubmit={handleConfirmOrder} className="space-y-2.5">
                            <p className="text-xs text-zinc-400">
                                Speak to auto-fill, or tap any box to type/fix directly:
                            </p>

                            <input
                                type="text"
                                placeholder="Your Name"
                                value={form.customer_name}
                                onChange={(e) => handleChange('customer_name', e.target.value)}
                                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none"
                            />

                            <input
                                type="tel"
                                placeholder="Phone / WhatsApp (e.g. 03001234567)"
                                value={form.customer_phone}
                                onChange={(e) => handleChange('customer_phone', e.target.value)}
                                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none"
                            />

                            <input
                                type="text"
                                placeholder="Delivery Address"
                                value={form.delivery_address}
                                onChange={(e) => handleChange('delivery_address', e.target.value)}
                                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none"
                            />

                            <input
                                type="text"
                                placeholder="Landmark (optional)"
                                value={form.landmark}
                                onChange={(e) => handleChange('landmark', e.target.value)}
                                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none"
                            />

                            <textarea
                                rows={2}
                                placeholder="Order Items (e.g. 2 Zinger Burgers, 1 Pepsi)"
                                value={form.items}
                                onChange={(e) => handleChange('items', e.target.value)}
                                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none"
                            />

                            <input
                                type="number"
                                placeholder="Total Amount (PKR)"
                                value={form.total_amount}
                                onChange={(e) => handleChange('total_amount', e.target.value)}
                                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none"
                            />

                            {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-60"
                            >
                                {submitting ? 'Placing Order...' : 'Confirm & Place Order'}
                            </button>
                        </form>
                    )}
                </div>

                {/* Bottom Call Controls */}
                <div className="flex items-center justify-center gap-4 border-t border-zinc-800 bg-zinc-900/60 px-4 py-3">
                    <button
                        type="button"
                        onClick={toggleMute}
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-800 text-white hover:bg-zinc-700"
                        title={isMuted ? 'Unmute' : 'Mute'}
                    >
                        {isMuted ? <MicOff className="h-5 w-5 text-red-400" /> : <Mic className="h-5 w-5" />}
                    </button>
                    <button
                        type="button"
                        onClick={endCall}
                        className="flex h-11 items-center gap-2 rounded-full bg-red-600 px-5 text-sm font-semibold text-white hover:bg-red-500"
                    >
                        <PhoneOff className="h-4 w-4" />
                        End Call
                    </button>
                </div>
            </div>
        </div>
    );
}