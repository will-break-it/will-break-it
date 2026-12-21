// The image a shared link shows on LinkedIn, Slack, WhatsApp and others.
// Every page has its own: the home pages show the offer, a service page or
// case study shows its title and one line of proof. This module only decides
// what each card says; scripts/build-previews.mjs draws them.

import { type Lang, T } from './site';
import { type Entry, entries } from './content';

export interface Card {
    /** Path of the image on the site. */
    image: string;
    lang: Lang;
    kind: 'home' | 'services' | 'work' | 'page';
    /** Small line above the title; none on the home cards. */
    kicker: string;
    /** *asterisks* mark the part set in the brand colour. */
    title: string;
    line: string;
    alt: string;
}

const HOME_CARDS: Record<Lang, Card> = {
    en: {
        image: '/social-preview.png',
        lang: 'en',
        kind: 'home',
        kicker: '',
        title: 'Bring the problem. I’ll bring the *solution*.',
        line: 'Freelance software engineer and architect, Berlin',
        alt: 'Willi Wolff, freelance software engineer and architect in Berlin: Bring the problem. I’ll bring the solution.',
    },
    de: {
        image: '/social-preview.de.png',
        lang: 'de',
        kind: 'home',
        kicker: '',
        title: 'Sie bringen das Problem. Ich bringe die *Lösung*.',
        line: 'Freiberuflicher Softwareentwickler und Architekt, Berlin',
        alt: 'Willi Wolff, freiberuflicher Softwareentwickler und Architekt in Berlin: Sie bringen das Problem. Ich bringe die Lösung.',
    },
};

export const homeCard = (lang: Lang): Card => HOME_CARDS[lang];

// About, Book and Brief: the kicker or the title is the page's own heading.
type PageKey = 'about' | 'book' | 'brief';
const PAGE_TEXT: Record<PageKey, Record<Lang, { kicker: string; title: string; line: string }>> = {
    about: {
        en: { kicker: 'About me', title: 'Engineer, team lead, architect, researcher, *founder*.', line: 'The way from Deloitte to IOG, the technologies along it, and the CV' },
        de: { kicker: 'Über mich', title: 'Engineer, Teamleiter, Architekt, Forscher, *Gründer*.', line: 'Der Weg von Deloitte zu IOG, die Technologien dabei und der Lebenslauf' },
    },
    book: {
        en: { kicker: 'Book a call', title: 'Intro call, 15 minutes, *free*.', line: 'Or a paid working session of 60 minutes. In German or English.' },
        de: { kicker: 'Gespräch buchen', title: 'Kennenlernen, 15 Minuten, *kostenlos*.', line: 'Oder eine Arbeitssitzung von 60 Minuten. Auf Deutsch oder Englisch.' },
    },
    brief: {
        en: { kicker: 'Send a brief', title: 'Tell me the project. Get a *quote* back.', line: 'One email back with fit, a rough scope, an estimate and the earliest start' },
        de: { kicker: 'Projekt anfragen', title: 'Schildern Sie das Projekt. Sie bekommen ein *Angebot* zurück.', line: 'Eine E-Mail zurück: Passung, grober Umfang, Schätzung und frühester Start' },
    },
};
export function pageCard(key: PageKey, lang: Lang): Card {
    const text = PAGE_TEXT[key][lang];
    return {
        image: `/og/page-${key}.${lang}.png`,
        lang,
        kind: 'page',
        ...text,
        alt: `Willi Wolff. ${text.kicker}: ${text.title.replace(/\*/g, '')} ${text.line}`,
    };
}
const PAGE_KEYS: PageKey[] = ['about', 'book', 'brief'];

export function entryCard(entry: Entry): Card {
    const isWork = entry.kind === 'work';
    const kicker = isWork ? T[entry.lang].workKicker : T[entry.lang].serviceKicker;
    // A case study leads with its result, a service with its technologies.
    const line = (isWork ? entry.facts.result : entry.facts.stack) ?? '';
    return {
        image: `/og/${isWork ? 'work' : 'service'}-${entry.key}.${entry.lang}.png`,
        lang: entry.lang,
        kind: entry.kind,
        kicker,
        title: entry.title,
        line,
        alt: `${kicker}: ${entry.title}. ${line}`,
    };
}

export const cards = (): Card[] => [homeCard('en'), homeCard('de'), ...PAGE_KEYS.flatMap(key => [pageCard(key, 'en'), pageCard(key, 'de')]), ...entries.map(entryCard)];
