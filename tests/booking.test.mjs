// Booking: slots, holds, Stripe and the links in the invitation, against a
// stand-in for Google Calendar and Stripe. No network, no email, no charge.
// Run with `npm test` (builds first) or `node --test tests/booking.test.mjs`.

import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

import { CALLS, candidates, freeSlots, zonedToUtc, verifyStripe, manageToken, readToken, forgetGoogleToken } from '../lib/booking.js';
import { notifySite } from '../lib/enquiry.js';
import { book, paymentDone, paymentExpired, change, slots, describe, forgetBookingCounts } from '../lib/booking-flow.js';
import { onRequest as bookingEndpoint } from '../functions/api/booking/index.js';
import { onRequest as webhook } from '../functions/api/booking/stripe.js';

const H = 3600 * 1000;
// Monday 4 January 2027, 09:00 in Berlin (08:00 UTC).
const NOW = Date.UTC(2027, 0, 4, 8, 0);
const env = {
    GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'secret', GOOGLE_REFRESH_TOKEN: 'refresh',
    STRIPE_SECRET_KEY: 'rk_test', STRIPE_WEBHOOK_SECRET: 'whsec_test', BOOKING_LINK_SECRET: 'links', BREVO_API_KEY: 'brevo',
};

// --- stand-ins -------------------------------------------------------------------
let events, calls, busy, holidays;
const realFetch = globalThis.fetch;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
    events = new Map();
    calls = [];
    busy = [];
    holidays = [];
    forgetGoogleToken();
    forgetBookingCounts();
    globalThis.fetch = async (input, init = {}) => {
        const url = new URL(String(input));
        const method = init.method || 'GET';
        const body = init.body instanceof URLSearchParams ? Object.fromEntries(init.body) : typeof init.body === 'string' ? JSON.parse(init.body) : init.body;
        calls.push({ method, url, body, headers: init.headers });
        if (url.hostname === 'oauth2.googleapis.com') return json({ access_token: 'token', expires_in: 3600 });
        if (url.pathname.endsWith('/freeBusy')) {
            const fromEvents = [...events.values()].map(e => ({ start: e.start.dateTime, end: e.end.dateTime }));
            return json({ calendars: { primary: { busy: [...busy, ...fromEvents] } } });
        }
        if (url.pathname.includes('holiday')) return json({ items: holidays });
        if (url.hostname === 'www.googleapis.com') {
            const id = decodeURIComponent(url.pathname.split('/events/')[1] || '');
            if (method === 'POST') { const e = { ...body, created: new Date().toISOString(), status: 'confirmed' }; events.set(e.id, e); return json(e); }
            if (method === 'GET' && !id) {
                const prop = url.searchParams.get('privateExtendedProperty') || '';
                const [k, v] = prop.split('=');
                return json({ items: [...events.values()].filter(e => e.extendedProperties.private[k] === v) });
            }
            const e = events.get(id);
            if (!e) return new Response('', { status: 404 });
            if (method === 'GET') return json(e);
            if (method === 'DELETE') { events.delete(id); return new Response(null, { status: 204 }); }
            if (method === 'PATCH') { Object.assign(e, body, body.extendedProperties ? { extendedProperties: { private: { ...e.extendedProperties.private, ...body.extendedProperties.private } } } : {}); return json(e); }
        }
        if (url.hostname === 'api.stripe.com' && url.pathname === '/v1/checkout/sessions') return json({ id: 'cs_test_1', url: 'https://checkout.stripe.com/c/pay/cs_test_1' });
        if (url.hostname === 'api.stripe.com' && url.pathname === '/v1/refunds') return json({ id: 're_1', status: 'succeeded' });
        if (url.hostname === 'api.brevo.com') return json({ messageId: '<m>' }, 201);
        return new Response('unexpected ' + url, { status: 500 });
    };
});
afterEach(() => { globalThis.fetch = realFetch; });

const sent = (host, path) => calls.filter(c => c.url.hostname === host && (!path || c.url.pathname.includes(path)));
// Tuesday 5 January 2027, 10:00 in Berlin.
const TUE_10 = Date.UTC(2027, 0, 5, 9, 0);

// --- times -----------------------------------------------------------------------

test('wall clock in Berlin to UTC, winter and summer', () => {
    assert.equal(new Date(zonedToUtc('Europe/Berlin', 2027, 1, 5, 600)).toISOString(), '2027-01-05T09:00:00.000Z');
    assert.equal(new Date(zonedToUtc('Europe/Berlin', 2027, 7, 6, 600)).toISOString(), '2027-07-06T08:00:00.000Z');
});

