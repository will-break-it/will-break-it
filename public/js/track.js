// Statistics events for Umami (self-hosted at stats.williwolff.com). The Umami
// script counts page views itself; this file adds the steps that matter: a click
// on "Book a call", a CV download, and (from book.js and brief.js) each step of a
// booking or a brief. Events carry no name, email or text the visitor typed: only
// the kind of call, the language and where a click came from.
(function () {
    var queue = [];
    function send(name, data) {
        try {
            if (window.umami && typeof window.umami.track === 'function') { window.umami.track(name, data); return true; }
        } catch (e) {}
        return false;
    }
    // The Umami script may arrive after a click; hold events for a few seconds.
    window.wwTrack = function (name, data) {
        if (send(name, data)) return;
        queue.push([name, data]);
        if (queue.length === 1) {
            var tries = 0;
            var timer = setInterval(function () {
                tries++;
                if (window.umami || tries > 20) {
                    clearInterval(timer);
                    var held = queue; queue = [];
                    held.forEach(function (e) { send(e[0], e[1]); });
                }
            }, 250);
        }
    };
    var lang = document.documentElement.lang === 'de' ? 'de' : 'en';
    document.addEventListener('click', function (event) {
        var link = event.target.closest && event.target.closest('a[href]');
        if (!link) return;
        var href = link.getAttribute('href');
        var from = location.pathname;
        if (href === '/book/' || href === '/de/termin/') window.wwTrack('book-call-click', { from: from, place: link.closest('header') ? 'header' : link.closest('.lead') ? 'hero' : 'page', lang: lang });
        else if (/\/willi-wolff-cv-(en|de)\.pdf$/.test(href)) window.wwTrack('cv-download', { from: from, lang: href.indexOf('-de.pdf') > 0 ? 'de' : 'en' });
        else if (href === '/brief/' || href === '/de/anfrage/') window.wwTrack('brief-click', { from: from, lang: lang });
    });
})();
