// Written for Gmail: tables and inline styles, no images, no web fonts. The
// <style> block only adds what a mail program may ignore without harm: narrower
// padding on a phone and the dark palette of the site where a program follows
// the device.
//

export const escapeHtml = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
export const MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
// The light palette of the site, as plain values: an email cannot read its tokens.
export const C = { bg: '#ffffff', page: '#f6f8fa', border: '#e2e8ee', ink: '#0b1622', text: '#27323f', muted: '#5b6878', brand: '#0d9488', soft: '#e7f4f3', softLine: '#cfe5e3', amber: '#fbbf24', sky: '#38bdf8', white: '#ffffff' };
const DARK = '.page{background:#060d15 !important}.card{background:#0b1622 !important;border-color:#213243 !important}.ink{color:#f4f7fa !important}.text{color:#d3dbe4 !important}.muted{color:#9dabba !important}.soft{background:#10302f !important}.line{border-color:#1f4a47 !important}.btn{background:#2dd4bf !important;color:#062521 !important}';
// On a phone the facts stand under each other.
const PHONE = '.pad{padding-left:20px !important;padding-right:20px !important}.big{font-size:24px !important}'
    + '.fact{display:block !important;width:auto !important;border-left:none !important;padding:0 !important}.fact + .fact{padding-top:14px !important}';

// Text as the visitor typed it: line breaks, indents and runs of spaces are kept
// without relying on a style a mail program may drop.
export const asTyped = v => escapeHtml(v).replace(/\t/g, '    ').replace(/^ +| {2,}/gm, run => '&nbsp;'.repeat(run.length)).replace(/\r?\n/g, '<br>');

// "Reply to Ada". A title or a "Surname, Name" would make a wrong first name, so then it is "Reply".
function firstName(name) {
    const first = (name || '').split(' ')[0];
    return /[.,]$/.test(first) || /^(dr|prof|herr|frau|mr|mrs|ms|mx|dipl|ing)$/i.test(first) ? '' : first;
}

// A long word, link or address breaks inside the card and does not widen it.
export const WRAP = 'overflow-wrap:anywhere;word-break:break-word';

// Five small dots and squares in the colours of the first screen.
function confetti() {
    return [C.brand, C.amber, C.sky, C.brand, C.amber].map((colour, i) => {
        const size = 8 + (i % 3) * 2;
        return `<span style="display:inline-block;width:${size}px;height:${size}px;border-radius:${i % 2 ? '2px' : '50%'};background:${colour};margin:0 ${5 + (i % 2) * 4}px 0 0;vertical-align:middle"></span>`;
    }).join('');
}

// The key facts, as big figures like the numbers on the site.
function facts(list) {
    const width = Math.floor(100 / list.length);
    return list.map(([value, label], i) =>
        `<td class="fact line" style="width:${width}%;vertical-align:top;padding:2px ${i === list.length - 1 ? 0 : 14}px 2px ${i ? 18 : 0}px;${i ? 'border-left:1px solid ' + C.softLine : ''}">`
        + `<div class="ink" style="font-size:19px;font-weight:800;letter-spacing:-0.02em;line-height:1.25;color:${C.ink};${WRAP}">${escapeHtml(value)}</div>`
        + `<div class="muted" style="margin-top:4px;font-size:13px;color:${C.muted}">${label}</div></td>`).join('');
}

export function mailCard(title, body, celebrate = true) {
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        + '<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">'
        + `<style>@media (prefers-color-scheme: dark){${DARK}}@media (max-width:480px){${PHONE}}</style></head>`
        + `<body class="page" style="margin:0;padding:0;background:${C.page}">`
        + `<table role="presentation" class="page" width="100%" cellpadding="0" cellspacing="0" style="background:${C.page}"><tr><td align="center" style="padding:24px 12px">`
        + `<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;table-layout:fixed;font-family:${FONT}">`
        + `<tr><td class="card pad" style="background:${C.bg};border:1px solid ${C.border};border-radius:16px;padding:30px 36px 32px">`
        + `<div style="line-height:1;margin-bottom:14px">${celebrate ? confetti() : `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${C.amber}"></span>`}</div>`
        + `<div class="ink big" style="font-size:28px;font-weight:800;letter-spacing:-0.03em;line-height:1.15;color:${C.ink}">${escapeHtml(title)}</div>`
        + body
        + '</td></tr></table></td></tr></table></body></html>';
}

export function factPanel(items, footer = '') {
    return `<table role="presentation" class="soft" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;background:${C.soft};border-radius:12px"><tr><td style="padding:18px 20px">`
        + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed"><tr>${facts(items)}</tr></table>`
        + footer + '</td></tr></table>';
}

// Start a new message so that Gmail does not quote the notification.
export function replyButton({ name, email }, subject, ref = '') {
    const first = firstName(name);
    const href = 'mailto:' + encodeURIComponent(email).replace(/%40/g, '@') + '?subject=' + encodeURIComponent(subject);
    return '<table role="presentation" cellpadding="0" cellspacing="0"><tr>'
        + `<td><a class="btn" href="${escapeHtml(href)}" style="display:inline-block;padding:13px 24px;border-radius:999px;background:${C.brand};color:${C.white};font-size:15px;font-weight:600;text-decoration:none;${WRAP}">${first ? 'Reply to ' + escapeHtml(first) : 'Reply'}</a></td>`
        + (ref ? `<td class="muted" style="padding-left:16px;font-family:${MONO};font-size:13px;color:${C.muted}">${escapeHtml(ref)}</td>` : '')
        + '</tr></table>';
}
