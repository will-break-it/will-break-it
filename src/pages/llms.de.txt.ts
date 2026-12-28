import type { APIRoute } from 'astro';
import { list, type Kind } from '../lib/content';
import { abs, PAGES, RATE, EMAIL } from '../lib/site';

function section(title: string, kind: Kind) {
    const links = list(kind, 'de').map(entry => `- [${entry.title}](${abs(entry.path)}) – ${entry.description}`);
    return [`## ${title}`, '', ...links].join('\n');
}

export const GET: APIRoute = () => {
    const profile = [
        '# Willi Wolff – Freiberuflicher Softwareentwickler und Architekt in Berlin',
        'Ich arbeite auf Deutsch und Englisch mit Teams in Deutschland, Österreich, der Schweiz und im übrigen Europa. Remote aus Berlin oder zum Teil vor Ort.',
        'Ich automatisiere Abläufe mit KI und entwickle Webanwendungen, mobile Apps und mandantenfähige Plattformen. Für ein M&A-Team habe ich die Erfassung von Angeboten aus E-Mails automatisiert. Meine Sportplattform AlwaysSandy läuft im Web, auf iOS und Android.',
        `Mein Stundensatz liegt je nach Umfang bei ${RATE.from} bis ${RATE.to} EUR. Auf eine Anfrage antworte ich mit einer Einschätzung zum Umfang, den Kosten und dem möglichen Start.`,
        `[Kostenloses Erstgespräch](${abs(PAGES.book.de)}) · [Projekt anfragen](${abs(PAGES.brief.de)}) · ${EMAIL}`,
        section('Leistungen', 'services'),
        section('Fallstudien', 'work'),
        `[Über mich](${abs(PAGES.about.de)}) · [Lebenslauf](${abs('/cv.de.md')}) · [Konditionen](${abs('/hire.json')})`,
    ];
    return new Response(profile.join('\n\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
