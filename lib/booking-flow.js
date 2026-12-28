// The steps of a booking, shared by the Functions under /api/booking:
// book (free call at once, paid call as a hold plus Stripe Checkout), confirm
// or release a hold when Stripe reports back, and cancel or move a booking
// from the link in the invitation.
//
// Like a brief, everything the visitor sends is untrusted text. Unlike a brief,
// a booking does reach the visitor's address: Google sends the invitation. So
// bookings are capped per visitor and per day, and a paid call only invites the
// guest once Stripe has confirmed the payment.

import {
    CALLS, HOURS, HOLD_MINUTES, CHANGE_UNTIL_HOURS, LABELS, PATHS,
    googleConfigured, stripeConfigured, openSlots, isOpen, lostRace, sweepHolds,
    getEvent, insertEvent, patchEvent, deleteEvent, checkoutSession, manageToken, readToken,
} from './booking.js';
import { bookingHtml, unmatchedPaymentHtml } from './booking-mail.js';
import { isEmail, notifySite } from './enquiry.js';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
export const ORIGIN = 'https://williwolff.com';
// A preview deployment sets BOOKING_ORIGIN to its own address, so Stripe and the
// links in the invitation lead back to the preview and not to the live site.
const origin = env => (env && env.BOOKING_ORIGIN) || ORIGIN;
export const TRAP_FIELD = 'hp_confirm';

const TEXT = {
    en: {
        call: 'Choose one of the calls.',
        start: 'Choose a time from the calendar.',
        email: 'Give an email address for the invitation.',
        waiver: 'Please confirm the box above the button.',
        invalid: 'Some fields need another look.',
        taken: 'Someone has just booked this time. Please choose another.',
        unavailable: 'Booking is not available right now. Please email contact@williwolff.com.',
        failed: 'The booking could not be completed. Nothing was charged. Please try again.',
        limited: 'Too many bookings from here for now. Please email contact@williwolff.com.',
        booked: 'Booked. The invitation with the video link is on its way to your inbox.',
        link: 'This link is not valid.',
        gone: 'This booking no longer exists.',
        late: 'Less than 24 hours to go, so this can no longer be changed here. Please email contact@williwolff.com.',
        cancelled: 'Cancelled. Google sends you a cancellation.',
        cancelledPaid: 'Cancelled. I handle refunds myself and will get back to you by email.',
        moved: 'Moved. Google sends you the updated invitation.',
    },
    de: {
        call: 'Bitte eines der Gespräche wählen.',
        start: 'Bitte eine Zeit im Kalender wählen.',
        email: 'Bitte eine E-Mail-Adresse für die Einladung angeben.',
        waiver: 'Bitte das Kästchen über dem Knopf bestätigen.',
        invalid: 'Einige Felder brauchen noch einen Blick.',
        taken: 'Diese Zeit wurde gerade gebucht. Bitte eine andere wählen.',
        unavailable: 'Die Buchung ist gerade nicht möglich. Bitte an contact@williwolff.com schreiben.',
        failed: 'Die Buchung konnte nicht abgeschlossen werden. Es wurde nichts belastet. Bitte erneut versuchen.',
        limited: 'Im Moment zu viele Buchungen von hier. Bitte an contact@williwolff.com schreiben.',
        booked: 'Gebucht. Die Einladung mit dem Videolink ist unterwegs in Ihr Postfach.',
        link: 'Dieser Link ist nicht gültig.',
        gone: 'Diese Buchung gibt es nicht mehr.',
        late: 'Es sind weniger als 24 Stunden bis zum Termin, daher lässt er sich hier nicht mehr ändern. Bitte an contact@williwolff.com schreiben.',
        cancelled: 'Abgesagt. Google schickt Ihnen eine Absage.',
        cancelledPaid: 'Abgesagt. Erstattungen kläre ich persönlich und melde mich per E-Mail.',
        moved: 'Verschoben. Google schickt Ihnen die geänderte Einladung.',
    },
};

const str = v => (typeof v === 'string' ? v.trim() : '');
const oneLine = v => str(v).replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ');
const localeOf = v => (str(v).toLowerCase().startsWith('de') ? 'de' : 'en');
const reply = (status, body) => ({ status, body });

