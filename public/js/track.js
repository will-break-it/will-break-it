// Statistics events for Umami (self-hosted at stats.williwolff.com). Loaded before
// the Umami script. Umami counts page views itself; this file adds the steps that
// matter: clicks on "Book a call", "Send a brief" and the CV (as data-umami-event
// attributes, which Umami sends before the browser leaves the page), and
// window.wwTrack for book.js and brief.js. Events carry no name, email or text the
// visitor typed. A sector is a public page key, validated on forms by focus.js.
(function () {
    // Addresses go to the statistics without query or hash, the referrer too:
    // a link that manages a booking carries its token in the query.
    var bare = function (value) { return typeof value === 'string' ? value.split(/[?#]/)[0] : value; };
    window.wwBeforeSend = function (type, payload) {
        if (payload) { payload.url = bare(payload.url); payload.referrer = bare(payload.referrer); }
        return payload;
    };

    var sector = document.querySelector('main[data-sector]')?.dataset;
    var queue = [];
    var send = function (name, data) {
        try { if (window.umami && typeof window.umami.track === 'function') return window.umami.track(name, data) || true; } catch (e) {}
        return false;
    };
    // Returns a promise that settles once the event is on its way (or after a short wait),
    // so a caller about to leave the page can wait for it.
    window.wwTrack = function (name, data) {
        if (sector) data = Object.assign({}, data, { focus: sector.sector });
        var sent = send(name, data);
        if (sent) return Promise.resolve(sent).catch(function () {});
        queue.push([name, data]);
        if (queue.length === 1) {
            var tries = 0;
            var timer = setInterval(function () {
                if (window.umami || ++tries > 20) {
                    clearInterval(timer);
                    var held = queue; queue = [];
                    held.forEach(function (e) { send(e[0], e[1]); });
                }
            }, 250);
        }
        return new Promise(function (resolve) { setTimeout(resolve, 300); });
    };

    var lang = document.documentElement.lang === 'de' ? 'de' : 'en';
    var mark = function () {
        var from = location.pathname;
        document.querySelectorAll('a[href]').forEach(function (link) {
            var url;
            try { url = new URL(link.href, location.href); } catch (e) { return; }
            if (url.origin !== location.origin) return;
            var path = url.pathname, name = '';
            if (path === '/book/' || path === '/de/termin/') name = 'book-call-click';
            else if (path === '/brief/' || path === '/de/anfrage/') name = 'brief-click';
            else if (/^\/willi-wolff-cv-(en|de)\.pdf$/.test(path)) name = 'cv-download';
            if (!name || link.id === 'lang-toggle') return;
            if (sector && name !== 'cv-download') {
                if (name === 'brief-click' && !url.searchParams.has('type')) url.searchParams.set('type', sector.type);
                url.searchParams.set('focus', sector.sector);
                link.setAttribute('href', url.pathname + url.search + url.hash);
                link.setAttribute('data-umami-event-focus', sector.sector);
            }
            link.setAttribute('data-umami-event', name);
            link.setAttribute('data-umami-event-from', from);
            link.setAttribute('data-umami-event-lang', name === 'cv-download' ? (path.indexOf('-de.pdf') > 0 ? 'de' : 'en') : lang);
            link.setAttribute('data-umami-event-place', link.closest('header') ? 'header' : link.closest('.lead') ? 'hero' : 'page');
        });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mark); else mark();
})();
