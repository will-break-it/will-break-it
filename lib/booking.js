// Booking a call: free slots from Will's Google Calendar, a hold while the
// visitor pays with Stripe Checkout, and the calendar invitation once paid.
//
// There is no database. The calendar is the store: a booking is an event in
// Will's calendar, and what the site needs to know about it (kind of call,
// state, Stripe session) sits in the event's private extended properties,
// which only the calendar owner can read. A slot that is being paid for is
// an event too, so it shows as busy until the payment ends one way or the other.
//
// Secrets (Cloudflare Pages project settings):
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN  OAuth for Will's account
//   GOOGLE_CALENDAR_ID      where bookings are written; "primary" if unset
//   BOOKING_BUSY_CALENDARS  comma separated calendars that count as busy; the one above if unset
//   BOOKING_HOLIDAYS        holiday calendar whose days are closed; German holidays if unset, "none" to skip
//   STRIPE_SECRET_KEY       restricted key: Checkout Sessions write
//   STRIPE_WEBHOOK_SECRET   whsec_… of the endpoint /api/booking/stripe
//   STRIPE_TAX_RATE         optional txr_… of an inclusive tax rate shown on the invoice
//   BOOKING_LINK_SECRET     signs the cancel and reschedule links in the invitation

// --- what can be booked ---------------------------------------------------------

// Net prices in cents, as Stripe wants them; VAT comes on top (STRIPE_TAX_RATE).
// Change a price or a length here only.
// German VAT on top of the net price, for showing the total on the page.
export const VAT = 0.19;
export const gross = cents => Math.round(cents * (1 + VAT));

export const CALLS = {
    intro: { minutes: 15, price: 0 },
    // No longer offered (December 2026); kept so bookings made before still work.
    short: { minutes: 20, price: 4500, retired: true },
    hour: { minutes: 60, price: 15000 },
};

// When calls can start, in Will's time zone.
export const HOURS = {
    zone: 'Europe/Berlin',
    // Will's call windows (December 2026), in minutes of the day. 1 = Monday …
    // 5 = Friday; a day not listed has no calls. A call fits wholly inside a window.
    windows: {
        1: [[10 * 60, 12 * 60]],
        2: [[10 * 60, 12 * 60]],
        3: [[12 * 60, 14 * 60]],
        5: [[9 * 60, 12 * 60], [13 * 60, 15 * 60]],
    },
    step: 30,
    // Free minutes kept after every call.
    buffer: 15,
    noticeHours: 24,
    horizonDays: 28,
};

// How long a slot is held while the visitor pays. Stripe needs at least 30 minutes.
export const HOLD_MINUTES = 30;
// Until when a paid call can be cancelled or moved.
export const CHANGE_UNTIL_HOURS = 24;

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// --- time zones -------------------------------------------------------------------

// Minutes the zone is ahead of UTC at the given moment.
export function zoneOffset(zone, ms) {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
        timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(new Date(ms)).map(p => [p.type, p.value]));
    const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
    return Math.round((asUtc - Math.floor(ms / 1000) * 1000) / MINUTE);
}

// The moment a wall clock in the zone shows the given date and minute of the day.
export function zonedToUtc(zone, year, month, day, minuteOfDay) {
    const guess = Date.UTC(year, month - 1, day, 0, minuteOfDay);
    const first = guess - zoneOffset(zone, guess) * MINUTE;
    const second = guess - zoneOffset(zone, first) * MINUTE;
    return second;
}

// The calendar date in the zone at a moment, as [year, month, day].
function zonedDate(zone, ms) {
    const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms)).split('-').map(Number);
    return [y, m, d];
}

// Every start time the working hours allow from now until the horizon, before
// looking at the calendar: [{ start, end }] in milliseconds.
export function candidates(call, now = Date.now(), hours = HOURS) {
    const minutes = CALLS[call].minutes;
    const earliest = now + hours.noticeHours * HOUR;
    const latest = now + hours.horizonDays * DAY;
    const [y, m, d] = zonedDate(hours.zone, now);
    const out = [];
    for (let i = 0; i <= hours.horizonDays + 1; i++) {
        const date = new Date(Date.UTC(y, m - 1, d + i));
        for (const [from, to] of hours.windows[date.getUTCDay()] || []) {
            for (let t = from; t + minutes <= to; t += hours.step) {
                const start = zonedToUtc(hours.zone, date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), t);
                if (start < earliest || start > latest) continue;
                out.push({ start, end: start + minutes * MINUTE });
            }
        }
    }
    return out;
}

