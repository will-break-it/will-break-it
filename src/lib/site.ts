// Facts every page needs. The rate itself lives in public/hire.json so that
// the page, the structured data and the agent routes read one number.
import hire from '../../public/hire.json';

export type Lang = 'en' | 'de';
export const LANGS: Lang[] = ['en', 'de'];
export const ORIGIN = 'https://williwolff.com';
/** Self-hosted Umami (team "Willi Wolff"); the host is also named in public/_headers. */
export const STATS = { origin: 'https://stats.williwolff.com', websiteId: '20e3f978-8c25-4819-838e-7ec3ed807c1c' } as const;
export const EMAIL = 'contact@williwolff.com';
export const PERSON_ID = `${ORIGIN}/#willi`;
export const RATE = hire.rate as { from: number; to: number; currency: string };

export const home = (lang: Lang) => (lang === 'de' ? '/de/' : '/');
export const abs = (path: string) => ORIGIN + path;
export const other = (lang: Lang): Lang => (lang === 'de' ? 'en' : 'de');

// Pages that are not written as content files: the two overviews, the about,
// booking and brief pages, and the legal pages.
export const PAGES = {
    services: { en: '/services/', de: '/de/leistungen/' },
    work: { en: '/work/', de: '/de/projekte/' },
    about: { en: '/about/', de: '/de/ueber-mich/' },
    book: { en: '/book/', de: '/de/termin/' },
    brief: { en: '/brief/', de: '/de/anfrage/' },
    imprint: { en: '/imprint/', de: '/de/impressum/' },
    privacy: { en: '/privacy/', de: '/de/datenschutz/' },
} as const;

export const HOME = {
    en: {
        title: 'Willi Wolff – Freelance Software Architect for Systems That Hold',
        description: 'Freelance software architect in Berlin. I design, test and build distributed systems, AI workflows and multi-tenant platforms and lead the teams that ship them.',
        ogLocale: 'en_US',
    },
    de: {
        title: 'Willi Wolff – Freier Software-Architekt für Systeme, die halten',
        description: 'Freier Software-Architekt in Berlin. Ich entwerfe, teste und baue verteilte Systeme, KI-Abläufe und mandantenfähige Plattformen und leite die Teams dazu.',
        ogLocale: 'de_DE',
    },
} as const;

// Small dictionary for the parts written as components. The home page
// sections keep both languages side by side in src/partials.
export const T = {
    en: {
        nav: { work: 'Work', services: 'Services', about: 'About', cv: 'CV', menu: 'Menu', pages: 'Pages', footer: 'Footer' },
        sendBrief: 'Send a brief',
        bookCall: 'Book a call',
        bookShort: 'Book',
        switchLabel: 'DE: auf Deutsch umschalten',
        switchText: 'DE',
        theme: { toDark: 'Switch to the dark theme', toLight: 'Switch to the light theme' },
        forAgents: 'For agents',
        legal: { imprint: 'Imprint', privacy: 'Privacy' },
        allServices: 'All services',
        allWork: 'All case studies',
        serviceKicker: 'Service',
        workKicker: 'Case study',
        byline: 'freelance software engineer and architect in Berlin',
        facts: { client: 'Client', role: 'Role', period: 'Period', team: 'Team', stack: 'Stack', result: 'Result' },
        similar: 'Have something similar?',
        similarText: `Book a short call, or send a brief and get one email back with fit, a rough scope, an estimate and the earliest start. ${RATE.from} to ${RATE.to} EUR per hour, by scope.`,
        proof: 'Proof',
        related: 'Related work',
        moreServices: 'Other services',
        relatedService: 'Service',
        markdown: 'This page as Markdown',
        back: 'Home',
        updated: 'Last updated',
        notFound: { title: 'This page does not exist.', text: 'The address may be old or mistyped.', home: 'Home', cv: 'CV', md: 'The site as Markdown' },
    },
    de: {
        nav: { work: 'Projekte', services: 'Leistungen', about: 'Über mich', cv: 'Lebenslauf', menu: 'Menü', pages: 'Seiten', footer: 'Fußzeile' },
        sendBrief: 'Projekt anfragen',
        bookCall: 'Gespräch buchen',
        bookShort: 'Buchen',
        switchLabel: 'EN: switch to English',
        switchText: 'EN',
        theme: { toDark: 'Zum dunklen Design wechseln', toLight: 'Zum hellen Design wechseln' },
        forAgents: 'Für Agenten',
        legal: { imprint: 'Impressum', privacy: 'Datenschutz' },
        allServices: 'Alle Leistungen',
        allWork: 'Alle Fallstudien',
        serviceKicker: 'Leistung',
        workKicker: 'Fallstudie',
        byline: 'freiberuflicher Softwareentwickler und Architekt in Berlin',
        facts: { client: 'Kunde', role: 'Rolle', period: 'Zeitraum', team: 'Team', stack: 'Stack', result: 'Ergebnis' },
        similar: 'Ein ähnliches Vorhaben?',
        similarText: `Buchen Sie ein kurzes Gespräch oder schicken Sie eine Anfrage. Auf die Anfrage bekommen Sie eine E-Mail zurück: Passung, grober Umfang, Schätzung und frühester Start. ${RATE.from} bis ${RATE.to} EUR pro Stunde, je nach Umfang.`,
        proof: 'Belege',
        related: 'Passende Projekte',
        moreServices: 'Weitere Leistungen',
        relatedService: 'Leistung',
        markdown: 'Diese Seite als Markdown',
        back: 'Startseite',
        updated: 'Stand',
        notFound: { title: 'Diese Seite gibt es nicht.', text: 'Die Adresse ist vermutlich veraltet oder vertippt.', home: 'Startseite', cv: 'Lebenslauf', md: 'Die Seite als Markdown' },
    },
} as const;