test('candidates keep to Will\'s call windows and 24 hours notice', () => {
    const list = candidates('hour', NOW);
    assert.ok(list.length > 20);
    for (const { start, end } of list) {
        assert.ok(start >= NOW + 24 * H, 'notice');
        const local = new Date(start).toLocaleString('en-GB', { timeZone: 'Europe/Berlin', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
        assert.doesNotMatch(local, /Sat|Sun/);
        const [hh, mm] = local.split(' ').pop().split(':').map(Number);
        const day = local.split(' ')[0];
        const windows = { Mon: [[600, 720]], Tue: [[600, 720]], Wed: [[720, 840]], Fri: [[540, 720], [780, 900]] }[day];
        assert.ok(windows && windows.some(([a, b]) => hh * 60 + mm >= a && hh * 60 + mm + 60 <= b), local);
        assert.equal(end - start, 60 * 60 * 1000);
    }
    assert.equal(list[0].start, TUE_10, 'Monday 09:00 plus a day: Tuesday 10:00 first');
});

test('a busy period blocks overlapping slots and the buffer around it', () => {
    const list = candidates('intro', NOW).filter(s => s.start < TUE_10 + 3 * H);
    const free = freeSlots(list, [{ start: new Date(TUE_10 + 30 * 60000).toISOString(), end: new Date(TUE_10 + H).toISOString() }]);
    const starts = free.map(s => (s.start - TUE_10) / 60000);
    // Tuesday 10:00 to 12:00, busy 10:30 to 11:00: 10:00 + 15 + 15 buffer touches 10:30 and fits;
    // 11:00 starts right at the end of the busy time, inside its buffer.
    assert.deepEqual(starts, [0, 90]);
});

// --- signatures and links ------------------------------------------------------------

async function sign(body, t = Math.floor(NOW / 1000), secret = env.STRIPE_WEBHOOK_SECRET) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(t + '.' + body));
    return 't=' + t + ',v1=' + Buffer.from(mac).toString('hex');
}

test('Stripe signatures: valid, tampered, too old', async () => {
    const body = '{"a":1}';
    assert.equal(await verifyStripe(env.STRIPE_WEBHOOK_SECRET, await sign(body), body, NOW), true);
    assert.equal(await verifyStripe(env.STRIPE_WEBHOOK_SECRET, await sign(body), '{"a":2}', NOW), false);
    assert.equal(await verifyStripe(env.STRIPE_WEBHOOK_SECRET, await sign(body), body, NOW + 600 * 1000), false);
    assert.equal(await verifyStripe(env.STRIPE_WEBHOOK_SECRET, null, body, NOW), false);
});

test('manage links verify and refuse a changed id', async () => {
    const token = await manageToken(env, 'babc123');
    assert.equal(await readToken(env, token), 'babc123');
    assert.equal(await readToken(env, token.replace('babc123', 'babc124')), null);
    assert.equal(await readToken(env, 'nonsense'), null);
});

// --- booking --------------------------------------------------------------------------

const visitor = { email: 'ada@example.com', name: 'Ada', topic: 'Event sourcing', locale: 'en' };

test('the slots endpoint lists free times and leaves out booked ones', async () => {
    busy = [{ start: new Date(TUE_10).toISOString(), end: new Date(TUE_10 + H).toISOString() }];
    const result = await slots(env, 'intro', NOW);
    assert.equal(result.status, 200);
    assert.ok(!result.body.slots.includes(new Date(TUE_10).toISOString()));
    assert.ok(result.body.slots.length > 20);
    assert.equal((await slots(env, 'nope', NOW)).status, 400);
});

test('a public holiday closes the whole day', async () => {
    holidays = [{ summary: 'Holiday', start: { date: '2027-01-05' }, end: { date: '2027-01-06' } }];
    const result = await slots(env, 'intro', NOW);
    assert.equal(result.status, 200);
    assert.ok(!result.body.slots.some(s => s.startsWith('2027-01-05')));
    assert.ok(result.body.slots.some(s => s.startsWith('2027-01-06')));
});

