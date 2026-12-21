// "What others say" on the home page: recommendations from Will's LinkedIn profile
// and reviews from Google, as one list. The words are in src/data/reviews.json.
//
// - `original` is what the person posted, word for word and with their own spelling.
//   Never shorten, reword or correct it. Will chose which quotes appear: the two
//   Google reviews on 2026-12-16, the two LinkedIn recommendations on 2026-12-21.
// - `translation` is the same quote in the site's other language (Will, 2026-12-21:
//   show the quotes in the language of the page). A translated quote says that it is
//   one, and the original stays in the page, one click away.
// - The order is the order on the page: closest to today's work first. Brett Witt's
//   is from 2015 and about UX/UI work, so it comes last, with its year.
// - A long quote shows its first paragraph; the rest is in the page, folded, and
//   opens without a script.
import type { Lang } from './site';
import data from '../data/reviews.json';

interface Review {
    name: string;
    role: Record<Lang, string> | null;
    source: 'linkedin' | 'google';
    cite: string;
    date: Record<Lang, string>;
    /** The language the quote was written in. */
    lang: Lang;
    original: string[];
    translation: string[];
}
const reviews = data as Review[];

const TEXT = {
    en: {
        title: 'What others say',
        sub: 'Colleagues and clients, in their own words, from LinkedIn and Google.',
        more: { linkedin: 'Read the full recommendation', google: 'Read the full review' },
        stars: '5 of 5 stars, ',
        translated: { en: ', translated from English', de: ', translated from German' },
        original: { en: 'Original in English', de: 'Original in German' },
        all: { linkedin: 'All recommendations on LinkedIn', google: 'Read the reviews on Google' },
    },
    de: {
        title: 'Was andere sagen',
        sub: 'Kolleginnen, Kollegen und Kunden in ihren eigenen Worten, von LinkedIn und Google.',
        more: { linkedin: 'Ganze Empfehlung lesen', google: 'Ganze Bewertung lesen' },
        stars: '5 von 5 Sternen, ',
        translated: { en: ', aus dem Englischen übersetzt', de: ', aus dem Deutschen übersetzt' },
        original: { en: 'Original auf Englisch', de: 'Original auf Deutsch' },
        all: { linkedin: 'Alle Empfehlungen auf LinkedIn', google: 'Die Bewertungen bei Google lesen' },
    },
} as const;

// Where a quote was posted: a small mark, named for screen readers.
const MARK = {
    linkedin: '<svg class="review-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="LinkedIn"><path d="M3 7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M8 11v5"/><path d="M8 8v.01"/><path d="M12 16v-5"/><path d="M16 16v-3a2 2 0 1 0-4 0"/></svg>',
    google: '<svg class="review-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Google"><path d="M12 12h8.5A8.5 8.5 0 1 1 18 6"/></svg>',
};
const TAG = { en: 'en-GB', de: 'de-DE' };

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const paragraphs = (texts: string[]) => texts.map(text => `<p>${escape(text)}</p>`).join('\n');

// The first paragraph, and the rest behind a line that opens it.
function folded(texts: string[], label: string) {
    const [first, ...rest] = texts;
    if (!rest.length) return paragraphs([first]);
    return `${paragraphs([first])}\n<details class="review-more">\n<summary>${label}</summary>\n${paragraphs(rest)}\n</details>`;
}

function figure(review: Review, lang: Lang) {
    const t = TEXT[lang];
    const own = review.lang === lang;
    const original = `<blockquote lang="${TAG[review.lang]}" cite="${review.cite}">\n${own ? folded(review.original, t.more[review.source]) : paragraphs(review.original)}\n</blockquote>`;
    const quote = own
        ? original
        : `<blockquote class="review-translated">\n${folded(review.translation, t.more[review.source])}\n</blockquote>\n<details class="review-original">\n<summary>${t.original[review.lang]}</summary>\n${original}\n</details>`;
    const source = `${review.source === 'google' ? t.stars : ''}${review.date[lang]}${own ? '' : t.translated[review.lang]}`;
    return `<figure class="review">
${quote}
<figcaption>
<strong>${escape(review.name)}</strong>
${review.role ? `<span>${escape(review.role[lang])}</span>` : ''}
<span class="review-source">${MARK[review.source]}<span>${source}</span></span>
</figcaption>
</figure>`;
}

export function reviewsSection(lang: Lang): string {
    const t = TEXT[lang];
    const links = (['linkedin', 'google'] as const).map(source => {
        const cite = reviews.find(review => review.source === source)!.cite;
        return `<a href="${cite}" target="_blank" rel="noopener">${t.all[source]}</a>`;
    }).join('\n');
    return `<section id="reviews" aria-labelledby="reviews-title">
<div class="section-head">
<h2 id="reviews-title">${t.title}</h2>
<p>${t.sub}</p>
</div>
<div class="reviews">
${reviews.map(review => figure(review, lang)).join('\n')}
</div>
<p class="worked-with reviews-links">
${links}
</p>
</section>`;
}
