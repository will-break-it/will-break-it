// The first screen's intro, once per visit on the home page: "Bring the problem."
// comes apart into pieces cut from its own letters, which arc round and land as
// the headline's coloured word while the words around it change letter by letter.
// It plays only where the final headline fits on one line; a longer headline
// stands as it is.
// Then the year of work fills in behind it. Everything else on the first screen
// stands from the start and does not move.
//
// The page's HTML holds the final state; the head script adds the class `intro`
// only on the home page, without reduced motion and once per browser session.
// Any scroll, key or tap jumps to the end. If this file never runs, a CSS timer
// shows the page anyway.
(function () {
    const html = document.documentElement;
    if (!html.classList.contains('intro')) return;
    // Arriving this late (a slow connection), the CSS failsafe is about to show the page or
    // already has: leave it as it is rather than hide it again.
    if (performance.now() > 3500) { html.classList.remove('intro'); return; }
    const h1 = document.querySelector('.lead-title');
    const noun = h1 && h1.querySelector('em');
    if (!h1 || !noun || scrollY > 40) { html.classList.remove('intro'); return; }
    html.classList.add('intro-run');
    try { sessionStorage.setItem('intro', '1'); } catch (e) {}

    const de = html.lang === 'de';
    const finalHTML = h1.innerHTML;
    const finalPre = h1.textContent.trim().slice(0, h1.textContent.trim().indexOf(noun.textContent));
    const startPre = de ? 'Sie bringen das ' : 'Bring the ';
    const startNoun = de ? 'Problem' : 'problem';
    const timers = [];
    const at = (ms, f) => timers.push(setTimeout(f, ms));
    const rnd = (a, b) => a + Math.random() * (b - a);
    const easing = 'cubic-bezier(0.45,0,0.25,1)';
    let layer = null, done = false;
    let pre, P, dot; // the first sentence's parts, once play() has written it
    const chars = w => [...w].map(c => '<span>' + c + '</span>').join('');
    const heat = document.querySelector('.lead-heat');

    // The end state, reached by the intro or by skipping it.
    function finish(skipped) {
        if (done) return;
        done = true;
        timers.forEach(clearTimeout);
        removeEventListener('scroll', skip); removeEventListener('keydown', skip); removeEventListener('pointerdown', skip); removeEventListener('wheel', skip);
        if (layer) layer.remove();
        h1.getAnimations({ subtree: true }).forEach(a => a.cancel());
        h1.innerHTML = finalHTML;
        for (const property of ['transform', 'transition', 'minHeight', 'whiteSpace']) h1.style[property] = '';
        // Taking the class away starts the grid's own scattered reveal.
        html.classList.remove('intro', 'intro-run');
        if (heat && skipped) heat.querySelectorAll('i').forEach(i => { i.style.animationDelay = '0ms'; });
    }
    const skip = () => finish(true);
    addEventListener('scroll', skip, { passive: true }); addEventListener('wheel', skip, { passive: true });
    addEventListener('keydown', skip); addEventListener('pointerdown', skip);

    // A word laid out as cells of ink, each cell a window onto a copy of the word.
    function cellsOf(el, step) {
        const r = el.getBoundingClientRect(), st = getComputedStyle(el);
        const c = document.createElement('canvas'); c.width = Math.ceil(r.width) + 2; c.height = Math.ceil(r.height);
        const x = c.getContext('2d');
        x.font = st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily; x.letterSpacing = st.letterSpacing;
        const m = x.measureText(el.textContent); x.fillText(el.textContent, 0, m.fontBoundingBoxAscent);
        const d = x.getImageData(0, 0, c.width, c.height).data, out = [];
        for (let y = 0; y < c.height; y += step) for (let xx = 0; xx < c.width; xx += step) {
            let ink = false;
            for (let yy = y; yy < Math.min(y + step, c.height) && !ink; yy++) for (let x2 = xx; x2 < Math.min(xx + step, c.width); x2++) if (d[(yy * c.width + x2) * 4 + 3] > 8) { ink = true; break; }
            if (ink) out.push({ dx: xx, dy: y, x: r.left + xx, y: r.top + y });
        }
        return { cells: out, r, st, text: el.textContent };
    }
    function piece(cls, w, cell) {
        const s = document.createElement('span'); s.className = cls; s.textContent = w.text;
        s.style.font = w.st.fontWeight + ' ' + w.st.fontSize + ' ' + w.st.fontFamily; s.style.letterSpacing = w.st.letterSpacing;
        s.style.lineHeight = w.r.height + 'px'; s.style.left = -cell.dx + 'px'; s.style.top = -cell.dy + 'px';
        return s;
    }

    // Letters that stay glide to their new place, changed ones cross-fade in place,
    // removed ones fade where they stood, new ones fade in.
    function morph(box, next, glide, settle) {
        const old = [...box.children], a = old.map(e => e.textContent).join(''), b = next;
        const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
        for (let x = a.length - 1; x >= 0; x--) for (let y = b.length - 1; y >= 0; y--) L[x][y] = a[x] === b[y] ? L[x + 1][y + 1] + 1 : Math.max(L[x + 1][y], L[x][y + 1]);
        const ops = []; let x = 0, y = 0;
        while (x < a.length || y < b.length) {
            if (x < a.length && y < b.length && a[x] === b[y]) { ops.push({ k: 'keep', x, y }); x++; y++; }
            else if (y < b.length && (x === a.length || L[x][y + 1] >= L[x + 1][y])) { ops.push({ k: 'ins', y }); y++; }
            else { ops.push({ k: 'del', x }); x++; }
        }
        const plan = []; let run = [];
        const flush = () => {
            const d = run.filter(o => o.k === 'del'), n = run.filter(o => o.k === 'ins'), m = Math.min(d.length, n.length);
            for (let q = 0; q < m; q++) plan.push({ k: 'swap', x: d[d.length - m + q].x, y: n[n.length - m + q].y });
            d.slice(0, d.length - m).forEach(o => plan.push(o)); n.slice(0, n.length - m).forEach(o => plan.push(o)); run = [];
        };
        ops.forEach(o => { if (o.k === 'keep') { flush(); plan.push(o); } else run.push(o); }); flush();
        const first = new Map(old.concat(glide).map(e => [e, e.getBoundingClientRect().left]));
        const firstTop = new Map(glide.map(e => [e, e.getBoundingClientRect().top]));
        const boxLeft = box.getBoundingClientRect().left;
        const gone = plan.filter(o => o.k === 'del').map(o => old[o.x]);
        const born = [], swaps = [];
        const nextEls = plan.filter(o => o.k !== 'del').sort((p, q) => p.y - q.y).map(o => {
            if (o.k === 'ins') { const e = document.createElement('span'); e.textContent = b[o.y]; born.push(e); return e; }
            const e = old[o.x]; if (o.k === 'swap') swaps.push({ e, to: b[o.y] }); return e;
        });
        swaps.forEach(sw => { const g = document.createElement('span'); g.textContent = sw.e.textContent; g.style.position = 'absolute'; g.style.left = (first.get(sw.e) - boxLeft) + 'px'; first.set(g, first.get(sw.e)); sw.e.textContent = sw.to; gone.push(g); });
        gone.forEach(e => { e.style.position = 'absolute'; });
        box.replaceChildren(...nextEls, ...gone);
        if (settle) settle();
        const boxLeft2 = box.getBoundingClientRect().left;
        gone.forEach(e => { e.style.left = (first.get(e) - boxLeft2) + 'px'; });
        [...nextEls.filter(e => !born.includes(e)), ...glide].forEach(e => {
            const now = e.getBoundingClientRect(), dx = first.get(e) - now.left;
            // The full stop also changes lines where the coloured word moves to the next one.
            const dy = firstTop.has(e) ? firstTop.get(e) - now.top : 0;
            if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) e.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 480, delay: 80, easing: 'cubic-bezier(0.65,0,0.35,1)', fill: 'backwards' });
        });
        const fadeOut = [{ opacity: 1, filter: 'blur(0)', transform: 'none' }, { opacity: 0, filter: 'blur(4px)', transform: 'translateY(-0.18em)' }];
        const fadeIn = [{ opacity: 0, filter: 'blur(4px)', transform: 'translateY(0.18em)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }];
        gone.forEach((e, k) => e.animate(fadeOut, { duration: 240, delay: k * 25, easing: 'ease-in', fill: 'forwards' }).finished.then(() => e.remove(), () => {}));
        born.forEach((e, k) => e.animate(fadeIn, { duration: 300, delay: 150 + k * 35, easing: 'ease-out', fill: 'backwards' }));
        swaps.forEach(({ e }, k) => e.animate(fadeIn, { duration: 280, delay: 120 + 50 * k, easing: 'ease-out', fill: 'backwards' }));
    }

    function play() {
        if (done) return;
        // The buttons and the text below are on the page already, so the headline keeps the
        // room of its final lines and nothing moves. Where those are a single line, the first
        // sentence stays on one line too, into the page's margins if need be. Where it does
        // not fit even then, the page shows without the intro.
        const room = h1.getBoundingClientRect().height;
        // The morph keeps each sentence on one line. A headline that wraps would run
        // off the screen while it plays, so it shows at once instead.
        if (room >= 1.5 * parseFloat(getComputedStyle(h1).lineHeight)) { finish(false); return; }
        h1.style.minHeight = room + 'px';
        if (room < 1.5 * parseFloat(getComputedStyle(h1).lineHeight)) h1.style.whiteSpace = 'nowrap';
        h1.innerHTML = '<span class="intro-pre">' + chars(startPre) + '</span><em class="intro-problem">' + startNoun + '</em><span class="intro-dot">.</span>';
        if (h1.offsetHeight > room + 1 || h1.offsetWidth > html.clientWidth) { finish(true); return; }
        pre = h1.querySelector('.intro-pre'); P = h1.querySelector('em'); dot = h1.querySelector('.intro-dot');
        h1.animate([{ opacity: 0, transform: 'translateY(12px)', filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 480, easing: 'cubic-bezier(0.22,1,0.36,1)' });
        h1.style.opacity = '1';
        const fsz = parseFloat(getComputedStyle(P).fontSize), step = Math.max(4, Math.round(fsz / 7));
        at(650, () => { try { flight(); } catch (e) { finish(true); } });
        function flight() {
            const from = cellsOf(P, step);
            layer = document.createElement('div'); layer.className = 'intro-layer'; layer.setAttribute('aria-hidden', 'true'); document.body.append(layer);
            const tiles = from.cells.map(c => {
                const t = document.createElement('div'); t.className = 'intro-tile'; t.style.width = t.style.height = step + 'px';
                t.append(piece('intro-from', from, c)); t.style.transform = 'translate(' + c.x + 'px,' + c.y + 'px)'; layer.append(t);
                return { t, c };
            });
            P.style.visibility = 'hidden';
            const nl0 = P.getBoundingClientRect().left;
            h1.style.transition = 'none';
            morph(pre, finalPre, [dot], () => {
                P.textContent = noun.textContent; P.className = 'intro-solution';
                h1.style.transform = 'translateX(' + (nl0 - P.getBoundingClientRect().left) + 'px)';
            });
            const pinned = h1.style.transform; h1.style.transform = 'none'; const to = cellsOf(P, step); h1.style.transform = pinned;
            const FLIGHT = 1700;
            at(250, () => { h1.style.transition = 'transform ' + FLIGHT + 'ms ' + easing; h1.style.transform = 'none'; });
            const pc = { x: from.r.left + from.r.width / 2, y: from.r.top + from.r.height / 2 };
            const C = { x: (pc.x + to.r.left + to.r.width / 2) / 2, y: pc.y - fsz * 0.1 };
            const swarm = [{ dir: 1, bulge: 1.4 }, { dir: -1, bulge: 0.9 }, { dir: 1, bulge: 0.6 }, { dir: -1, bulge: 1.7 }];
            // One path per piece: it leaves its place, arcs round the word and settles on its target.
            const path = (a, b, g, wander) => {
                const pa = { r: Math.hypot(a.x - C.x, (a.y - C.y) / 0.55), a: Math.atan2((a.y - C.y) / 0.55, a.x - C.x) };
                const pb = { r: Math.hypot(b.x - C.x, (b.y - C.y) / 0.55), a: Math.atan2((b.y - C.y) / 0.55, b.x - C.x) };
                let delta = pb.a - pa.a; while (delta > Math.PI) delta -= 2 * Math.PI; while (delta < -Math.PI) delta += 2 * Math.PI;
                if (Math.sign(delta) !== g.dir) delta += g.dir * 2 * Math.PI; delta += g.dir * rnd(0.1, 0.6) * Math.PI;
                const bulge = g.bulge * fsz * rnd(0.7, 1.3), spin = rnd(-140, 140), frames = [];
                for (let k = 0; k <= 40; k++) {
                    const e = k / 40, ang = pa.a + delta * e, rad = pa.r + (pb.r - pa.r) * e + bulge * Math.sin(Math.PI * e);
                    let x = C.x + Math.cos(ang) * rad, y = C.y + Math.sin(ang) * rad * 0.55;
                    const inW = Math.min(1, e / 0.08), outW = Math.min(1, (1 - e) / 0.08);
                    x = a.x + (x - a.x) * inW; y = a.y + (y - a.y) * inW; x = b.x + (x - b.x) * outW; y = b.y + (y - b.y) * outW;
                    if (wander && e > 0.72) { const w = Math.sin(Math.PI * (e - 0.72) / 0.28); x += wander.x * w; y += wander.y * w; }
                    frames.push({ offset: e, transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + spin * Math.sin(Math.PI * e) + 'deg) scale(' + (1 + 0.22 * Math.sin(Math.PI * e)) + ')' });
                }
                return frames;
            };
            const targets = to.cells.slice(), order = tiles.map((o, i) => i).sort(() => Math.random() - 0.5);
            let end = 0;
            order.forEach((i, n) => {
                const o = tiles[i], g = swarm[n % 4];
                const edge = Math.abs(o.c.x - pc.x) / (from.r.width / 2), delay = (1 - edge) * 300 + rnd(0, 280);
                const dur = rnd(1250, 1650), target = targets[n];
                if (!target) {
                    o.t.animate(path(o.c, { x: C.x + rnd(-200, 200), y: C.y + rnd(-60, 60) }, g, null).map(f => Object.assign(f, { opacity: 1 - f.offset })), { duration: dur * 0.8, delay, easing, fill: 'forwards' });
                    return;
                }
                const wander = Math.random() < 0.15 ? { x: step * rnd(1, 2) * (Math.random() < 0.5 ? -1 : 1), y: step * rnd(-1, 1) } : null;
                const p2 = piece('intro-to', to, target); o.t.append(p2);
                o.t.animate(path(o.c, target, g, wander), { duration: dur, delay, easing, fill: 'forwards' });
                o.t.querySelector('.intro-from').animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0, offset: 0.62 }, { opacity: 0 }], { duration: dur, delay, fill: 'forwards' });
                p2.animate([{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1, offset: 0.62 }, { opacity: 1 }], { duration: dur, delay, fill: 'forwards' });
                end = Math.max(end, delay + dur);
            });
            // Pieces the problem did not have arrive last, from further out.
            targets.slice(tiles.length).forEach((target, k) => {
                const t = document.createElement('div'); t.className = 'intro-tile'; t.style.width = t.style.height = step + 'px';
                const p2 = piece('intro-to', to, target); p2.style.opacity = '1'; t.append(p2); layer.append(t);
                const side = Math.random() < 0.5 ? -1 : 1, start = { x: C.x + side * rnd(300, 520), y: C.y + rnd(-120, 120) };
                t.style.opacity = '0'; t.style.transform = 'translate(' + start.x + 'px,' + start.y + 'px)';
                const delay = 450 + k * 40, dur = rnd(1100, 1400);
                t.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1 }], { duration: dur, delay, fill: 'forwards' });
                t.animate(path(start, target, swarm[k % 4], null), { duration: dur, delay, easing, fill: 'forwards' });
                end = Math.max(end, delay + dur);
            });
            end = Math.max(end, 250 + FLIGHT);
            // The real word takes over under the pieces, which then melt away.
            at(end, () => {
                P.style.visibility = '';
                P.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, fill: 'backwards' });
                layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: 180, fill: 'forwards' });
                at(420, () => finish(false));
            });
        }
    }

    // Measuring the word needs the web font. If it is slow, show the page without the intro;
    // if anything here fails, show the page as it is. Nothing waits longer than 6 s.
    const safePlay = () => { try { play(); } catch (e) { finish(true); } };
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fonts.then(() => true), new Promise(r => setTimeout(() => r(false), 1200))])
        .then(ok => { if (ok) requestAnimationFrame(safePlay); else finish(true); });
    setTimeout(() => finish(true), 6000);
})();