// --- how many bookings ------------------------------------------------------------
// The same idea as the brief counter in enquiry.js: plain variables in the
// running Function, approximate, nothing stored.
const counts = { hour: -1, day: -1, visitors: new Map(), total: 0 };
export function forgetBookingCounts() { counts.hour = -1; counts.day = -1; counts.visitors.clear(); counts.total = 0; }
function overLimit(env, ip, now = Date.now()) {
    const perVisitor = Number(env && env.BOOKING_LIMIT_PER_VISITOR_HOUR) || 3;
    const perDay = Number(env && env.BOOKING_LIMIT_PER_DAY) || 20;
    const hour = Math.floor(now / HOUR);
    const day = Math.floor(now / (24 * HOUR));
    if (hour !== counts.hour) { counts.hour = hour; counts.visitors.clear(); }
    if (day !== counts.day) { counts.day = day; counts.total = 0; }
    if (counts.total >= perDay) return true;
    const sent = counts.visitors.get(ip || 'unknown') || 0;
    if (sent >= perVisitor) return true;
    counts.visitors.set(ip || 'unknown', sent + 1);
    counts.total += 1;
    return false;
}

export function normalise(raw) {
    const input = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    return {
        call: oneLine(input.call).toLowerCase(),
        start: Date.parse(str(input.start)),
        email: oneLine(input.email).toLowerCase().slice(0, 254),
        name: oneLine(input.name).slice(0, 120),
        topic: str(input.topic).slice(0, 2000),
        waiver: input.waiver === true,
        locale: localeOf(input.locale),
        trap: str(input[TRAP_FIELD]),
    };
}

export function validate(b) {
    const t = TEXT[b.locale];
    const fields = {};
    if (!CALLS[b.call] || CALLS[b.call].retired) fields.call = t.call;
    if (!Number.isFinite(b.start)) fields.start = t.start;
    if (!isEmail(b.email)) fields.email = t.email;
    if (CALLS[b.call] && CALLS[b.call].price > 0 && !b.waiver) fields.waiver = t.waiver;
    return fields;
}

const when = (ms, locale) => new Intl.DateTimeFormat(locale === 'de' ? 'de-DE' : 'en-GB', {
    timeZone: HOURS.zone, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
}).format(new Date(ms));

const randomId = () => 'b' + Array.from(crypto.getRandomValues(new Uint8Array(13)), x => x.toString(16).padStart(2, '0')).join('');

async function manageLink(env, id, locale) {
    return origin(env) + PATHS[locale] + '?manage=' + encodeURIComponent(await manageToken(env, id));
}

// What the guest reads in the invitation, in their language.
async function guestDescription(env, id, b) {
    const link = await manageLink(env, id, b.locale);
    const de = b.locale === 'de';
    return [
        de ? 'Gespräch mit Willi Wolff, gebucht auf williwolff.com.' : 'Call with Willi Wolff, booked on williwolff.com.',
        b.topic ? '\n' + (de ? 'Thema: ' : 'Topic: ') + b.topic : '',
        '\n' + (de ? 'Absagen oder verschieben: ' : 'Cancel or move: ') + link,
        de ? 'Bezahlte Gespräche: verschieben oder absagen bis 24 Stunden vorher.' : 'Paid calls: move or cancel up to 24 hours before.',
    ].filter(Boolean).join('\n');
}

function confirmedFields(id, b) {
    return {
        summary: (b.name || b.email) + ' / Willi Wolff: ' + LABELS[b.locale][b.call],
        attendees: [{ email: b.email, displayName: b.name || undefined }],
        conferenceData: { createRequest: { requestId: id, conferenceSolutionKey: { type: 'hangoutsMeet' } } },
        guestsCanInviteOthers: false,
        guestsCanSeeOtherGuests: false,
        reminders: { useDefault: true },
    };
}

const fromEvent = e => {
    const p = (e.extendedProperties && e.extendedProperties.private) || {};
    return { call: p.wwCall, email: p.wwEmail, name: p.wwName || '', topic: p.wwTopic || '', locale: p.wwLocale === 'de' ? 'de' : 'en', state: p.wwState, payment: p.wwPayment || '' };
};

function bookingNote(status, title, b, start, options = {}) {
    const text = [title, '', 'Call: ' + LABELS.en[b.call], 'When: ' + when(start, 'en'), 'Who: ' + (b.name ? b.name + ' <' + b.email + '>' : b.email), b.topic ? '\nTopic:\n' + b.topic : ''].join('\n');
    return { text, render: () => bookingHtml(status, b, start, { ...options, canReply: isEmail(b.email) }) };
}

// --- book -------------------------------------------------------------------------

