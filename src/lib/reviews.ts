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
// - `shownOn` puts a quote on case studies or service pages too, as "work/<key>" or
//   "services/<key>" (Will, 2026-12-21: Piotr's on the Lace case study, which it is about),
//   or as "book" beside the calendar.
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
    /** Pages besides the home page that show this quote, as "work/<key>", "services/<key>" or "book". */
    shownOn?: string[];
}
const reviews = data as Review[];

const TEXT = {
    en: {
        title: 'What others say',
        sub: 'Colleagues and clients, in their own words, from LinkedIn and Google.',
        more: 'Read more',
        stars: '5 of 5 stars, ',
        translated: { en: ', translated from English', de: ', translated from German' },
        original: { en: 'Original in English', de: 'Original in German' },
        all: { linkedin: 'All recommendations on LinkedIn', google: 'Read the reviews on Google' },
        onPage: 'From the team',
    },
    de: {
        title: 'Was andere sagen',
        sub: 'Kolleginnen, Kollegen und Kunden in ihren eigenen Worten, von LinkedIn und Google.',
        more: 'Weiterlesen',
        stars: '5 von 5 Sternen, ',
        translated: { en: ', aus dem Englischen übersetzt', de: ', aus dem Deutschen übersetzt' },
        original: { en: 'Original auf Englisch', de: 'Original auf Deutsch' },
        all: { linkedin: 'Alle Empfehlungen auf LinkedIn', google: 'Die Bewertungen bei Google lesen' },
        onPage: 'Aus dem Team',
    },
} as const;

// Where a quote was posted: the platform's own logo in its own colours (Will,
// 2026-12-21), small, and named for screen readers. LinkedIn's "in" shape is from
// Simple Icons 8 (CC0); Google's "G" is the four-colour mark of its sign-in button.
const MARK = {
    linkedin: '<svg class="review-mark" viewBox="0 0 24 24" role="img" aria-label="LinkedIn"><rect width="24" height="24" rx="3" fill="#0A66C2"/><path fill="#FFFFFF" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z"/></svg>',
    google: '<svg class="review-mark" viewBox="0 0 48 48" role="img" aria-label="Google"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
};
const TAG = { en: 'en-GB', de: 'de-DE' };

// A small chevron after a toggle's label; it turns when the toggle is open.
const CHEVRON = '<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const paragraphs = (texts: string[]) => texts.map(text => `<p>${escape(text)}</p>`).join('\n');

// The first paragraph, and the rest behind a line that opens it.
function folded(texts: string[], label: string) {
    const [first, ...rest] = texts;
    if (!rest.length) return paragraphs([first]);
    return `${paragraphs([first])}\n<details class="review-more">\n<summary>${label}${CHEVRON}</summary>\n${paragraphs(rest)}\n</details>`;
}

function figure(review: Review, lang: Lang) {
    const t = TEXT[lang];
    const own = review.lang === lang;
    const original = `<blockquote lang="${TAG[review.lang]}" cite="${review.cite}">\n${own ? folded(review.original, t.more) : paragraphs(review.original)}\n</blockquote>`;
    const quote = own
        ? original
        : `<blockquote class="review-translated">\n${folded(review.translation, t.more)}\n</blockquote>\n<details class="review-original">\n<summary>${t.original[review.lang]}${CHEVRON}</summary>\n${original}\n</details>`;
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

/** The quote beside the calendar on the booking page. */
export const bookReview = (lang: Lang): string =>
    reviews.filter(review => review.shownOn?.includes('book')).map(review => figure(review, lang)).join('\n');

/** The quotes about one case study or service, under it; empty when there are none. */
export function pageReviews(kind: 'work' | 'services', key: string, lang: Lang): string {
    const shown = reviews.filter(review => review.shownOn?.includes(`${kind}/${key}`));
    if (!shown.length) return '';
    return `<section class="article-reviews" aria-labelledby="article-reviews-title">
<h2 id="article-reviews-title" class="list-head">${TEXT[lang].onPage}</h2>
${shown.map(review => figure(review, lang)).join('\n')}
</section>`;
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
