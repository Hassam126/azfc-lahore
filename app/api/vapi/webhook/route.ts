import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function normalizeItems(rawItems: any): any[] {
    if (Array.isArray(rawItems)) return rawItems;

    if (typeof rawItems === 'string') {
        const trimmed = rawItems.trim();
        if (!trimmed) return [];
        // Try parsing if Vapi sent a JSON string like '[{"name":"Zinger","qty":1}]'
        try {
            const parsed = JSON.parse(trimmed);
            if (Array.isArray(parsed)) return parsed;
        } catch {
            // Plain text string like "1 Zinger Burger, 1 Pepsi"
        }
        return [{ name: trimmed, quantity: 1, price: 0 }];
    }

    if (rawItems && typeof rawItems === 'object') {
        return [rawItems];
    }

    return [];
}

export async function POST(req: Request) {
    try {
        const body = await req.json();

        const toolCalls = body?.message?.toolCalls || body?.message?.toolCallList || [];
        const results = [];

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseKey =
            process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        if (!supabaseUrl || !supabaseKey) {
            return NextResponse.json(
                { error: 'Supabase environment variables are missing.' },
                { status: 500 }
            );
        }

        const supabase = createClient(supabaseUrl, supabaseKey);

        for (const toolCall of toolCalls) {
            const name = toolCall?.function?.name;
            const args =
                typeof toolCall?.function?.arguments === 'string'
                    ? JSON.parse(toolCall.function.arguments)
                    : toolCall?.function?.arguments || {};

            if (name === 'PlaceOrder' || name === 'placeOrder') {
                const orderNumber = `AZFC-AI-${Date.now().toString().slice(-6)}`;
                const safeItems = normalizeItems(args.items);

                const { error } = await supabase.from('orders').insert([
                    {
                        order_number: orderNumber,
                        branch_id: 1,
                        customer_name:
                            args.customerName || args.customer_name || args.name || 'AI Call Customer',
                        customer_phone:
                            args.phone || args.customerPhone || args.customer_phone || 'Not provided',
                        delivery_address:
                            args.address || args.deliveryAddress || args.delivery_address || 'Not provided',
                        landmark: args.landmark || null,
                        source: 'AI_CALL',
                        status: 'NEW',
                        items: safeItems,
                        total_amount: Math.round(
                            Number(args.total || args.totalPrice || args.total_amount || 0)
                        ),
                        notes: args.notes || 'Ordered via AI Voice Assistant',
                    },
                ]);

                if (error) {
                    console.error('Supabase insert error:', error);
                    results.push({
                        toolCallId: toolCall.id,
                        result: `Order save failed: ${error.message}`,
                    });
                } else {
                    results.push({
                        toolCallId: toolCall.id,
                        result: `Order ${orderNumber} successfully placed and saved! Confirm to the customer that their order is on the way.`,
                    });
                }
            }
        }

        return NextResponse.json({ results }, { status: 200 });
    } catch (err: any) {
        console.error('Vapi webhook error:', err);
        return NextResponse.json({ error: err?.message || 'Webhook failed' }, { status: 500 });
    }
}