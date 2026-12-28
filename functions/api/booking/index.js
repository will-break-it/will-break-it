// POST /api/booking: book a call. A free call is booked at once; a paid call
// answers with the Stripe Checkout address the visitor is sent to.
// GET describes the endpoint, like /api/enquiry does.
import { book } from '../../../lib/booking-flow.js';
import { CALLS } from '../../../lib/booking.js';
import { readJsonBody } from '../../../lib/enquiry.js';

const HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: HEADERS });

export async function onRequest({ request, env }) {
    if (request.method === 'GET' || request.method === 'HEAD') {
        return json({
            endpoint: 'POST https://williwolff.com/api/booking',
            required: ['call', 'start', 'email'],
            optional: ['name', 'topic', 'locale', 'waiver'],
            call: Object.fromEntries(Object.entries(CALLS)
                .filter(([, call]) => !call.retired)
                .map(([k, v]) => [k, { minutes: v.minutes, price_eur: v.price / 100 }])),
            slots: 'GET https://williwolff.com/api/booking/slots?call=<call>',
            paid_calls: 'Answer with checkout_url; the booking holds only once a person has paid there.',
        });
    }
    if (request.method !== 'POST') return json({ ok: false, error: 'Use POST with a JSON body.' }, 405);
    // JSON only, so other websites cannot post bookings through their visitors (see enquiry.js).
    if (!/^application\/json\b/i.test(request.headers.get('content-type') || '')) return json({ ok: false, error: 'Send JSON.' }, 415);
    const body = await readJsonBody(request, 16 * 1024);
    if (body.tooLarge) return json({ ok: false, error: 'Too large.' }, 413);
    if (body.invalid) return json({ ok: false, error: 'The body must be JSON.' }, 400);
    const result = await book(body.value, env, request.headers.get('cf-connecting-ip'));
    return json(result.body, result.status);
}
