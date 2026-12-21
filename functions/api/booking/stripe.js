// POST /api/booking/stripe: Stripe's webhook. Only signed events are read.
// Subscribed events: checkout.session.completed, checkout.session.expired.
import { verifyStripe } from '../../../lib/booking.js';
import { paymentDone, paymentExpired } from '../../../lib/booking-flow.js';

export async function onRequest({ request, env }) {
    if (request.method !== 'POST') return new Response('POST only', { status: 405 });
    const body = await request.text();
    if (!await verifyStripe(env.STRIPE_WEBHOOK_SECRET, request.headers.get('stripe-signature'), body)) {
        return new Response('bad signature', { status: 400 });
    }
    const event = JSON.parse(body);
    const session = event.data && event.data.object;
    try {
        let outcome = 'ignored';
        if (event.type === 'checkout.session.completed') outcome = await paymentDone(env, session);
        if (event.type === 'checkout.session.expired') outcome = await paymentExpired(env, session);
        return new Response(JSON.stringify({ received: true, outcome }), { headers: { 'Content-Type': 'application/json' } });
    } catch (error) {
        // A 500 makes Stripe send the event again later.
        console.error('booking-webhook-error', { type: event.type, name: error && error.name, message: error && error.message });
        return new Response('retry', { status: 500 });
    }
}