// Drops every candidate that touches a busy period, buffer included.
export function freeSlots(list, busy, hours = HOURS) {
    const pad = hours.buffer * MINUTE;
    const periods = busy.map(b => [Date.parse(b.start), Date.parse(b.end)]);
    return list.filter(slot => periods.every(([s, e]) => slot.end + pad <= s || slot.start >= e + pad));
}

// --- Google Calendar ----------------------------------------------------------------

const CALENDAR = 'https://www.googleapis.com/calendar/v3';
let token = { value: '', until: 0 };

export function forgetGoogleToken() { token = { value: '', until: 0 }; }

export function googleConfigured(env) {
    return Boolean(env && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.GOOGLE_REFRESH_TOKEN);
}

async function accessToken(env) {
    if (token.value && token.until > Date.now() + MINUTE) return token.value;
    const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        signal: AbortSignal.timeout(8000),
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            client_id: env.GOOGLE_CLIENT_ID,
            client_secret: env.GOOGLE_CLIENT_SECRET,
            refresh_token: env.GOOGLE_REFRESH_TOKEN,
            grant_type: 'refresh_token',
        }),
    });
    if (!response.ok) {
        console.error('booking-google-token', { status: response.status });
        throw new Error('google-auth');
    }
    const answer = await response.json();
    token = { value: answer.access_token, until: Date.now() + (answer.expires_in || 3000) * 1000 };
    return token.value;
}