export async function book(raw, env, ip, now = Date.now()) {
    const b = normalise(raw);
    const t = TEXT[b.locale];
    if (b.trap) return reply(200, { ok: true, state: 'confirmed', message: t.booked });

    const fields = validate(b);
    if (Object.keys(fields).length) return reply(400, { ok: false, code: 'invalid', error: t.invalid, fields });

    const paid = CALLS[b.call].price > 0;
    if (!googleConfigured(env) || !env.BOOKING_LINK_SECRET || (paid && !stripeConfigured(env))) {
        console.error('booking-not-configured');
        return reply(503, { ok: false, code: 'unavailable', error: t.unavailable });
    }
    if (overLimit(env, ip, now)) return reply(429, { ok: false, code: 'rate_limited', error: t.limited });

    let id;
    try {
        if (!await isOpen(env, b.call, b.start, now)) return reply(409, { ok: false, code: 'taken', error: t.taken });

        id = randomId();
        const expires = now + (HOLD_MINUTES + 10) * MINUTE;
        const event = {
            id,
            start: { dateTime: new Date(b.start).toISOString(), timeZone: HOURS.zone },
            end: { dateTime: new Date(b.start + CALLS[b.call].minutes * MINUTE).toISOString(), timeZone: HOURS.zone },
            extendedProperties: {
                private: {
                    wwBooking: '1', wwState: paid ? 'hold' : 'confirmed', wwCall: b.call, wwEmail: b.email,
                    wwName: b.name, wwTopic: b.topic.slice(0, 900), wwLocale: b.locale, wwExpires: paid ? String(expires) : '',
                },
            },
        };
        if (paid) {
            Object.assign(event, { summary: 'Held, payment open: ' + LABELS.en[b.call] + ' (' + b.email + ')', description: 'Payment pending in Stripe. Removed automatically if not paid.' });
        } else {
            Object.assign(event, confirmedFields(id, b), { description: await guestDescription(env, id, b) });
        }

        // The hold is written silently; the free call invites the guest at once.
        const written = await insertEvent(env, event, !paid);
        if (await lostRace(env, written)) {
            await deleteEvent(env, id, !paid);
            return reply(409, { ok: false, code: 'taken', error: t.taken });
        }

        if (!paid) {
            await notifySite(env, {
                subject: 'Booking: ' + LABELS.en[b.call] + ', ' + when(b.start, 'en'),
                ...bookingNote('confirmed', 'New booking from williwolff.com', b, b.start),
                replyTo: { email: b.email, name: b.name || b.email },
            });
            return reply(200, { ok: true, state: 'confirmed', message: t.booked, manage: await manageToken(env, id) });
        }

        const session = await checkoutSession(env, {
            call: b.call, eventId: id, email: b.email, locale: b.locale,
            label: LABELS[b.locale][b.call] + ', ' + when(b.start, b.locale),
            origin: origin(env), bookPath: PATHS[b.locale], token: await manageToken(env, id), now,
        });
        // Every key again: a patch need not keep the ones it leaves out.
        await patchEvent(env, id, { extendedProperties: { private: { ...event.extendedProperties.private, wwSession: session.id } } }, false);
        return reply(200, { ok: true, state: 'payment', checkout_url: session.url });
    } catch (error) {
        console.error('booking-error', { name: error && error.name, message: error && error.message });
        if (id) await deleteEvent(env, id, false).catch(() => {});
        return reply(503, { ok: false, code: 'failed', error: t.failed });
    }
}

// --- Stripe reports back -----------------------------------------------------------

export async function paymentDone(env, session) {
    const id = session.client_reference_id || (session.metadata && session.metadata.event);
    if (!id || session.payment_status !== 'paid') return 'ignored';
    const event = await getEvent(env, id);
    const b = event && event.status !== 'cancelled' ? fromEvent(event) : null;
    if (b && b.state === 'confirmed') return 'already';
    if (!b || b.state !== 'hold') {
        // Paid, but the hold is gone. Refunds are Will's call: tell him.
        const text = 'A payment arrived for a slot that was no longer held. Nothing was booked and nothing was refunded.\nStripe payment: ' + (session.payment_intent || '') + '\nStripe session: ' + session.id + '\nEmail: ' + (session.customer_email || session.customer_details?.email || '');
        await notifySite(env, { subject: 'Payment without a booking: please refund or rebook', text, render: () => unmatchedPaymentHtml(text) });
        return 'orphan';
    }
    await patchEvent(env, id, {
        ...confirmedFields(id, b),
        description: await guestDescription(env, id, b),
        extendedProperties: { private: { ...event.extendedProperties.private, wwState: 'confirmed', wwExpires: '', wwPayment: String(session.payment_intent || '') } },
    }, true);
    const start = Date.parse(event.start.dateTime);
    await notifySite(env, {
        subject: 'Paid booking: ' + LABELS.en[b.call] + ', ' + when(start, 'en'),
        ...bookingNote('paid', 'New paid booking from williwolff.com (Stripe ' + session.id + ')', b, start, { session: session.id }),
        replyTo: { email: b.email, name: b.name || b.email },
    });
    return 'confirmed';
}

export async function paymentExpired(env, session) {
    const id = session.client_reference_id || (session.metadata && session.metadata.event);
    if (!id) return 'ignored';
    const event = await getEvent(env, id);
    if (!event || fromEvent(event).state !== 'hold') return 'ignored';
    await deleteEvent(env, id, false);
    return 'released';
}

