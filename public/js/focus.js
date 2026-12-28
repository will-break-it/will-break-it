// A booking or enquiry can continue from one of the published examples.
// Only forward a known topic. Never copy a search string or a booking token.
(function () {
    const main = document.querySelector('main[data-topics]');
    const key = new URLSearchParams(location.search).get('focus');
    if (!key || !main) return;
    const topics = JSON.parse(main.dataset.topics);
    if (!Object.hasOwn(topics, key)) return;
    main.dataset.sector = key;
    main.dataset.type = topics[key].type;
    window.wwFocus = { ...topics[key], query: '&focus=' + key };
})();