async function google(env, method, path, body) {
    const response = await fetch(CALENDAR + path, {
        method,
        signal: AbortSignal.timeout(8000),
        headers: { Authorization: 'Bearer ' + await accessToken(env), ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
    });
    if (response.status === 404 || response.status === 410) return null;
    if (!response.ok) {
        console.error('booking-google', { method, status: response.status });
        throw new Error('google');
    }
    return response.status === 204 ? {} : response.json();
}

const calendarId = env => (env && env.GOOGLE_CALENDAR_ID) || 'primary';
const busyCalendars = env => ((env && env.BOOKING_BUSY_CALENDARS) || calendarId(env)).split(',').map(s => s.trim()).filter(Boolean);
const eventPath = (env, id = '') => '/calendars/' + encodeURIComponent(calendarId(env)) + '/events' + (id ? '/' + encodeURIComponent(id) : '');

export async function busyPeriods(env, from, to) {
    const [answer, holidays] = await Promise.all([
        google(env, 'POST', '/freeBusy', {
            timeMin: new Date(from).toISOString(),
            timeMax: new Date(to).toISOString(),
            items: busyCalendars(env).map(id => ({ id })),
        }),
        holidayPeriods(env, from, to),
    ]);
    const calendars = Object.entries((answer && answer.calendars) || {});
    for (const [id, c] of calendars) if (c.errors) console.warn('booking: free/busy not readable for', id, JSON.stringify(c.errors));
    return calendars.flatMap(([, c]) => c.busy || []).concat(holidays);
}

// Public holidays close the whole day. Their events are marked free in Google,
// so free/busy does not see them; read the holiday calendar instead.
const holidayCalendar = env => (env && env.BOOKING_HOLIDAYS) ?? 'de.german#holiday@group.v.calendar.google.com';
async function holidayPeriods(env, from, to) {
    const id = holidayCalendar(env);
    if (!id || id === 'none') return [];
    const query = new URLSearchParams({ timeMin: new Date(from).toISOString(), timeMax: new Date(to).toISOString(), singleEvents: 'true', maxResults: '100' });
    try {
        const answer = await google(env, 'GET', '/calendars/' + encodeURIComponent(id) + '/events?' + query);
        const midnight = date => { const [y, m, d] = date.split('-').map(Number); return new Date(zonedToUtc(HOURS.zone, y, m, d, 0)).toISOString(); };
        return ((answer && answer.items) || [])
            .filter(e => e.start && e.start.date && e.end && e.end.date)
            .map(e => ({ start: midnight(e.start.date), end: midnight(e.end.date) }));
    } catch (error) {
        console.warn('booking: holiday calendar not readable', String(error));
        return [];
    }
}

export const getEvent = (env, id) => google(env, 'GET', eventPath(env, id));

// sendUpdates "all" lets Google mail the guest; "none" keeps a hold silent.
export const insertEvent = (env, event, notify) =>
    google(env, 'POST', eventPath(env) + '?conferenceDataVersion=1&sendUpdates=' + (notify ? 'all' : 'none'), event);
export const patchEvent = (env, id, patch, notify) =>
    google(env, 'PATCH', eventPath(env, id) + '?conferenceDataVersion=1&sendUpdates=' + (notify ? 'all' : 'none'), patch);
export const deleteEvent = (env, id, notify) =>
    google(env, 'DELETE', eventPath(env, id) + '?sendUpdates=' + (notify ? 'all' : 'none'));

// Booking events between two moments, oldest first.
async function bookingsBetween(env, from, to) {
    const query = new URLSearchParams({
        timeMin: new Date(from).toISOString(),
        timeMax: new Date(to).toISOString(),
        privateExtendedProperty: 'wwBooking=1',
        singleEvents: 'true',
        maxResults: '50',
    });
    const answer = await google(env, 'GET', eventPath(env) + '?' + query);
    return ((answer && answer.items) || []).filter(e => e.status !== 'cancelled').sort((a, b) => Date.parse(a.created) - Date.parse(b.created));
}

// Holds whose payment time ran out and that Stripe's "expired" event did not
// remove (a missed webhook, a deploy in between). Removed on the next look.
export async function sweepHolds(env, now = Date.now()) {
    const query = new URLSearchParams({ privateExtendedProperty: 'wwState=hold', timeMin: new Date(now).toISOString(), maxResults: '50' });
    const answer = await google(env, 'GET', eventPath(env) + '?' + query);
    const stale = ((answer && answer.items) || []).filter(e => Number(e.extendedProperties?.private?.wwExpires || 0) < now);
    await Promise.all(stale.map(e => deleteEvent(env, e.id, false)));
    return stale.length;
}

export async function openSlots(env, call, now = Date.now()) {
    const list = candidates(call, now);
    if (!list.length) return [];
    const busy = await busyPeriods(env, list[0].start - DAY, list[list.length - 1].end + DAY);
    return freeSlots(list, busy);
}

export async function isOpen(env, call, start, now = Date.now()) {
    const slot = candidates(call, now).find(s => s.start === start);
    if (!slot) return false;
    const busy = await busyPeriods(env, slot.start - HOUR, slot.end + HOUR);
    return freeSlots([slot], busy).length === 1;
}

// After writing an event: if another booking for an overlapping time was
// written first (two visitors on the same slot at once), the later one loses.
export async function lostRace(env, event) {
    const start = Date.parse(event.start.dateTime);
    const end = Date.parse(event.end.dateTime);
    const pad = HOURS.buffer * MINUTE;
    const others = await bookingsBetween(env, start - pad, end + pad);
    const first = others.find(e => Date.parse(e.start.dateTime) < end + pad && Date.parse(e.end.dateTime) + pad > start);
    return Boolean(first && first.id !== event.id);
}

// --- Stripe ---------------------------------------------------------------------------

export function stripeConfigured(env) {
    return Boolean(env && env.STRIPE_SECRET_KEY && env.STRIPE_WEBHOOK_SECRET);
}

// `once` is an idempotency key: a retried request does not create a second session.
async function stripe(env, path, fields, once) {
    const response = await fetch('https://api.stripe.com/v1' + path, {
        method: 'POST',
        signal: AbortSignal.timeout(10000),
        headers: {
            Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY,
            'Content-Type': 'application/x-www-form-urlencoded',
            ...(once ? { 'Idempotency-Key': once } : {}),
        },
        body: new URLSearchParams(fields),
    });
    if (!response.ok) {
        console.error('booking-stripe', { path, status: response.status });
        throw new Error('stripe');
    }
    return response.json();
}

// Payment methods, invoices and tax, as Stripe recommends for one-time payments in Checkout:
// - a paid invoice PDF for every booking (invoice_creation), with the billing
//   address and, for businesses, their VAT ID collected on the Stripe page;
// - Stripe Tax only when STRIPE_AUTOMATIC_TAX is "1", because it needs the tax
//   settings and registration done in the Dashboard first. Prices then count as
//   gross (tax_behavior inclusive); Stripe works out VAT or reverse charge.
export function checkoutSession(env, { call, eventId, email, locale, label, origin, bookPath, token, now = Date.now() }) {
    const back = origin + bookPath;
    const tax = env.STRIPE_AUTOMATIC_TAX === '1';
    return stripe(env, '/checkout/sessions', {
        ...(tax ? { 'automatic_tax[enabled]': 'true', 'line_items[0][price_data][tax_behavior]': 'inclusive' } : {}),
        // A fixed rate instead (STRIPE_TAX_RATE=txr_…, 19% DE VAT, exclusive): VAT
        // comes on top of the net price and shows on the invoice, with no Stripe Tax fee.
        ...(!tax && env.STRIPE_TAX_RATE ? { 'line_items[0][tax_rates][0]': env.STRIPE_TAX_RATE } : {}),
        'invoice_creation[enabled]': 'true',
        'invoice_creation[invoice_data][description]': label,
        'invoice_creation[invoice_data][metadata][event]': eventId,
        'tax_id_collection[enabled]': 'true',
        billing_address_collection: 'required',
        mode: 'payment',
        // Card only, which includes Apple Pay and Google Pay. Delayed methods
        // such as SEPA debit would confirm days later, after the hold ran out.
        'payment_method_types[0]': 'card',
        'line_items[0][quantity]': '1',
        'line_items[0][price_data][currency]': 'eur',
        'line_items[0][price_data][unit_amount]': String(CALLS[call].price),
        'line_items[0][price_data][product_data][name]': label,
        customer_email: email,
        client_reference_id: eventId,
        'metadata[event]': eventId,
        'metadata[call]': call,
        'payment_intent_data[metadata][event]': eventId,
        locale,
        expires_at: String(Math.floor(now / 1000) + HOLD_MINUTES * 60 + 60),
        // Back on the booking page, the manage token shows what was booked.
        success_url: back + '?paid=' + encodeURIComponent(token),
        cancel_url: back + '?unpaid=1',
    }, 'checkout-' + eventId);
}

// Refunds are not automatic: Will refunds by hand in the Stripe Dashboard.

const hex = buffer => Array.from(new Uint8Array(buffer), b => b.toString(16).padStart(2, '0')).join('');

async function hmac(secret, text) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text));
}