test('a free intro call is booked at once and Google invites the guest', async () => {
    const result = await book({ ...visitor, call: 'intro', start: new Date(TUE_10).toISOString() }, env, '1.1.1.1', NOW);
    assert.equal(result.status, 200, JSON.stringify(result.body));
    assert.equal(result.body.state, 'confirmed');
    const insert = sent('www.googleapis.com').find(c => c.method === 'POST' && c.url.pathname.endsWith('/events'));
    assert.equal(insert.url.searchParams.get('sendUpdates'), 'all');
    assert.deepEqual(insert.body.attendees, [{ email: 'ada@example.com', displayName: 'Ada' }]);
    assert.match(insert.body.description, /\/book\/\?manage=/);
    assert.equal(sent('api.stripe.com').length, 0);
    assert.equal(sent('api.brevo.com').length, 1, 'Will gets a note');
    const shown = await describe(env, result.body.manage, 'en', NOW);
    assert.equal(shown.body.state, 'confirmed');
    assert.equal(shown.body.call, 'intro');
});

test('the owner gets a readable card and plain text for a new intro and its cancellation', async () => {
    const guest = { ...visitor, name: 'Ada <Example>', topic: 'First & second\n<img src=x>', locale: 'de' };
    const result = await book({ ...guest, call: 'intro', start: new Date(TUE_10).toISOString() }, env, '1.1.1.1', NOW);
    const token = result.body.manage;
    await change(env, { token, action: 'cancel' }, NOW);
    const [booked, cancelled] = sent('api.brevo.com').map(c => c.body);
    assert.equal(booked.replyTo.email, visitor.email);
    assert.match(booked.htmlContent, /A new call is booked/);
    assert.match(cancelled.htmlContent, /The guest cancelled the call/);
    assert.doesNotMatch(cancelled.htmlContent, /Stripe|refund/);
    for (const mail of [booked, cancelled]) {
        assert.match(mail.htmlContent, /5 Jan 2027/);
        assert.match(mail.htmlContent, /10:00 CET/);
        assert.match(mail.htmlContent, /Intro call, 15 minutes/);
        assert.match(mail.htmlContent, /Ada &lt;Example&gt;/);
        assert.match(mail.htmlContent, /First &amp; second<br>&lt;img src=x&gt;/);
        assert.match(mail.htmlContent, /mailto:ada@example.com\?subject=Ihr%20Termin/);
        assert.doesNotMatch(mail.htmlContent, /<img|manage=/);
        assert.ok(!mail.htmlContent.includes(token));
        assert.ok(mail.textContent.includes(guest.topic));
    }
});

test('a rendering failure still sends the note with escaped HTML', async t => {
    t.mock.method(console, 'error', () => {});
    const text = 'Booking for <Ada>';
    const render = () => { throw new Error('render failed'); };
    assert.equal(await notifySite(env, { subject: 'Booking', text, render }), true);
    const mail = sent('api.brevo.com')[0].body;
    assert.equal(mail.textContent, text);
    assert.match(mail.htmlContent, /Booking for &lt;Ada&gt;/);
});

test('a payment without a hold carries the refund warning and no guest action', async () => {
    const result = await paymentDone(env, { client_reference_id: 'gone', id: 'cs_7', payment_status: 'paid', payment_intent: 'pi_7', customer_email: '<unexpected>' });
    assert.equal(result, 'orphan');
    const mail = sent('api.brevo.com')[0].body;
    assert.match(mail.htmlContent, /Refund or rebook/);
    assert.match(mail.htmlContent, /nothing was refunded.*pi_7.*cs_7.*&lt;unexpected&gt;/);
    assert.doesNotMatch(mail.htmlContent, /mailto:|<unexpected>/);
});

test('booking discovery advertises only calls that accept new bookings', async () => {
    const request = new Request('https://williwolff.com/api/booking');
    const response = await bookingEndpoint({ request, env });
    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()).call, {
        intro: { minutes: 15, price_eur: 0 },
        hour: { minutes: 60, price_eur: 150 },
    });
    assert.equal((await slots(env, 'short', NOW)).status, 400);
    assert.equal(calls.length, 0);
});

test('a retired call is not bookable any more', async () => {
    const result = await book({ ...visitor, call: 'short', start: new Date(TUE_10).toISOString(), waiver: true }, env, '1.1.1.11', NOW);
    assert.equal(result.status, 400);
    assert.ok(result.body.fields.call);
});

test('back from Stripe, the page can read the booking while it is still held', async () => {
    await book({ ...visitor, call: 'hour', start: new Date(TUE_10).toISOString(), waiver: true }, env, '1.1.1.1', NOW);
    const success = new URL(sent('api.stripe.com', 'checkout')[0].body.success_url);
    const token = success.searchParams.get('paid');
    const shown = await describe(env, token, 'en', NOW);
    assert.equal(shown.status, 200, JSON.stringify(shown.body));
    assert.equal(shown.body.state, 'hold');
    assert.equal(shown.body.can_change, false);
    assert.equal((await change(env, { token, action: 'cancel', locale: 'en' }, NOW)).status, 404, 'a hold cannot be cancelled by link');
});

