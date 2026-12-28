// Owner notifications only. Google Calendar sends the guest's invitation.
import { HOURS, LABELS } from './booking.js';
import { asTyped, C, escapeHtml, factPanel, mailCard, replyButton, WRAP } from './mail-card.js';

const titles = {
    confirmed: 'A new call is booked.',
    paid: 'A paid call is booked.',
    moved: 'The guest moved the call.',
    cancelled: 'The guest cancelled the call.',
};

const format = (start, options) => new Intl.DateTimeFormat('en-GB', { timeZone: HOURS.zone, ...options }).format(start);
const date = start => format(start, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const time = start => format(start, { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
const paragraph = text => `<p class="text" style="margin:0 0 22px;font-size:16px;line-height:1.55;color:${C.text};${WRAP}">${asTyped(text)}</p>`;

export function bookingHtml(status, guest, start, { previous, session, refund, canReply } = {}) {
    const subject = (guest.locale === 'de' ? 'Ihr Termin mit Willi Wolff' : 'Your call with Willi Wolff');
    const details = [
        [date(start), status === 'moved' ? 'New date' : 'Date'],
        [time(start), 'Berlin time'],
        [LABELS.en[guest.call], 'Session'],
    ];
    return mailCard(titles[status],
        `<div class="muted" style="margin-top:8px;font-size:15px;line-height:1.5;color:${C.muted};${WRAP}">`
        + (guest.name ? `<b class="ink" style="color:${C.ink}">${escapeHtml(guest.name)}</b> · ` : '')
        + escapeHtml(guest.email) + '</div>'
        + factPanel(details)
        + (status === 'moved' ? paragraph(`Previously scheduled for ${date(previous)} at ${time(previous)}.`) : '')
        + (refund ? paragraph('Paid, not refunded. Review the payment in Stripe.\nStripe payment: ' + (guest.payment || 'unknown')) : '')
        + (guest.topic ? `<p class="muted" style="margin:0 0 6px;font-size:13px;color:${C.muted}">Topic</p>` + paragraph(guest.topic) : '')
        + (canReply ? replyButton(guest, subject) : '')
        + (session ? `<p class="muted" style="margin:20px 0 0;font-size:12px;color:${C.muted};${WRAP}">Stripe session: ${escapeHtml(session)}</p>` : ''),
        status === 'confirmed' || status === 'paid');
}

export function unmatchedPaymentHtml(text) {
    return mailCard('Refund or rebook this payment.', '<div style="height:18px"></div>' + paragraph(text), false);
}
