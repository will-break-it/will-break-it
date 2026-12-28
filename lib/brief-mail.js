// The email Will receives for a brief, as HTML. Its plain-text twin is
// messageText() in enquiry.js; a mail program shows one or the other.
//
// Will chose this design from four (November 2026): a white card with a few
// dots of confetti and "A new brief came in.", then the three facts that decide
// (budget, timeline, kind of project) as big figures, what the visitor needs,
// and a button that starts a reply.
//
// Everything from the brief is untrusted text and goes through escapeHtml().
// The only link is the reply button, built from the address that validate()
// has already accepted.
//
// Gmail's own Reply quotes this email under the answer, so the visitor may see
// it. Nothing here is written that they should not read. The button starts a
// fresh message with no quote.

import { asTyped, C, escapeHtml, factPanel, mailCard, MONO, replyButton, WRAP } from './mail-card.js';

// The words of the form, where the brief carries the value an agent would send.
const KIND = {
    ai_automation: 'AI agent or automation',
    backend_architecture: 'Legacy, backend or architecture',
    blockchain_distributed: 'Blockchain or distributed systems',
    architecture_review: 'Architecture review',
    security_review: 'SaaS security review',
    technical_workshop: 'Technical workshop',
    backend_performance: 'Performance and cloud costs',
    document_automation: 'Document automation',
    software_takeover: 'Software takeover',
    migration_assessment: 'Migration assessment',
    web_mobile: 'Website, booking system or app',
    other: 'Something else',
};
const ENGAGEMENT = { hourly: 'Hourly', fixed_price: 'Fixed price' };
const ROUTE = { form: 'the form', api: 'the API', mcp: 'the MCP tool' };

const capital = v => (v ? v.charAt(0).toUpperCase() + v.slice(1) : v);

// "10000-40000" reads as "10,000 to 40,000 EUR", and so do the form's "under 10000" and
// "over 40000". Only a bare amount or range is rewritten: an agent may write anything here
// ("5000 USD", "approved for 2027"), and that stays as it was written.
export function budgetLabel(value) {
    if (!value) return '';
    const amount = value.match(/^(?:(under|over)\s+)?(\d+)(?:\s*-\s*(\d+))?$/i);
    if (!amount) return capital(value);
    const figure = n => n.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return capital((amount[1] ? amount[1].toLowerCase() + ' ' : '') + figure(amount[2]) + (amount[3] ? ' to ' + figure(amount[3]) : '') + ' EUR');
}

export function briefHtml(brief, ref, via) {
    const who = brief.name || brief.email;
    const subject = (brief.locale === 'de' ? 'Ihre Anfrage ' : 'Your brief ') + ref;
    const byAgent = brief.submitted_by === 'agent';
    const origin = (byAgent ? 'Sent by an agent' + (brief.agent ? ' (' + brief.agent + ')' : '') + ' on behalf of this person' : 'Sent by a person')
        + ', through ' + (ROUTE[via] || via) + ', in ' + (brief.locale === 'de' ? 'German' : 'English') + '.';
    const summary = asTyped(brief.summary);

    // The form's empty budget is its "Not sure yet". An agent that names none has said nothing.
    const budget = budgetLabel(brief.budget_eur) || (via === 'form' ? 'Not sure yet' : '');
    const deciding = [[budget, 'Budget'], [capital(brief.timeline), 'Timeline'], [KIND[brief.project_type] || brief.project_type, 'Kind of project']].filter(([value]) => value);
    const engagement = ENGAGEMENT[brief.engagement];

    return mailCard('A new brief came in.',
        `<div class="muted" style="margin-top:8px;font-size:15px;line-height:1.5;color:${C.muted};${WRAP}">From <b class="ink" style="color:${C.ink}">${escapeHtml(who)}</b>${brief.company ? ', ' + escapeHtml(brief.company) : ''}`
        + (byAgent ? `<br>Via an agent${brief.agent ? ' (' + escapeHtml(brief.agent) + ')' : ''}` : '') + '</div>'
        + factPanel(deciding, engagement ? `<div class="muted line" style="margin-top:14px;padding-top:12px;border-top:1px solid ${C.softLine};font-size:14px;color:${C.muted}">Engagement: <b class="ink" style="color:${C.ink}">${engagement}</b></div>` : '')
        // the brief
        + `<p class="muted" style="margin:0 0 6px;font-size:13px;color:${C.muted}">What they need</p>`
        + `<p class="text" style="margin:0 0 26px;font-size:16px;line-height:1.6;color:${C.text};${WRAP}">${summary}</p>`
        + replyButton(brief, subject, ref)
        + `<p class="muted" style="margin:22px 0 0;font-size:12px;line-height:1.6;color:${C.muted};${WRAP}">${escapeHtml(origin)} Reference <span style="font-family:${MONO}">${escapeHtml(ref)}</span>. `
        + `Replying to this email writes to ${escapeHtml(brief.email)}.</p>`
    );
}
