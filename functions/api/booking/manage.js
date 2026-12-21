// /api/booking/manage: the link in the invitation.
// GET ?token=…&locale=… describes the booking; POST { token, action: "cancel" | "move", start? } changes it.
import { describe, change } from '../../../lib/booking-flow.js';
import { readJsonBody } from '../../../lib/enquiry.js';

const HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: HEADERS });

export async function onRequest({ request, env }) {
    const url = new URL(request.url);
    if (request.method === 'GET') {
        const locale = url.searchParams.get('locale') === 'de' ? 'de' : 'en';
        const result = await describe(env, url.searchParams.get('token') || '', locale);
        return json(result.body, result.status);
    }
    if (request.method !== 'POST') return json({ ok: false, error: 'Use GET or POST.' }, 405);
    if (!/^application\/json\b/i.test(request.headers.get('content-type') || '')) return json({ ok: false, error: 'Send JSON.' }, 415);
    const body = await readJsonBody(request, 4 * 1024);
    if (body.tooLarge || body.invalid) return json({ ok: false, error: 'The body must be small JSON.' }, 400);
    const result = await change(env, body.value);
    return json(result.body, result.status);
}
