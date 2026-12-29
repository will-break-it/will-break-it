import type { APIRoute } from 'astro';
import { list, type Kind } from '../lib/content';
import { abs, PAGES, RATE, EMAIL } from '../lib/site';

function section(title: string, kind: Kind) {
    const links = list(kind, 'de').map(entry => `- [${entry.title}](${abs(entry.path)}) – ${entry.description}`);
    return [`## ${title}`, '', ...links].join('\n');
}

export const GET: APIRoute = () => {
    const profile = [
        '# Willi Wolff – Freier Software-Architekt in Berlin',
        'Ich entwerfe, teste und baue Systeme, die halten müssen: verteilte Systeme, KI-Abläufe und mandantenfähige Plattformen, und ich leite die Teams, die sie ausliefern. Über zehn Jahre, von Mainframe-Migrationen bei Deloitte bis zu Cardanos Durchsatz-Upgrade.',
        'Ich arbeite auf Deutsch und Englisch mit Teams in Deutschland, Österreich, der Schweiz und im übrigen Europa. Remote aus Berlin oder zum Teil vor Ort.',
        'Ich übernehme die technische Leitung oder entwickle in Ihrem Team mit. Bei Deloitte und IOG habe ich Teams geleitet, für Amazon Workshops durchgeführt und für die Forschung KI-Werkzeuge gebaut. Ich entwickle eigene Webanwendungen und mobile Apps und übernehme als Subunternehmer für Agenturen Schnittstellen, Migration und Abnahmetests.',
        'Bei KI-Projekten kommen aus meiner Sicht zwei Fragen oft zu kurz: Tut der Code, was er soll? Und was passiert, wenn ihn jemand angreift? Deshalb klären wir zwei Dinge, bevor Code entsteht: woran wir erkennen, dass er funktioniert, und was er niemals tun darf.',
        `Mein Stundensatz liegt je nach Umfang bei ${RATE.from} bis ${RATE.to} EUR. Auf eine Anfrage antworte ich mit einer Einschätzung zum Umfang, den Kosten und dem möglichen Start.`,
        `[Kostenloses Erstgespräch](${abs(PAGES.book.de)}) · [Projekt anfragen](${abs(PAGES.brief.de)}) · ${EMAIL}`,
        section('Leistungen', 'services'),
        section('Fallstudien', 'work'),
        `[Über mich](${abs(PAGES.about.de)}) · [Lebenslauf](${abs('/cv.de.md')}) · [Konditionen](${abs('/hire.json')})`,
    ];
    return new Response(profile.join('\n\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
