// Booking page: the calendar of free times, the short form, and the answers
// to the links in the invitation. The server side is lib/booking-flow.js.
// Times are shown in the visitor's own time zone; the server works in UTC.
(function () {
    const root = document.getElementById('book');
    if (!root) return;
    const config = JSON.parse(root.getAttribute('data-config'));
    const T = config.t;
    const lang = config.lang;
    const locale = lang === 'de' ? 'de-DE' : 'en-GB';
    const $ = id => document.getElementById(id);
    // Statistics (js/track.js): steps only, never what the visitor typed.
    // This file runs while the page is parsed, before the deferred js/track.js:
    // an event from that moment waits for it.
    const track = (name, data) => {
        const go = () => window.wwTrack ? window.wwTrack(name, Object.assign({ lang }, data)) : Promise.resolve();
        if (window.wwTrack) return go();
        return new Promise(resolve => document.addEventListener('DOMContentLoaded', () => resolve(go()), { once: true }));
    };
    if (window.wwFocus?.prompt) $('bk-topic').placeholder = window.wwFocus.prompt;
    const pick = $('bk-pick');
    const form = $('bk-form');
    const status = $('bk-status');
    const grid = $('bk-grid');
    const month = $('bk-month');
    const dayHead = $('bk-day');
    const slotBox = $('bk-slots');
    const go = $('bk-continue');
    const submit = $('bk-submit');

    const state = { call: 'intro', byDay: new Map(), year: 0, month: 0, day: '', time: '', mode: 'book', token: '' };
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    $('bk-zone').textContent = T.zone + (zone ? ' (' + zone.replace(/_/g, ' ') + ')' : '');

    const pad = n => String(n).padStart(2, '0');
    const keyOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const fmtTime = d => d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
    const fmtDay = d => d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
    const money = n => n.toLocaleString(locale, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
    const fmtWhen = d => fmtDay(d) + ', ' + fmtTime(d);

    function say(text, error) {
        status.textContent = text;
        status.classList.toggle('is-error', Boolean(error));
        status.hidden = !text;
    }

    async function api(path, body) {
        const init = body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {};
        const response = await fetch(path, init);
        let data = {};
        try { data = await response.json(); } catch (e) { /* not JSON */ }
        return { status: response.status, data };
    }

    // --- step 1 ---------------------------------------------------------------
    let latestLoad = 0;
    async function load() {
        const request = ++latestLoad;
        const sooner = $('bk-sooner');
        sooner.hidden = true;
        dayHead.textContent = '';
        $('bk-prev').disabled = $('bk-next').disabled = true;
        grid.textContent = '';
        slotBox.textContent = '';
        month.textContent = T.loading;
        state.time = '';
        go.disabled = true;
        const { status: code, data } = await api('/api/booking/slots?call=' + encodeURIComponent(state.call))
            .catch(() => ({ status: 0, data: {} }));
        if (request !== latestLoad) return;
        if (code !== 200 || !data?.ok || !Array.isArray(data.slots)) {
            sooner.hidden = state.mode !== 'book';
            if (state.mode === 'book') track('booking-availability-error', { call: state.call, status: code });
            month.textContent = '';
            say(data?.error || T.calendarUnavailable, true);
            return;
        }
        state.byDay = new Map();
        for (const iso of data.slots) {
            const d = new Date(iso);
            const k = keyOf(d);
            if (!state.byDay.has(k)) state.byDay.set(k, []);
            state.byDay.get(k).push(d);
        }
        const first = data.slots.length ? new Date(data.slots[0]) : new Date();
        if (state.mode === 'book') {
            const wait = data.slots.length ? Math.max(0, Math.floor((first.getTime() - Date.now()) / 86400000)) : null;
            sooner.hidden = wait !== null && wait < 3;
            track('booking-availability', { call: state.call, wait_days: wait ?? 'none' });
        }
        state.year = first.getFullYear();
        state.month = first.getMonth();
        state.day = data.slots.length ? keyOf(first) : '';
        drawMonth();
        drawDay();
    }

    function drawMonth() {
        const start = new Date(state.year, state.month, 1);
        month.textContent = start.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
        grid.textContent = '';
        // Monday first.
        for (let i = 0; i < 7; i++) {
            const label = document.createElement('span');
            label.className = 'bk-wd';
            label.textContent = new Date(2024, 0, 1 + i).toLocaleDateString(locale, { weekday: 'short' }).replace('.', '');
            grid.appendChild(label);
        }
        for (let i = 0; i < (start.getDay() + 6) % 7; i++) grid.appendChild(document.createElement('span'));
        const days = new Date(state.year, state.month + 1, 0).getDate();
        for (let n = 1; n <= days; n++) {
            const d = new Date(state.year, state.month, n);
            const k = keyOf(d);
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'bk-date';
            b.textContent = String(n);
            b.setAttribute('aria-label', fmtDay(d));
            if (state.byDay.has(k)) {
                b.classList.add('is-free');
                if (k === state.day) { b.classList.add('is-on'); b.setAttribute('aria-current', 'date'); }
                b.addEventListener('click', () => { state.day = k; state.time = ''; go.disabled = true; drawMonth(); drawDay(); });
            } else {
                b.disabled = true;
            }
            grid.appendChild(b);
        }
        const now = new Date();
        const keys = [...state.byDay.keys()].sort();
        const last = keys.length ? new Date(keys[keys.length - 1] + 'T12:00') : now;
        $('bk-prev').disabled = state.year * 12 + state.month <= now.getFullYear() * 12 + now.getMonth();
        $('bk-next').disabled = state.year * 12 + state.month >= last.getFullYear() * 12 + last.getMonth();
    }

    function drawDay() {
        slotBox.textContent = '';
        const list = state.byDay.get(state.day) || [];
        if (!list.length) {
            dayHead.textContent = '';
            const p = document.createElement('p');
            p.className = 'bk-note';
            p.textContent = T.noTimes;
            slotBox.appendChild(p);
            return;
        }
        dayHead.textContent = fmtDay(list[0]);
        for (const d of list) {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'bk-slot';
            b.textContent = fmtTime(d);
            b.setAttribute('aria-pressed', String(d.toISOString() === state.time));
            b.addEventListener('click', () => {
                state.time = d.toISOString();
                go.disabled = false;
                track('booking-slot', { call: state.call });
                slotBox.querySelectorAll('.bk-slot').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            });
            slotBox.appendChild(b);
        }
    }

    function shiftMonth(by) {
        const d = new Date(state.year, state.month + by, 1);
        state.year = d.getFullYear();
        state.month = d.getMonth();
        const inMonth = [...state.byDay.keys()].sort().find(k => k.startsWith(state.year + '-' + pad(state.month + 1)));
        state.day = inMonth || '';
        state.time = '';
        go.disabled = true;
        drawMonth();
        drawDay();
    }
    $('bk-prev').addEventListener('click', () => shiftMonth(-1));
    $('bk-next').addEventListener('click', () => shiftMonth(1));

    function selectCall(call) {
        state.call = call;
        root.querySelectorAll('input[name="bk-call"]').forEach(input => { input.checked = input.value === call; });
        root.querySelectorAll('.bk-call-text[data-call]').forEach(p => { p.hidden = p.dataset.call !== call; });
        const toggle = $('lang-toggle');
        if (toggle) toggle.search = '?call=' + call + (window.wwFocus?.query || '');
    }

    root.querySelectorAll('input[name="bk-call"]').forEach(input => input.addEventListener('change', () => {
        selectCall(input.value);
        track('booking-call-type', { call: state.call });
        say('');
        load();
    }));

    // --- step 2 ---------------------------------------------------------------
    const paid = () => config.calls[state.call].price > 0;

    go.addEventListener('click', async () => {
        if (!state.time) return;
        if (state.mode === 'move') return move();
        $('bk-chosen-when').textContent = fmtWhen(new Date(state.time));
        $('bk-chosen-call').textContent = config.calls[state.call].label;
        $('bk-waiver-row').hidden = !paid();
        $('bk-paynote').hidden = !paid();
        submit.textContent = paid() ? T.bookPaid + ', ' + money(config.calls[state.call].price) + ' EUR' : T.bookFree;
        pick.hidden = true;
        form.hidden = false;
        track('booking-details', { call: state.call, paid: paid() });
        say('');
        $('bk-email').focus();
    });
    $('bk-back').addEventListener('click', () => { form.hidden = true; pick.hidden = false; });

    function fieldError(id, text) {
        const input = $(id);
        const box = $(id + '-error');
        box.textContent = text || '';
        box.hidden = !text;
        if (input) input.setAttribute('aria-invalid', text ? 'true' : 'false');
    }

    form.addEventListener('submit', async event => {
        event.preventDefault();
        fieldError('bk-email', '');
        fieldError('bk-waiver', '');
        submit.disabled = true;
        const { status: code, data } = await api('/api/booking', {
            call: state.call, start: state.time, locale: lang,
            email: $('bk-email').value, name: $('bk-name').value, topic: $('bk-topic').value,
            waiver: $('bk-waiver').checked, hp_confirm: $('bk-confirm').value,
        });
        submit.disabled = false;
        if (data.ok && data.checkout_url) {
            // Leaving for Stripe: give the event a moment to go out first.
            await Promise.race([track('booking-checkout', { call: state.call }), new Promise(resolve => setTimeout(resolve, 400))]);
            location.href = data.checkout_url;
            return;
        }
        if (data.ok && data.manage) { track('booking-confirmed', { call: state.call, paid: false }); show(data.manage, 'ok'); return; }
        if (!data.ok) track('booking-error', { call: state.call, status: code });
        if (data.ok) { form.hidden = true; say(data.message); return; }
        if (data.fields) {
            if (data.fields.email) fieldError('bk-email', data.fields.email);
            if (data.fields.waiver) fieldError('bk-waiver', data.fields.waiver);
            if (data.fields.start || data.fields.call) { form.hidden = true; pick.hidden = false; say(data.fields.start || data.fields.call, true); }
            return;
        }
        if (code === 409) { form.hidden = true; pick.hidden = false; say(data.error, true); load(); return; }
        say(data.error || 'Error', true);
    });

    // --- the booking: after booking, after paying, and from the invitation --------
    const done = $('bk-done');
    const fill = (template, values) => template.replace(/\{(\w+)\}/g, (m, k) => values[k]);
    let shown = null; // the booking on screen, as /api/booking/manage describes it

    function icsLink(b) {
        const stamp = iso => iso.replace(/[-:]/g, '').replace(/\.\d+/, '');
        const lines = [
            'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//williwolff.com//booking//EN', 'BEGIN:VEVENT',
            'UID:' + state.token.split('.')[0] + '@williwolff.com',
            'DTSTAMP:' + stamp(new Date().toISOString()),
            'DTSTART:' + stamp(new Date(b.start).toISOString()), 'DTEND:' + stamp(new Date(b.end).toISOString()),
            'SUMMARY:' + T.icsTitle,
            b.meet ? 'LOCATION:' + b.meet : '',
            'DESCRIPTION:' + [b.meet, location.origin + location.pathname + '?manage=' + state.token].filter(Boolean).join('\\n'),
            'END:VEVENT', 'END:VCALENDAR',
        ].filter(Boolean);
        return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.join('\r\n'));
    }

    // mark: 'ok' after booking, 'cal' for the link in the invitation, 'x' once cancelled.
    function render(b, mark) {
        shown = b;
        const start = new Date(b.start);
        const call = config.calls[b.call];
        const holding = b.state === 'hold';
        done.dataset.mark = mark;
        $('bk-done-title').textContent = mark === 'x' ? T.cancelled
            : holding ? T.confirming
            : mark === 'ok' ? fill(T.seeYou, { day: start.toLocaleDateString(locale, { weekday: 'long' }) })
            : T.manage;
        $('bk-done-when').textContent = start.toLocaleDateString(locale, { day: 'numeric', month: 'long' }) + ', ' + fmtTime(start) + ' – ' + fmtTime(new Date(b.end));
        $('bk-done-what').textContent = [call.title, fill(T.minutes, { n: call.minutes }), call.price ? fill(T.paidSum, { eur: money(call.price) }) : T.free].join(', ');
        const open = mark !== 'x' && !holding;
        const meet = $('bk-chip-meet');
        meet.hidden = !open;
        meet.querySelector('span').textContent = '';
        if (b.meet) { const a = document.createElement('a'); a.href = b.meet; a.target = '_blank'; a.rel = 'noopener'; a.textContent = T.join; meet.querySelector('span').append(a); }
        else meet.querySelector('span').textContent = 'Google Meet';
        $('bk-chip-invite').hidden = !open;
        $('bk-chip-invoice').hidden = !open || !b.paid;
        $('bk-chips').hidden = !open;
        $('bk-done-actions').hidden = !open;
        $('bk-ics').href = open ? icsLink(b) : '#';
        $('bk-move').hidden = !b.can_change;
        $('bk-cancel').hidden = !b.can_change;
        $('bk-done-foot').textContent = mark === 'x' ? '' : holding ? '' : !b.can_change ? T.footLocked : b.paid ? T.footPaid : T.footFree;
        say('');
        pick.hidden = true;
        form.hidden = true;
        done.hidden = false;
        // The transitions.dev panel reveal and success check, restarted on every change.
        done.dataset.open = 'false';
        $('bk-check').dataset.state = 'out';
        void done.offsetWidth;
        requestAnimationFrame(() => { done.dataset.open = 'true'; $('bk-check').dataset.state = 'in'; });
    }

    async function describe() {
        return api('/api/booking/manage?locale=' + lang + '&token=' + encodeURIComponent(state.token));
    }

    // Back from Stripe the webhook may not have confirmed yet: ask again for a while.
    async function show(token, mark, paymentReturn = false) {
        state.token = token;
        pick.hidden = true;
        for (let tries = 0; ; tries++) {
            const { data } = await describe().catch(() => ({ data: null }));
            if (!data) { say(T.statusUnavailable, true); return; }
            if (!data.ok) { say(data.error, true); pick.hidden = false; load(); return; }
            if (paymentReturn && data.state === 'confirmed' && data.paid) {
                track('booking-paid', { call: data.call });
                history.replaceState(null, '', location.pathname + '?manage=' + encodeURIComponent(token));
            }
            render(data, mark);
            if (data.state !== 'hold' || tries >= 15) break;
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
        $('bk-done-title').focus({ preventScroll: true });
        done.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }

    let armed = false;
    $('bk-cancel').addEventListener('click', async () => {
        // A second press confirms; no browser dialog.
        if (!armed) { armed = true; $('bk-cancel').classList.add('is-armed'); $('bk-cancel-label').textContent = T.cancelSure; return; }
        $('bk-cancel').disabled = true;
        const { data: result } = await api('/api/booking/manage', { token: state.token, action: 'cancel', locale: lang });
        $('bk-cancel').disabled = false;
        if (!result.ok) { say(result.error, true); return; }
        track('booking-cancelled', { call: shown.call });
        render({ ...shown, can_change: false }, 'x');
        $('bk-done-foot').textContent = result.message;
    });
    $('bk-move').addEventListener('click', () => {
        state.mode = 'move';
        state.call = shown.call;
        root.querySelectorAll('input[name="bk-call"]').forEach(i => { i.checked = i.value === shown.call; i.disabled = true; });
        root.querySelectorAll('.bk-call-text[data-call]').forEach(p => { p.hidden = p.getAttribute('data-call') !== shown.call; });
        go.textContent = T.move;
        done.hidden = true;
        pick.hidden = false;
        load();
    });

    async function move() {
        go.disabled = true;
        const { data } = await api('/api/booking/manage', { token: state.token, action: 'move', start: state.time, locale: lang });
        if (!data.ok) { say(data.error, true); load(); return; }
        state.mode = 'book';
        track('booking-moved', { call: shown.call });
        await show(state.token, 'ok');
        say(data.message);
    }

    const params = new URLSearchParams(location.search);
    if (params.get('manage')) { show(params.get('manage'), 'cal'); return; }
    if (params.get('paid')) { show(params.get('paid'), 'ok', true); return; }
    selectCall(params.get('call') === 'hour' || params.get('unpaid') ? 'hour' : 'intro');
    if (params.get('unpaid')) { track('booking-payment-abandoned', {}); say(T.unpaid, true); }
    load();
})();
