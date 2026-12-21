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
    async function load() {
        grid.textContent = '';
        slotBox.textContent = '';
        month.textContent = T.loading;
        state.time = '';
        go.disabled = true;
        const { status: code, data } = await api('/api/booking/slots?call=' + encodeURIComponent(state.call));
        if (code !== 200 || !data.ok) {
            month.textContent = '';
            say(data.error || T.noTimes, true);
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

    root.querySelectorAll('input[name="bk-call"]').forEach(input => input.addEventListener('change', () => {
        state.call = input.value;
        root.querySelectorAll('.bk-call-text[data-call]').forEach(p => { p.hidden = p.getAttribute('data-call') !== state.call; });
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
        submit.textContent = paid() ? T.bookPaid + ', ' + config.calls[state.call].price + ' EUR' : T.bookFree;
        pick.hidden = true;
        form.hidden = false;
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
        if (data.ok && data.checkout_url) { location.href = data.checkout_url; return; }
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

    // --- the link in the invitation --------------------------------------------
    async function move() {
        go.disabled = true;
        const { data } = await api('/api/booking/manage', { token: state.token, action: 'move', start: state.time, locale: lang });
        say(data.error || data.message, !data.ok);
        if (data.ok) { pick.hidden = true; $('bk-manage-when').textContent = fmtWhen(new Date(data.start)); $('bk-manage').hidden = false; }
        else load();
    }

    async function manage(token) {
        state.token = token;
        pick.hidden = true;
        const { data } = await api('/api/booking/manage?locale=' + lang + '&token=' + encodeURIComponent(token));
        if (!data.ok) { say(data.error, true); pick.hidden = false; load(); return; }
        $('bk-manage-when').textContent = config.calls[data.call].label + ': ' + fmtWhen(new Date(data.start));
        $('bk-manage').hidden = false;
        if (!data.can_change) { $('bk-move').hidden = true; $('bk-cancel').hidden = true; return; }
        let armed = false;
        $('bk-cancel').addEventListener('click', async () => {
            // A second press confirms; no browser dialog.
            if (!armed) { armed = true; $('bk-cancel').textContent = T.cancel + ' ✓?'; return; }
            const { data: done } = await api('/api/booking/manage', { token, action: 'cancel', locale: lang });
            say(done.error || done.message, !done.ok);
            if (done.ok) $('bk-manage').hidden = true;
        });
        $('bk-move').addEventListener('click', () => {
            state.mode = 'move';
            state.call = data.call;
            root.querySelectorAll('input[name="bk-call"]').forEach(i => { i.checked = i.value === data.call; i.disabled = true; });
            root.querySelectorAll('.bk-call-text[data-call]').forEach(p => { p.hidden = p.getAttribute('data-call') !== data.call; });
            go.textContent = T.move;
            $('bk-manage').hidden = true;
            pick.hidden = false;
            load();
        });
    }

    const params = new URLSearchParams(location.search);
    if (params.get('manage')) { manage(params.get('manage')); return; }
    if (params.get('paid')) say(T.paid);
    else if (params.get('unpaid')) say(T.unpaid, true);
    load();
})();
