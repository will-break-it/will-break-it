// Until December 2026 the home page was one long page, and links from other
// sites point into it: /#brief, /#cv, /#experience and so on. Those sections
// now live on pages of their own. A browser never sends the part after # to
// the server, so the move is made here, before the visitor sees the wrong place.
(function () {
    var german = document.documentElement.getAttribute('data-lang') === 'de';
    var pages = german
        ? { about: '/de/ueber-mich/', work: '/de/projekte/', brief: '/de/anfrage/' }
        : { about: '/about/', work: '/work/', brief: '/brief/' };
    var moved = {
        brief: pages.brief,
        cv: pages.about + '#cv',
        experience: pages.about + '#experience',
        technologies: pages.about + '#technologies',
        publications: pages.about + '#publications',
        projects: pages.work + '#projects',
        now: pages.work + '#now'
    };
    var target = moved[location.hash.slice(1)];
    // The brief form reads ?type= to preselect the kind of project; keep it.
    if (target) location.replace(target.charAt(target.length - 1) === '/' ? target + location.search : target);
})();