test('a paid call is held silently and sent to Stripe; payment confirms it', async () => {
    const result = await book({ ...visitor, call: 'hour', start: new Date(TUE_10).toISOString(), waiver: true }, env, '1.1.1.1', NOW);
    assert.equal(result.status, 200, JSON.stringify(result.body));
    assert.equal(result.body.checkout_url, 'https://checkout.stripe.com/c/pay/cs_test_1');
    const [hold] = [...events.values()];
    assert.equal(hold.extendedProperties.private.wwState, 'hold');
    assert.equal(hold.attendees, undefined, 'no invitation before payment');
    const session = sent('api.stripe.com', 'checkout')[0].body;
    assert.equal(session['line_items[0][price_data][unit_amount]'], String(CALLS.hour.price));
    assert.equal(session.client_reference_id, hold.id);

    // The slot is no longer offered while it is held.
    const open = await slots(env, 'hour', NOW);
    assert.ok(!open.body.slots.includes(new Date(TUE_10).toISOString()));

    assert.equal(await paymentDone(env, { id: 'cs_test_1', client_reference_id: hold.id, payment_status: 'paid', payment_intent: 'pi_1' }), 'confirmed');
    const confirmed = events.get(hold.id);
    assert.equal(confirmed.extendedProperties.private.wwState, 'confirmed');
    assert.equal(confirmed.extendedProperties.private.wwEmail, 'ada@example.com', 'other keys survive');
    assert.deepEqual(confirmed.attendees, [{ email: 'ada@example.com', displayName: 'Ada' }]);
    const patch = sent('www.googleapis.com').filter(c => c.method === 'PATCH').pop();
    assert.equal(patch.url.searchParams.get('sendUpdates'), 'all');
    assert.match(sent('api.brevo.com').at(-1).body.htmlContent, /paid call is booked.*Stripe session: cs_test_1/);
    // A second delivery of the same event changes nothing.
    assert.equal(await paymentDone(env, { id: 'cs_test_1', client_reference_id: hold.id, payment_status: 'paid', payment_intent: 'pi_1' }), 'already');
});

test('a paid call needs the withdrawal box; an expired payment frees the slot', async () => {
    const refused = await book({ ...visitor, call: 'hour', start: new Date(TUE_10).toISOString() }, env, '1.1.1.2', NOW);
    assert.equal(refused.status, 400);
    assert.ok(refused.body.fields.waiver);

    await book({ ...visitor, call: 'hour', start: new Date(TUE_10).toISOString(), waiver: true }, env, '1.1.1.2', NOW);
    const [hold] = [...events.values()];
    assert.equal(await paymentExpired(env, { id: 'cs_test_1', client_reference_id: hold.id }), 'released');
    assert.equal(events.size, 0);
});

test('a taken slot answers 409', async () => {
    busy = [{ start: new Date(TUE_10).toISOString(), end: new Date(TUE_10 + H).toISOString() }];
    const result = await book({ ...visitor, call: 'intro', start: new Date(TUE_10).toISOString() }, env, '1.1.1.3', NOW);
    assert.equal(result.status, 409);
    assert.equal(events.size, 0);
});

test('a time outside the working hours is refused', async () => {
    const result = await book({ ...visitor, call: 'intro', start: new Date(TUE_10 - 3 * H).toISOString() }, env, '1.1.1.4', NOW);
    assert.equal(result.status, 409);
});

test('without Google or Stripe set up, booking says it is unavailable', async () => {
    const result = await book({ ...visitor, call: 'hour', start: new Date(TUE_10).toISOString(), waiver: true }, { ...env, STRIPE_SECRET_KEY: '' }, '1.1.1.5', NOW);
    assert.equal(result.status, 503);
});

test('bookings are capped per visitor', async () => {
    let last;
    for (let i = 0; i < 4; i++) last = await book({ ...visitor, call: 'intro', start: new Date(TUE_10 + i * H).toISOString() }, env, '9.9.9.9', NOW);
    assert.equal(last.status, 429);
});