function sameText(a, b) {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
}

// Stripe-Signature: t=<seconds>,v1=<hex>[,v1=…]. Signed text: "<t>.<raw body>".
export async function verifyStripe(secret, header, body, now = Date.now(), tolerance = 300) {
    secret = String(secret || '').trim().replace(/^['"]|['"]$/g, '');
    if (!secret || !header) return false;
    const parts = header.split(',').map(p => p.trim().split('='));
    const t = (parts.find(([k]) => k === 't') || [])[1];
    const signatures = parts.filter(([k]) => k === 'v1').map(([, v]) => v);
    if (!t || !signatures.length || Math.abs(now / 1000 - Number(t)) > tolerance) return false;
    const expected = hex(await hmac(secret, t + '.' + body));
    return signatures.some(s => sameText(s, expected));
}

// --- links in the invitation -------------------------------------------------------

const b64url = buffer => btoa(String.fromCharCode(...new Uint8Array(buffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export async function manageToken(env, eventId) {
    return eventId + '.' + b64url(await hmac(env.BOOKING_LINK_SECRET, 'manage:' + eventId)).slice(0, 22);
}

// The event id inside a valid token, or null.
export async function readToken(env, value) {
    if (!env || !env.BOOKING_LINK_SECRET || typeof value !== 'string') return null;
    const dot = value.lastIndexOf('.');
    if (dot < 1) return null;
    const id = value.slice(0, dot);
    if (!/^[a-v0-9]{5,1024}$/.test(id)) return null;
    return sameText(await manageToken(env, id), value) ? id : null;
}

// --- texts ---------------------------------------------------------------------------

export const LABELS = {
    en: { intro: 'Intro call, 15 minutes', short: 'Consultation, 20 minutes', hour: 'Working session, 60 minutes' },
    de: { intro: 'Kennenlernen, 15 Minuten', short: 'Beratung, 20 Minuten', hour: 'Arbeitssitzung, 60 Minuten' },
};

export const PATHS = { en: '/book/', de: '/de/termin/' };