// --- from the link in the invitation --------------------------------------------------

// A hold is readable only where asked for: the page that Stripe sends the
// visitor back to may load before the webhook has confirmed the payment.
async function loadByToken(env, value, locale, { hold = false } = {}) {
    const t = TEXT[locale];
    const id = await readToken(env, value);
    if (!id) return { error: reply(403, { ok: false, code: 'link', error: t.link }) };
    const event = await getEvent(env, id);
    if (!event || event.status === 'cancelled' || !(fromEvent(event).state === 'confirmed' || (hold && fromEvent(event).state === 'hold'))) return { error: reply(404, { ok: false, code: 'gone', error: t.gone }) };
    return { id, event, b: fromEvent(event), start: Date.parse(event.start.dateTime) };
}

export async function describe(env, value, locale, now = Date.now()) {
    if (!googleConfigured(env)) return reply(503, { ok: false, code: 'unavailable', error: TEXT[locale].unavailable });
    const found = await loadByToken(env, value, locale, { hold: true });
    if (found.error) return found.error;
    const { b, start, event } = found;
    const paid = CALLS[b.call].price > 0;
    const confirmed = b.state === 'confirmed';
    return reply(200, {
        ok: true, call: b.call, state: b.state, start: new Date(start).toISOString(), end: event.end.dateTime,
        paid, meet: confirmed ? event.hangoutLink || '' : '',
        can_change: confirmed && start - now >= (paid ? CHANGE_UNTIL_HOURS * HOUR : 0),
    });
}

export async function change(env, raw, now = Date.now()) {
    const input = raw && typeof raw === 'object' ? raw : {};
    const locale = localeOf(input.locale);
    const t = TEXT[locale];
    if (!googleConfigured(env)) return reply(503, { ok: false, code: 'unavailable', error: t.unavailable });
    const found = await loadByToken(env, str(input.token), locale);
    if (found.error) return found.error;
    const { id, b, start } = found;
    const paid = CALLS[b.call].price > 0;
    if (start - now < (paid ? CHANGE_UNTIL_HOURS * HOUR : 0)) return reply(409, { ok: false, code: 'too_late', error: t.late });

    try {
        if (input.action === 'cancel') {
            // No automatic refund: Will decides and refunds by hand in Stripe.
            await deleteEvent(env, id, true);
            await notifySite(env, {
                subject: 'Booking cancelled: ' + LABELS.en[b.call] + ', ' + when(start, 'en'),
                ...bookingNote('cancelled', 'Cancelled by the guest' + (paid ? '. Paid, not refunded. Stripe payment: ' + (b.payment || 'unknown') : ''), b, start, { refund: paid }),
            });
            return reply(200, { ok: true, state: 'cancelled', message: paid ? t.cancelledPaid : t.cancelled });
        }
        if (input.action === 'move') {
            const next = Date.parse(str(input.start));
            if (!Number.isFinite(next) || !await isOpen(env, b.call, next, now)) return reply(409, { ok: false, code: 'taken', error: t.taken });
            await patchEvent(env, id, {
                start: { dateTime: new Date(next).toISOString(), timeZone: HOURS.zone },
                end: { dateTime: new Date(next + CALLS[b.call].minutes * MINUTE).toISOString(), timeZone: HOURS.zone },
            }, true);
            await notifySite(env, {
                subject: 'Booking moved: ' + LABELS.en[b.call] + ' to ' + when(next, 'en'),
                ...bookingNote('moved', 'Moved by the guest from ' + when(start, 'en'), b, next, { previous: start }),
            });
            return reply(200, { ok: true, state: 'moved', start: new Date(next).toISOString(), message: t.moved });
        }
    } catch (error) {
        console.error('booking-change-error', { name: error && error.name, message: error && error.message });
        return reply(503, { ok: false, code: 'failed', error: t.unavailable });
    }
    return reply(400, { ok: false, code: 'invalid', error: t.invalid });
}

export async function slots(env, call, now = Date.now()) {
    if (!CALLS[call] || CALLS[call].retired) return reply(400, { ok: false, code: 'invalid', error: TEXT.en.call });
    if (!googleConfigured(env)) return reply(503, { ok: false, code: 'unavailable', error: TEXT.en.unavailable });
    try {
        await sweepHolds(env, now).catch(() => 0);
        const list = await openSlots(env, call, now);
        return reply(200, { ok: true, call, minutes: CALLS[call].minutes, price_eur: CALLS[call].price / 100, zone: HOURS.zone, slots: list.map(s => new Date(s.start).toISOString()) });
    } catch (error) {
        console.error('booking-slots-error', { name: error && error.name, message: error && error.message });
        return reply(503, { ok: false, code: 'unavailable', error: TEXT.en.unavailable });
    }
}