test('cancelling a paid call in time removes the event and leaves the refund to Will', async () => {
    await book({ ...visitor, call: 'hour', start: new Date(TUE_10).toISOString(), waiver: true }, env, '1.1.1.6', NOW);
    const [hold] = [...events.values()];
    await paymentDone(env, { id: 'cs_test_1', client_reference_id: hold.id, payment_status: 'paid', payment_intent: 'pi_9' });
    const token = await manageToken(env, hold.id);

    const late = await change(env, { token, action: 'cancel' }, TUE_10 - 2 * H);
    assert.equal(late.status, 409, 'not within 24 hours');

    const done = await change(env, { token, action: 'cancel' }, NOW);
    assert.equal(done.status, 200);
    assert.equal(sent('api.stripe.com', 'refunds').length, 0, 'no automatic refund');
    assert.match(sent('api.brevo.com').at(-1).body.textContent, /pi_9/);
    assert.match(sent('api.brevo.com').at(-1).body.htmlContent, /Paid, not refunded.*pi_9/);
    assert.equal(events.size, 0);
});

test('moving a booking checks the new time and updates the event', async () => {
    await book({ ...visitor, call: 'intro', start: new Date(TUE_10).toISOString() }, env, '1.1.1.7', NOW);
    const [event] = [...events.values()];
    const token = await manageToken(env, event.id);
    const target = new Date(TUE_10 + 26 * H).toISOString();
    const moved = await change(env, { token, action: 'move', start: target }, NOW);
    assert.equal(moved.status, 200, JSON.stringify(moved.body));
    assert.equal(events.get(event.id).start.dateTime, target);
    assert.match(sent('api.brevo.com').at(-1).body.htmlContent, /6 Jan 2027.*12:00 CET.*Previously scheduled for .*5 Jan 2027 at 10:00 CET/);
    assert.equal((await change(env, { token: token + 'x', action: 'cancel' }, NOW)).status, 403);
});

test('the webhook refuses unsigned events and handles signed ones', async () => {
    const body = JSON.stringify({ type: 'checkout.session.expired', data: { object: { id: 'cs', client_reference_id: 'bnothing' } } });
    const bad = await webhook({ request: new Request('https://williwolff.com/api/booking/stripe', { method: 'POST', body, headers: { 'stripe-signature': 't=1,v1=00' } }), env });
    assert.equal(bad.status, 400);
    const good = await webhook({ request: new Request('https://williwolff.com/api/booking/stripe', { method: 'POST', body, headers: { 'stripe-signature': await sign(body, Math.floor(Date.now() / 1000)) } }), env });
    assert.equal(good.status, 200);
    assert.equal((await good.json()).outcome, 'ignored');
});

test('the built booking pages carry the calendar and the email fallback', () => {
    for (const path of ['dist/book/index.html', 'dist/de/termin/index.html']) {
        if (!existsSync(path)) throw new Error(path + ' missing: run `npm run build` first.');
        const html = readFileSync(path, 'utf8');
        assert.match(html, /id="bk-grid"/);
        assert.match(html, /src="\/js\/book\.js\?v=/);
        assert.match(html, /mailto:contact@williwolff\.com/);
    }
    assert.match(readFileSync('dist/de/termin/index.html', 'utf8'), /Zahlungspflichtig buchen/);
});

test('Checkout asks for an invoice, the billing address and a VAT ID; tax only when switched on', async () => {
    await book({ ...visitor, call: 'hour', start: new Date(TUE_10).toISOString(), waiver: true }, env, '1.1.1.8', NOW);
    let session = sent('api.stripe.com', 'checkout')[0];
    assert.equal(session.body['invoice_creation[enabled]'], 'true');
    assert.equal(session.body['payment_method_types[0]'], 'card');
    assert.equal(session.body['tax_id_collection[enabled]'], 'true');
    assert.equal(session.body.billing_address_collection, 'required');
    assert.equal(session.body['automatic_tax[enabled]'], undefined);
    calls.length = 0;
    await book({ ...visitor, call: 'hour', start: new Date(TUE_10 + 26 * 3600 * 1000).toISOString(), waiver: true }, { ...env, STRIPE_AUTOMATIC_TAX: '1' }, '1.1.1.9', NOW);
    session = sent('api.stripe.com', 'checkout')[0];
    assert.equal(session.body['automatic_tax[enabled]'], 'true');
    assert.equal(session.body['line_items[0][price_data][tax_behavior]'], 'inclusive');
    calls.length = 0;
    await book({ ...visitor, call: 'hour', start: new Date(TUE_10 + 71 * 3600 * 1000).toISOString(), waiver: true }, { ...env, STRIPE_TAX_RATE: 'txr_19' }, '1.1.1.10', NOW);
    session = sent('api.stripe.com', 'checkout')[0];
    assert.equal(session.body['line_items[0][tax_rates][0]'], 'txr_19');
    assert.equal(session.body['automatic_tax[enabled]'], undefined);
});
