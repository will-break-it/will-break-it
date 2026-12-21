// GET /api/booking/slots?call=intro|short|hour: the free start times, as UTC ISO strings.
import { slots } from '../../../lib/booking-flow.js';

export async function onRequest({ request, env }) {
    const call = new URL(request.url).searchParams.get('call') || '';
    const result = await slots(env, call);
    // A short cache keeps a busy page from asking Google on every view.
    const cache = result.status === 200 ? 'public, max-age=60' : 'no-store';
    return new Response(JSON.stringify(result.body), { status: result.status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache } });
}
