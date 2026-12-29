// Runs the Pages Functions in Node against the built site in dist/, with a
// stand-in for Brevo. No network, no email. `npm test` builds first; on its
// own, run `npm run build` and then `node --test tests/agent-routes.test.mjs`.

import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { onRequest as middleware } from '../functions/_middleware.js';
import { onRequest as enquiry } from '../functions/api/enquiry.js';
import { onRequest as mcp } from '../functions/mcp.js';
import { PROJECT_TYPES, forgetBriefCounts, overLimit, SITE_ADDRESS } from '../lib/enquiry.js';
import { cardHash } from '../scripts/preview-card.mjs';
import { changedUrls, findKey, hashSitemap } from '../scripts/indexnow.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
if (!existsSync(join(dist, 'index.html'))) throw new Error('dist/ is missing. Run `npm run build` first, or use `npm test`.');

// A path as Pages resolves it: a folder answers with its index.html.
const resolve = path => {
    const target = join(dist, decodeURIComponent(path));
    return existsSync(target) && statSync(target).isDirectory() ? join(target, 'index.html') : target;
};
const file = name => readFileSync(resolve(name), 'utf8');

// Serves the built files the way Pages serves the deployed site.
const ASSETS = {
    async fetch(request) {
        try {
            return new Response(file(new URL(request.url).pathname));
        } catch {
            return new Response('not found', { status: 404 });
        }
    },
};

// Every built HTML page, as the path a visitor would request.
const pages = (function walk(dir, base = '/') {
    return readdirSync(dir, { withFileTypes: true }).flatMap(item => {
        if (item.isDirectory()) return walk(join(dir, item.name), base + item.name + '/');
        return item.name === 'index.html' ? [base] : [];
    });
})(dist);
const SUBPAGE = /^\/(services|work|de\/leistungen|de\/projekte)\/[a-z0-9-]+\/$/;
const subpages = pages.filter(path => SUBPAGE.test(path));
// One Markdown file per page and language.
const sources = ['services', 'work'].flatMap(kind => readdirSync(join(root, 'src/content', kind)).filter(name => name.endsWith('.md')));

const realFetch = globalThis.fetch;
let sent;
// What Cloudflare's send endpoint answers in a test; a test may replace it.
let cloudflareAnswer;
beforeEach(() => {
    sent = [];
    cloudflareAnswer = to => ({ success: true, errors: [], messages: [], result: { delivered: [to], permanent_bounces: [], queued: [] } });
    forgetBriefCounts();
    globalThis.fetch = async (url, init) => {
        const body = JSON.parse(init.body);
        sent.push({ url: String(url), body, headers: init.headers });
        if (String(url).startsWith('https://api.cloudflare.com/')) return new Response(JSON.stringify(cloudflareAnswer(body.to)), { status: 200 });
        return new Response(JSON.stringify({ messageId: '<test@brevo>' }), { status: 201 });
    };
});
afterEach(() => { globalThis.fetch = realFetch; });

const env = { ASSETS, BREVO_API_KEY: 'test-key' };
const brief = { email: 'ada@example.com', summary: 'Extract figures from supplier PDFs into our ERP, with review.' };
const post = (url, body, headers = {}) => new Request(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });

// --- home page: HTML for people, Markdown for agents --------------------------

const visit = (url, headers = {}) =>
    middleware({ request: new Request(url, { headers }), env, next: () => ASSETS.fetch(new Request(url)) });
const home = (headers = {}, url = 'https://williwolff.com/') => visit(url, headers);

test('a browser gets the HTML page', async () => {
    const response = await home({ accept: 'text/html,application/xhtml+xml', 'user-agent': 'Mozilla/5.0 Safari/605.1.15' });
    assert.match(await response.text(), /<!DOCTYPE html>/i);
    assert.match(response.headers.get('vary'), /Accept/);
});

test('asking for Markdown gets the agent version', async () => {
    const response = await home({ accept: 'text/markdown, text/html;q=0.8' });
    assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8');
    const text = await response.text();
    assert.match(text, /^# Willi Wolff/);
    assert.ok(text.indexOf('## How to work with him') < text.indexOf('## About'), 'terms come before the biography');
});

test('an assistant fetching for a user gets Markdown, a search crawler gets HTML', async () => {
    const assistant = await home({ 'user-agent': 'Mozilla/5.0 AppleWebKit/537.36; compatible; ChatGPT-User/1.0; +https://openai.com/bot' });
    assert.equal(assistant.headers.get('content-type'), 'text/markdown; charset=utf-8');
    for (const crawler of ['Googlebot/2.1 (+http://www.google.com/bot.html)', 'GPTBot/1.2', 'ClaudeBot/1.0', 'OAI-SearchBot/1.0']) {
        const response = await home({ 'user-agent': crawler });
        assert.match(await response.text(), /<!DOCTYPE html>/i, crawler);
    }
});

test('?format=md and ?format=html override the guess', async () => {
    const md = await home({}, 'https://williwolff.com/?format=md');
    assert.equal(md.headers.get('content-type'), 'text/markdown; charset=utf-8');
    const html = await home({ accept: 'text/markdown' }, 'https://williwolff.com/?format=html');
    assert.match(await html.text(), /<!DOCTYPE html>/i);
});

test('other paths and the old host behave as before', async () => {
    const other = await middleware({ request: new Request('https://williwolff.com/cv.md', { headers: { accept: 'text/markdown' } }), env, next: () => new Response('passed through') });
    assert.equal(await other.text(), 'passed through');
    const old = await middleware({ request: new Request('https://wwolff.pages.dev/cv.md?x=1'), env, next: () => new Response('no') });
    assert.equal(old.status, 301);
    assert.equal(old.headers.get('location'), 'https://williwolff.com/cv.md?x=1');
    // A POST to the old host keeps its method and body through the redirect.
    const oldPost = await middleware({ request: post('https://wwolff.pages.dev/api/enquiry', brief), env, next: () => new Response('no') });
    assert.equal(oldPost.status, 308);
    assert.equal(oldPost.headers.get('location'), 'https://williwolff.com/api/enquiry');
});

test('the old ?lang= links land on the page for that language', async () => {
    const german = await home({}, 'https://williwolff.com/?lang=de');
    assert.equal(german.status, 301);
    assert.equal(german.headers.get('location'), 'https://williwolff.com/de/');
    const english = await home({}, 'https://williwolff.com/?lang=en&utm_source=x');
    assert.equal(english.headers.get('location'), 'https://williwolff.com/?utm_source=x');
});

test('the enterprise page is the mainframe page now, and its old addresses still lead to it', async () => {
    for (const [from, to] of [
        ['/services/enterprise-mission-critical-software/', '/services/mainframe-legacy-modernisation/'],
        ['/services/enterprise-mission-critical-software', '/services/mainframe-legacy-modernisation/'],
        ['/services/enterprise-mission-critical-software.md', '/services/mainframe-legacy-modernisation.md'],
        ['/de/leistungen/enterprise-software-geschaeftskritisch/', '/de/leistungen/mainframe-legacy-modernisierung/'],
        ['/de/leistungen/enterprise-software-geschaeftskritisch', '/de/leistungen/mainframe-legacy-modernisierung/'],
        ['/de/leistungen/enterprise-software-geschaeftskritisch.md', '/de/leistungen/mainframe-legacy-modernisierung.md'],
    ]) {
        const answer = await visit('https://williwolff.com' + from + '?utm_source=x');
        assert.equal(answer.status, 301, from);
        assert.equal(answer.headers.get('location'), 'https://williwolff.com' + to + '?utm_source=x');
        assert.ok(existsSync(resolve(to)), to + ' is built');
        assert.ok(!existsSync(resolve(from)), from + ' is no longer built');
    }
    assert.doesNotMatch(file('/sitemap.xml'), /enterprise-/, 'the sitemap lists the new address only');
});

test('the deal sourcing case study names the industry, and its old address still leads to it', async () => {
    for (const [from, to] of [
        ['/work/operando-deal-sourcing/', '/work/ai-deal-sourcing/'],
        ['/de/projekte/operando-deal-sourcing', '/de/projekte/ki-deal-sourcing/'],
        ['/work/operando-deal-sourcing.md', '/work/ai-deal-sourcing.md'],
    ]) {
        const answer = await visit('https://williwolff.com' + from + '?ref=x');
        assert.equal(answer.status, 301, from);
        assert.equal(answer.headers.get('location'), 'https://williwolff.com' + to + '?ref=x');
        assert.ok(existsSync(resolve(to)), to + ' is built');
    }
    // The client is named by its industry on every page, in every Markdown twin and in llms.txt.
    const built = (function walk(dir) {
        return readdirSync(dir, { withFileTypes: true }).flatMap(item => item.isDirectory() ? walk(join(dir, item.name)) : /\.(html|md|txt|json|xml)$/.test(item.name) ? [join(dir, item.name)] : []);
    })(dist);
    for (const path of built) assert.doesNotMatch(readFileSync(path, 'utf8'), /operando/i, path);
});

test('the contribution year behind the first screen is built in, hidden from screen readers and calm', () => {
    for (const path of ['/', '/de/']) {
        const grid = file(path).match(/<div class="lead-heat" aria-hidden="true">(.*?)<\/div>/s);
        assert.ok(grid, path + ' has the grid');
        const cells = grid[1].match(/<i /g).length;
        // A full year of weeks plus the current one, Sunday on top.
        assert.ok(cells > 52 * 7 && cells <= 53 * 7, path + ' cells ' + cells);
        const glowing = (grid[1].match(/is-glow/g) || []).length;
        assert.ok(glowing >= 1 && glowing <= 16, path + ' glowing ' + glowing);
    }
    const css = readFileSync(join(root, 'src', 'styles', 'site.css'), 'utf8');
    assert.match(css, /prefers-reduced-motion: reduce\) \{\s*\.lead-heat i, \.lead-heat \.is-glow::after \{ animation: none; \}/);
});

test('the German home page is its own page, in one language', async () => {
    const response = await visit('https://williwolff.com/de/', { accept: 'text/html' });
    const german = await response.text();
    assert.match(german, /<html lang="de"/);
    assert.match(german, /Probleme, die ich schon gelöst habe/);
    // Besides <html> itself, the only thing marked with a language on either
    // page is the switch to the other one. Anything else is a leftover translation.
    assert.deepEqual(german.match(/ lang="[a-z]+"/g), [' lang="de"', ' lang="en"']);
    assert.deepEqual(file('/').match(/ lang="[a-z]+"/g), [' lang="en"', ' lang="de"']);
    assert.doesNotMatch(german, /Problems I have already solved/);
    const english = file('/');
    assert.match(english, /<html lang="en"/);
    assert.match(english, /Problems I have already solved/);
    assert.doesNotMatch(english, /Probleme, die ich schon gelöst habe/);
});

test('a service page or case study answers an agent with its Markdown twin', async () => {
    assert.equal(subpages.length, sources.length, 'one page for every file in src/content');
    for (const path of subpages) {
        const url = 'https://williwolff.com' + path;
        const markdown = await visit(url, { accept: 'text/markdown' });
        assert.equal(markdown.headers.get('content-type'), 'text/markdown; charset=utf-8', path);
        assert.equal(markdown.headers.get('link'), `<${url}>; rel="canonical"`);
        const text = await markdown.text();
        assert.match(text, /^# \S/, path);
        assert.doesNotMatch(text, /<[a-z]+[ >]/, path + ' twin contains HTML');
        const html = await (await visit(url, { accept: 'text/html' })).text();
        assert.match(html, /<!DOCTYPE html>/i, path);
        // The twin is linked from the page, so an agent reading HTML can find it.
        assert.ok(html.includes(`href="${path.slice(0, -1)}.md"`), path + ' links its twin');
    }
});

test('the German homepage and its Markdown version share language, canonical and commercial links', async () => {
    const response = await visit('https://williwolff.com/de/', { accept: 'text/markdown' });
    assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8');
    assert.equal(response.headers.get('content-language'), 'de');
    assert.equal(response.headers.get('link'), '<https://williwolff.com/de/>; rel="canonical"');
    const text = await response.text();
    assert.equal(text, file('/llms.de.txt'));
    assert.match(text, /Projekt anfragen/);
    for (const path of subpages.filter(p => p.startsWith('/de/'))) assert.ok(text.includes(path), path);
    const html = await visit('https://williwolff.com/de/', { accept: 'text/html' });
    assert.equal(html.headers.get('x-robots-tag'), null);
    assert.ok((await html.text()).includes('/llms.de.txt'));
});

// --- pages, languages and links -------------------------------------------------

const attr = (html, pattern) => (html.match(pattern) || [])[1];
const alternate = (html, lang) => attr(html, new RegExp(`<link rel="alternate" hreflang="${lang}" href="https://williwolff\\.com([^"]+)"`));

test('every page names itself, and its twin in the other language names it back', () => {
    for (const path of pages.filter(p => p !== '/404.html' && !p.startsWith('/404'))) {
        const html = file(path);
        const lang = path.startsWith('/de/') ? 'de' : 'en';
        const other = lang === 'de' ? 'en' : 'de';
        assert.equal(attr(html, /<link rel="canonical" href="https:\/\/williwolff\.com([^"]+)"/), path, path + ' canonical');
        assert.equal(alternate(html, lang), path, path + ' hreflang for itself');
        const twin = alternate(html, other);
        assert.ok(pages.includes(twin), `${path} points at ${twin}, which is not built`);
        assert.equal(alternate(file(twin), lang), path, `${twin} does not point back at ${path}`);
        assert.equal(alternate(html, 'x-default'), lang === 'en' ? path : twin, path + ' x-default');
        assert.match(html, /<title>[^<]{10,70}<\/title>/, path + ' title length');
        assert.match(html, /<meta name="description" content="[^"]{50,200}"/, path + ' description length');
        assert.equal((html.match(/<h1[ >]/g) || []).length, 1, path + ' has one h1');
    }
});

test('the language switch is on every page and nothing hides it', () => {
    for (const path of pages) {
        const html = file(path);
        const other = path.startsWith('/de/') ? 'en' : 'de';
        const twin = alternate(html, other);
        assert.ok(html.includes(`id="lang-toggle" href="${twin}"`), path + ' has no switch to ' + twin);
    }
    // The old single page hid the other language with CSS. A rule like that
    // would hide the switch, which is labelled in the other language.
    for (const name of readdirSync(join(dist, '_astro')).filter(n => n.endsWith('.css'))) {
        assert.doesNotMatch(readFileSync(join(dist, '_astro', name), 'utf8'), /\[data-lang|\[lang[=\]]/, name + ' selects by language');
    }
});

test('the sticky header keeps its blur in every browser', () => {
    // The header is translucent. Without the blur, the text scrolling under it shows
    // through and collides with the navigation. The minifier once kept only one of the
    // two declarations: Safari before 18 needs the prefixed one, the others the standard.
    const css = readdirSync(join(dist, '_astro')).filter(n => n.endsWith('.css')).map(n => readFileSync(join(dist, '_astro', n), 'utf8')).join('');
    const header = css.match(/\.site-header\{[^}]*position:sticky[^}]*\}/);
    assert.ok(header, 'no rule for the sticky header');
    assert.match(header[0], /[;{]backdrop-filter:[^;}]*blur\(/);
    assert.match(header[0], /-webkit-backdrop-filter:[^;}]*blur\(/);
});

test('the home page script writes one language, and the German page describes itself', () => {
    // Nothing hides the other language, so text inserted by a script must not carry both.
    for (const name of readdirSync(join(dist, 'js'))) {
        assert.doesNotMatch(readFileSync(join(dist, 'js', name), 'utf8'), /lang=\\?["'](en|de)/, name + ' writes language-tagged markup');
    }
    const graph = JSON.parse(file('/de/').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
    const page = graph.find(node => node['@type'] === 'ProfilePage');
    assert.equal(page.inLanguage, 'de');
    for (const part of page.hasPart) {
        assert.ok(part.url.startsWith('https://williwolff.com/de/#'), part.url);
        const id = part.url.split('#')[1];
        assert.ok(file('/de/').includes(`id="${id}"`), 'no section #' + id + ' on the German page');
    }
    assert.ok(page.hasPart.some(part => part.name === 'Gelöste Probleme'));
    assert.ok(page.hasPart.some(part => part.name === 'Was andere sagen'));
    // Group counts in the markup match the cards under them before any script runs.
    // The project list is on the Work page.
    for (const path of ['/work/', '/de/projekte/']) {
        const groups = file(path).split('class="group-count">').slice(1);
        assert.equal(groups.length, 4, path + ' project groups');
        for (const group of groups) {
            const count = Number(group.match(/^(\d+)/)[1]);
            assert.equal((group.match(/class="project-card[ "]/g) || []).length, count, path + ' group count');
        }
    }
});

test('every internal link on every page leads to a built file', () => {
    for (const path of pages) {
        const html = file(path);
        assert.doesNotMatch(html, /@(work|service)\//, path + ' has an unresolved page reference');
        for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"#?]*)[^"]*"/g)) {
            if (href.startsWith('//') || href.startsWith('/api/')) continue;
            assert.ok(existsSync(resolve(href)), `${path} links to ${href}, which is not in dist`);
        }
    }
});

test('the sitemap and llms.txt list every page', () => {
    const sitemap = file('/sitemap.xml');
    const listed = [...sitemap.matchAll(/<loc>https:\/\/williwolff\.com([^<]+)<\/loc>/g)].map(m => m[1]);
    for (const path of pages.filter(p => !p.startsWith('/404'))) assert.ok(listed.includes(path), path + ' is missing from the sitemap');
    for (const path of listed) assert.ok(existsSync(resolve(path)), `the sitemap lists ${path}, which is not built`);
    const llms = file('/llms.txt');
    for (const path of subpages) assert.ok(llms.includes('https://williwolff.com' + path), path + ' is missing from llms.txt');
    assert.doesNotMatch(llms, /<!--/);
    assert.match(file('/404.html'), /<meta name="robots" content="noindex/);
});

// --- POST /api/enquiry ----------------------------------------------------------

test('a valid brief is emailed to Will and never to the sender', async () => {
    const response = await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, name: 'Ada', company: 'Example GmbH', submitted_by: 'agent', agent: 'Scout' }), env });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.match(body.reference, /^WW-[0-9A-F]{8}$/);
    assert.equal(sent.length, 1);
    assert.deepEqual(sent[0].body.to, [{ email: 'contact@williwolff.com' }]);
    assert.equal(sent[0].body.sender.email, 'contact@williwolff.com', 'the sender stays the plain, verified address');
    assert.match(sent[0].body.subject, /^\[williwolff\.com\] /);
    assert.equal(sent[0].body.replyTo.email, 'ada@example.com');
    assert.match(sent[0].body.subject, /via agent/);
    assert.match(sent[0].body.textContent, /Sent by an agent \(Scout\)/);
});

// Will chose the design of this email from four variants in November 2026.
test('the brief email is designed, says what the form says, and keeps its plain text', async () => {
    await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, name: 'Ada Example', company: 'Example GmbH', project_type: 'ai_automation', timeline: 'start within a month', budget_eur: '10000-40000', summary: 'First line.\nSecond line, with <b>markup</b>.' }, { origin: 'https://williwolff.com' }), env });
    const { htmlContent: html, textContent: text, subject } = sent[0].body;
    assert.match(html, /^<!doctype html>/);
    assert.match(html, /A new brief came in\./);
    assert.match(html, />Ada Example<\/b>, Example GmbH/);
    const ref = subject.match(/WW-[0-9A-F]{8}/)[0];
    assert.ok(html.includes(ref), 'the reference is in the email');
    // The words of the form, not the values of the API.
    assert.match(html, />AI agent or automation</);
    assert.match(html, />Start within a month</);
    assert.match(html, />10,000 to 40,000 EUR</);
    assert.equal(html.match(/class="fact line"/g).length, 3, 'budget, timeline and kind of project');
    assert.doesNotMatch(html, /ai_automation|Engagement/, 'no raw value, and no line for an engagement nobody chose');
    // The brief is text: its line breaks are kept and its markup is not.
    assert.match(html, /First line\.<br>Second line, with &lt;b&gt;markup&lt;\/b&gt;\./);
    // One link, a reply to the visitor that starts fresh, and no picture to load.
    const links = [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(links, ['mailto:ada@example.com?subject=Your%20brief%20' + ref]);
    assert.match(html, />Reply to Ada</);
    assert.doesNotMatch(html, /<img|<script|url\(/);
    assert.match(html, /Sent by a person, through the form, in English\./);
    // The plain text is still there for a mail program that shows no HTML.
    assert.match(text, /^New brief from williwolff\.com · WW-/);
    assert.match(text, /What they need:\nFirst line\.\nSecond line/);

    // An agent's brief says so, and a German visitor gets a German subject on the reply.
    await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, submitted_by: 'agent', agent: 'Scout <x>', locale: 'de', engagement: 'fixed_price', budget_eur: 'hourly, open ended' }), env });
    const second = sent[1].body.htmlContent;
    assert.match(second, /Via an agent \(Scout &lt;x&gt;\)/);
    assert.match(second, /Sent by an agent \(Scout &lt;x&gt;\) on behalf of this person, through the API, in German\./);
    assert.match(second, /subject=Ihre%20Anfrage%20WW-/);
    assert.match(second, /Engagement: <b[^>]*>Fixed price</);
    assert.match(second, />Hourly, open ended</);
    assert.match(second, />Reply</, 'without a name the button only says Reply');

    // The form's empty budget is its "Not sure yet"; an agent that names none gets no words put in its mouth.
    await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, budget_eur: '' }, { origin: 'https://williwolff.com' }), env });
    assert.match(sent[2].body.htmlContent, />Not sure yet</);
    await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, budget_eur: '' }), env });
    assert.doesNotMatch(sent[3].body.htmlContent, /Not sure yet|>Budget</);
});

test('the brief email rewrites only a bare amount, and keeps what was typed', async () => {
    const { budgetLabel, briefHtml } = await import('../lib/brief-mail.js');
    // The form's own values read as the form words them.
    assert.equal(budgetLabel('under 10000'), 'Under 10,000 EUR');
    assert.equal(budgetLabel('10000-40000'), '10,000 to 40,000 EUR');
    assert.equal(budgetLabel('over 40000'), 'Over 40,000 EUR');
    assert.equal(budgetLabel('hourly, open ended'), 'Hourly, open ended');
    assert.equal(budgetLabel('2500000'), '2,500,000 EUR');
    // An agent may write anything: another currency, a year, a date. None of it is touched.
    for (const typed of ['5000 USD', '$20000', '£8000', '2 developers for 3 months', 'Approved for 2027', 'TBD by 2026-12-01', 'Q1-2027', '0.12345', '15000 EUR'])
        assert.equal(budgetLabel(typed), typed);

    const mail = over => briefHtml({ name: '', company: '', email: 'ada@example.com', summary: 'Something to build.', project_type: 'other', timeline: '', budget_eur: '', engagement: 'unsure', locale: 'en', submitted_by: 'human', agent: '', ...over }, 'WW-00000000', 'api');
    // Indents and runs of spaces survive without a style a mail program may drop.
    assert.match(mail({ summary: 'Steps:\n    - export CSV\n\t- map   columns' }), /Steps:<br>&nbsp;&nbsp;&nbsp;&nbsp;- export CSV<br>&nbsp;&nbsp;&nbsp;&nbsp;- map&nbsp;&nbsp;&nbsp;columns/);
    // A title or "Surname, Name" is not a first name.
    assert.match(mail({ name: 'Ada Example' }), />Reply to Ada</);
    for (const name of ['Dr. Ada Example', 'Example, Ada', 'Herr Müller', 'Prof Ada Example'])
        assert.match(mail({ name }), />Reply</, name);
    // A long unbroken string breaks inside the card.
    assert.ok(mail({}).split('overflow-wrap:anywhere').length > 4);
    assert.match(mail({}), /max-width:600px;table-layout:fixed/);
});

test('an address that holds half a character pair is a field error, not a failed send', async () => {
    const response = await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, email: 'a\ud800b@example.com' }), env });
    assert.equal(response.status, 400);
    assert.deepEqual(Object.keys((await response.json()).fields), ['email']);
    assert.equal(sent.length, 0);
});

test('missing fields are named and nothing is sent', async () => {
    const response = await enquiry({ request: post('https://williwolff.com/api/enquiry', { email: 'not-an-address', summary: 'hi', project_type: 'nonsense' }), env });
    const body = await response.json();
    assert.equal(response.status, 400);
    assert.deepEqual(Object.keys(body.fields).sort(), ['email', 'project_type', 'summary']);
    assert.equal(sent.length, 0);
});

test('markup and header injection in a brief stay inert', async () => {
    await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, name: 'Eve\r\nBcc: victim@example.com', summary: '<img src=x onerror=alert(1)> please build this for us' }), env });
    assert.doesNotMatch(sent[0].body.replyTo.name, /[\r\n]/);
    assert.doesNotMatch(sent[0].body.subject, /[\r\n]/);
    assert.doesNotMatch(sent[0].body.htmlContent, /<img/);
});

test('a filled trap field is answered but not sent', async () => {
    const response = await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, hp_confirm: 'https://spam.example' }), env });
    assert.equal((await response.json()).ok, true);
    assert.equal(sent.length, 0);
});

test('a brief that names a website, or an address with an apostrophe, is still sent', async () => {
    const withSite = await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, website: 'https://acme.example' }), env });
    assert.match((await withSite.json()).reference, /^WW-/);
    const irish = await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, email: "o'brien@example.com" }), env });
    assert.equal(irish.status, 200);
    assert.equal(sent.length, 2);
    assert.equal(sent[1].body.replyTo.email, "o'brien@example.com");
    assert.doesNotMatch(sent[1].body.htmlContent, /o'brien/, 'the apostrophe is escaped in the HTML part');
});

test('an address no mail server would accept is a field error, not an outage', async () => {
    for (const email of ['ada@example..com', 'a@b.c.', 'ada@.example.com', 'ada.@example.com', 'ada@-example.com', 'ada@example']) {
        const response = await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, email }), env });
        assert.equal(response.status, 400, email);
        assert.ok((await response.json()).fields.email, email);
    }
    for (const email of ['ada@example.com', 'ada.lovelace+work@mail.example.co.uk', 'jürgen@müller.de', 'a@b.co']) {
        const response = await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, email }), env });
        assert.equal(response.status, 200, email);
    }
    assert.equal(sent.length, 4);
});

test('the form works without its script and states nothing the visitor did not choose', () => {
    for (const path of ['/brief/', '/de/anfrage/']) {
        const html = file(path);
        const form = html.match(/<form[^>]*id="brief-form"[^>]*>/)[0];
        assert.match(form, /action="mailto:contact@williwolff\.com/, path);
        assert.match(form, /method="post"/, path);
        assert.match(form, /enctype="text\/plain"/, path);
        // The first option of each select is what a visitor sends without choosing.
        const first = name => html.match(new RegExp(`<select[^>]*name="${name}"[^>]*>\\s*<option value="([^"]*)"`))[1];
        assert.equal(first('timeline'), 'not fixed yet', path);
        assert.equal(first('budget_eur'), '', path);
    }
});

test('the forms, service links and agent tools agree on the available contracts', async () => {
    const schema = JSON.parse(file('/openapi.json')).components.schemas.Enquiry;
    assert.deepEqual(schema.properties.project_type.enum, PROJECT_TYPES);
    const tools = (await rpc('tools/list')).body.result.tools;
    assert.deepEqual(tools.find(t => t.name === 'submit_enquiry').inputSchema.properties.project_type.enum, PROJECT_TYPES);
    for (const [prefix, form, booking] of [['/', '/brief/', '/book/'], ['/de/', '/de/anfrage/', '/de/termin/']]) {
        const options = file(form).match(/<select id="brief-type"[^>]*>([\s\S]*?)<\/select>/)[1];
        assert.deepEqual([...options.matchAll(/<option value="([^"]+)"/g)].map(m => m[1]), PROJECT_TYPES);
        for (const call of ['intro', 'hour']) assert.ok(file(prefix).includes('href="' + booking + '?call=' + call + '"'));
    }
    for (const path of subpages) {
        const form = path.startsWith('/de/') ? '/de/anfrage/' : '/brief/';
        const topic = file(path).match(/data-sector="([a-z0-9-]+)"/)?.[1];
        const links = [...file(path).replaceAll('&amp;', '&').matchAll(/href="([^"]+\?type=([a-z_]+)&focus=[a-z0-9-]+)"/g)];
        assert.equal(links.length, 2, path);
        for (const [, href, type] of links) {
            assert.ok(PROJECT_TYPES.includes(type), path);
            assert.equal(href, form + '?type=' + type + '&focus=' + topic);
            assert.ok(file('/llms.txt').includes(type), type);
        }
    }
});

test('industry examples have matching discovery links, localized prompts and project types', () => {
    const keys = [];
    for (const [prefix, overview, book, brief, profile] of [
        ['/', '/services/', '/book/', '/brief/', '/llms.txt'],
        ['/de/', '/de/leistungen/', '/de/termin/', '/de/anfrage/', '/llms.de.txt'],
    ]) {
        const topics = path => JSON.parse(file(path).match(/data-topics="([^"]+)"/)[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
        const allowed = topics(book);
        assert.deepEqual(allowed, topics(brief));
        const articles = subpages.filter(p => p.startsWith('/de/') === (prefix === '/de/'));
        assert.equal(articles.length, Object.keys(allowed).length);
        const examples = articles.filter(p => p.startsWith(overview) && file(prefix).includes('href="' + p + '"') &&
            allowed[file(p).match(/data-sector="([a-z0-9-]+)"/)[1]]?.prompt);
        assert.ok(examples.length >= 23);
        assert.equal(examples.length, Object.values(allowed).filter(topic => topic.prompt).length);
        for (const path of examples) {
            const key = file(path).match(/data-sector="([a-z0-9-]+)"/)[1];
            assert.ok(allowed[key]?.prompt.length > 30, key);
            assert.ok(PROJECT_TYPES.includes(allowed[key].type));
            assert.ok(file(path).includes('data-type="' + allowed[key].type + '"'));
            for (const hub of [prefix, overview]) assert.ok(file(hub).includes('href="' + path + '"'), path);
            assert.ok(file(profile).includes(path));
            assert.ok(file(path.slice(0, -1) + '.md').includes('&focus=' + key));
        }
        keys.push(Object.keys(allowed).sort());
    }
    assert.deepEqual(keys[0], keys[1]);
});

test('security review briefs reach the inbox with the public service label', async () => {
    const result = await enquiry({ request: from('192.0.2.9', { ...brief, project_type: 'security_review' }), env });
    assert.equal(result.status, 200);
    assert.match(sent[0].body.htmlContent, />SaaS security review</);
});

test('a brief that is too long is refused, not cut', async () => {
    const response = await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, summary: 'x'.repeat(6001) }), env });
    const body = await response.json();
    assert.equal(response.status, 400);
    assert.match(body.fields.summary, /6,000/);
    assert.equal(sent.length, 0);
    const fits = await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, summary: 'x'.repeat(6000) }), env });
    assert.equal(fits.status, 200);
    assert.equal(sent[0].body.textContent.match(/x+$/)[0].length, 6000);
});

test('only JSON is accepted, so another website cannot post through its visitors', async () => {
    for (const type of [undefined, 'text/plain;charset=UTF-8', 'application/x-www-form-urlencoded']) {
        const headers = type ? { 'content-type': type } : {};
        const response = await enquiry({ request: new Request('https://williwolff.com/api/enquiry', { method: 'POST', headers, body: JSON.stringify(brief) }), env });
        assert.equal(response.status, 415, String(type));
    }
    assert.equal(sent.length, 0);
});


test('without a mail key the form says so and names the fallback', async () => {
    const response = await enquiry({ request: post('https://williwolff.com/api/enquiry', brief), env: { ASSETS } });
    const body = await response.json();
    assert.equal(response.status, 503);
    assert.equal(body.code, 'unavailable');
    assert.equal(body.fallback.email, 'contact@williwolff.com');
});

test('bad JSON, oversized bodies and GET are handled', async () => {
    assert.equal((await enquiry({ request: post('https://williwolff.com/api/enquiry', '{nope'), env })).status, 400);
    assert.equal((await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, summary: 'x'.repeat(40000) }), env })).status, 413);
    // The cap counts bytes, not characters: 12,000 euro signs are 36 KB.
    assert.equal((await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, summary: '€'.repeat(12000) }), env })).status, 413);
    const described = await (await enquiry({ request: new Request('https://williwolff.com/api/enquiry'), env })).json();
    assert.deepEqual(described.required, ['email', 'summary']);
});

const from = (ip, body = brief) => post('https://williwolff.com/api/enquiry', body, { 'cf-connecting-ip': ip });

test('briefs are capped per visitor and per day', async () => {
    for (let i = 0; i < 5; i += 1) assert.equal((await enquiry({ request: from('203.0.113.7'), env })).status, 200);
    const sixth = await enquiry({ request: from('203.0.113.7'), env });
    const body = await sixth.json();
    assert.equal(sixth.status, 429);
    assert.equal(body.code, 'rate_limited');
    assert.equal(body.fallback.email, 'contact@williwolff.com');
    assert.ok(Number(sixth.headers.get('retry-after')) > 0 && Number(sixth.headers.get('retry-after')) <= 3600);
    // Another visitor is not affected, and an invalid brief is not counted.
    assert.equal((await enquiry({ request: from('203.0.113.8'), env })).status, 200);
    for (let i = 0; i < 9; i += 1) assert.equal((await enquiry({ request: from('203.0.113.9', { summary: 'no address given here' }), env })).status, 400);
    assert.equal((await enquiry({ request: from('203.0.113.9'), env })).status, 200);
    assert.equal(sent.length, 7);

    // The same cap holds for the MCP route.
    const call = { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'submit_enquiry', arguments: brief } };
    const viaMcp = await mcp({ request: post('https://williwolff.com/mcp', call, { 'cf-connecting-ip': '203.0.113.7' }), env });
    const answer = await viaMcp.json();
    assert.equal(answer.result.isError, true);
    assert.match(answer.result.content[0].text, /rate_limited/);
    assert.equal(sent.length, 7);
});

test('the daily cap counts everyone, and both caps lift when their time is up', async () => {
    const tight = { ...env, BRIEF_LIMIT_PER_DAY: '2' };
    assert.equal((await enquiry({ request: from('198.51.100.1'), env: tight })).status, 200);
    assert.equal((await enquiry({ request: from('198.51.100.2'), env: tight })).status, 200);
    const third = await enquiry({ request: from('198.51.100.3'), env: tight });
    assert.equal(third.status, 429);
    assert.ok(Number(third.headers.get('retry-after')) <= 86400);
    assert.equal(sent.length, 2);

    forgetBriefCounts();
    const noon = Date.UTC(2026, 10, 20, 12, 0, 0);
    for (let i = 0; i < 5; i += 1) assert.equal(overLimit({}, '192.0.2.1', noon), 0);
    assert.equal(overLimit({}, '192.0.2.1', noon + 59 * 60 * 1000), 60, 'one minute left in the hour');
    assert.equal(overLimit({}, '192.0.2.1', noon + 60 * 60 * 1000), 0, 'the next hour starts from zero');
    // A hundred different visitors use up the day.
    forgetBriefCounts();
    for (let i = 0; i < 100; i += 1) assert.equal(overLimit({}, '192.0.2.' + i, noon), 0);
    assert.equal(overLimit({}, '192.0.3.1', noon), 12 * 3600);
    assert.equal(overLimit({}, '192.0.3.1', noon + 12 * 3600 * 1000), 0);
});

test('the site shows one address everywhere, and briefs go there unless told otherwise', async () => {
    const files = (function walk(dir) {
        return readdirSync(dir, { withFileTypes: true }).flatMap(item => item.isDirectory() ? walk(join(dir, item.name)) : [join(dir, item.name)]);
    })(dist).filter(file => /\.(html|js|json|md|txt|xml)$/.test(file));
    assert.ok(files.length > 30);
    for (const file of files) {
        const others = (readFileSync(file, 'utf8').match(/[\w.+-]+@williwolff\.com/g) || []).filter(address => address !== SITE_ADDRESS);
        assert.deepEqual(others, [], file.slice(dist.length));
    }
    assert.equal(SITE_ADDRESS, 'contact@williwolff.com');
    assert.equal(JSON.parse(readFileSync(join(dist, 'hire.json'), 'utf8')).contact.email, SITE_ADDRESS);
    assert.match(readFileSync(join(dist, 'index.html'), 'utf8'), /href="mailto:contact@williwolff\.com"/);

    // An address set for the Pages project wins for briefs.
    await enquiry({ request: post('https://williwolff.com/api/enquiry', brief), env: { ...env, CONTACT_TO_EMAIL: 'someone+site@example.org' } });
    assert.deepEqual(sent[0].body.to, [{ email: 'someone+site@example.org' }]);
});

test('with a Cloudflare token the brief is sent through Cloudflare, not Brevo', async () => {
    const cloudflare = { ...env, CLOUDFLARE_EMAIL_TOKEN: 'cf-token', CLOUDFLARE_ACCOUNT_ID: 'acc123', CONTACT_TO_EMAIL: 'inbox@example.org' };
    const response = await enquiry({ request: post('https://williwolff.com/api/enquiry', { ...brief, name: 'Ada' }), env: cloudflare });
    assert.equal(response.status, 200);
    assert.match((await response.json()).reference, /^WW-[0-9A-F]{8}$/);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].url, 'https://api.cloudflare.com/client/v4/accounts/acc123/email/sending/send');
    assert.equal(sent[0].headers.Authorization, 'Bearer cf-token');
    assert.equal(sent[0].headers['api-key'], undefined);
    assert.equal(sent[0].body.to, 'inbox@example.org');
    assert.deepEqual(sent[0].body.from, { address: 'contact@williwolff.com', name: 'williwolff.com' });
    assert.equal(sent[0].body.reply_to, 'ada@example.com');
    assert.match(sent[0].body.subject, /^\[williwolff\.com\] Brief WW-/);
    assert.match(sent[0].body.text, /Extract figures/);

    // Accepted by the API but bounced, or refused: the visitor is told, with the address to use instead.
    cloudflareAnswer = to => ({ success: true, errors: [], messages: [], result: { delivered: [], permanent_bounces: [to], queued: [] } });
    const bounced = await enquiry({ request: post('https://williwolff.com/api/enquiry', brief), env: cloudflare });
    assert.equal(bounced.status, 503);
    assert.equal((await bounced.json()).code, 'delivery_failed');
    cloudflareAnswer = () => ({ success: false, errors: [{ code: 10000, message: 'Authentication error' }], result: null });
    assert.equal((await enquiry({ request: post('https://williwolff.com/api/enquiry', brief), env: cloudflare })).status, 503);

    // Half a configuration is not one: without the account id, Brevo is used.
    sent = [];
    await enquiry({ request: post('https://williwolff.com/api/enquiry', brief), env: { ...env, CLOUDFLARE_EMAIL_TOKEN: 'cf-token' } });
    assert.equal(sent[0].url, 'https://api.brevo.com/v3/smtp/email');
});

// --- /mcp -------------------------------------------------------------------------

const rpc = async (method, params, id = 1) => {
    const response = await mcp({ request: post('https://williwolff.com/mcp', { jsonrpc: '2.0', id, method, params }), env });
    return { response, body: response.status === 202 ? null : await response.json() };
};

test('MCP handshake and tool list', async () => {
    const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } });
    assert.equal(init.body.result.protocolVersion, '2025-06-18');
    assert.equal(init.body.result.serverInfo.name, 'williwolff.com');
    const note = await mcp({ request: post('https://williwolff.com/mcp', { jsonrpc: '2.0', method: 'notifications/initialized' }), env });
    assert.equal(note.status, 202);
    const list = await rpc('tools/list');
    assert.deepEqual(list.body.result.tools.map(t => t.name), ['get_profile', 'get_terms', 'get_cv', 'submit_enquiry']);
});

test('MCP read tools return the published files', async () => {
    const terms = await rpc('tools/call', { name: 'get_terms', arguments: {} });
    assert.equal(JSON.parse(terms.body.result.content[0].text).rate.currency, 'EUR');
    const cv = await rpc('tools/call', { name: 'get_cv', arguments: { language: 'de', format: 'markdown' } });
    assert.match(cv.body.result.content[0].text, /## Berufserfahrung/);
    const pdf = await rpc('tools/call', { name: 'get_cv', arguments: { format: 'pdf' } });
    assert.equal(pdf.body.result.content[0].text, 'https://williwolff.com/willi-wolff-cv-en.pdf');
    const profile = await rpc('tools/call', { name: 'get_profile', arguments: {} });
    assert.equal(profile.body.result.content[0].text, file('/llms.txt'));
    const de = await rpc('tools/call', { name: 'get_profile', arguments: { language: 'de' } });
    assert.equal(de.body.result.content[0].text, file('/llms.de.txt'));
});

test('MCP submit_enquiry sends a brief marked as from an agent', async () => {
    const result = await rpc('tools/call', { name: 'submit_enquiry', arguments: { ...brief, submitted_by: 'human' } });
    assert.equal(result.body.result.isError, false);
    assert.match(sent[0].body.textContent, /Sent by an agent/);
    assert.match(sent[0].body.textContent, /Route: mcp/);
    const bad = await rpc('tools/call', { name: 'submit_enquiry', arguments: { summary: 'no address given here' } });
    assert.equal(bad.body.result.isError, true);
});

test('MCP sends one brief per request, whatever the batch holds', async () => {
    const call = id => ({ jsonrpc: '2.0', id, method: 'tools/call', params: { name: 'submit_enquiry', arguments: brief } });
    const batch = await mcp({ request: post('https://williwolff.com/mcp', [call(1), call(2), call(3)]), env });
    const answers = await batch.json();
    assert.deepEqual(answers.map(a => a.result.isError), [false, true, true]);
    assert.equal(sent.length, 1);
    const tooMany = await mcp({ request: post('https://williwolff.com/mcp', Array.from({ length: 21 }, (_, i) => ({ jsonrpc: '2.0', id: i, method: 'ping' }))), env });
    assert.equal(tooMany.status, 400);
    const huge = await mcp({ request: post('https://williwolff.com/mcp', { jsonrpc: '2.0', id: 1, method: 'ping', params: { pad: 'x'.repeat(40000) } }), env });
    assert.equal(huge.status, 413);
    assert.equal(sent.length, 1);
});

test('MCP refuses what a web page on another site could send', async () => {
    const call = { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'submit_enquiry', arguments: brief } };
    const plain = await mcp({ request: new Request('https://williwolff.com/mcp', { method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(call) }), env });
    assert.equal(plain.status, 415);
    const foreign = await mcp({ request: post('https://williwolff.com/mcp', call, { origin: 'https://evil.example' }), env });
    assert.equal(foreign.status, 403);
    assert.equal(sent.length, 0);
    const own = await mcp({ request: post('https://williwolff.com/mcp', call, { origin: 'https://williwolff.com' }), env });
    assert.equal(own.status, 200);
    assert.equal(sent.length, 1);
});

test('MCP lets a brief be corrected in the same request', async () => {
    const call = (id, args) => ({ jsonrpc: '2.0', id, method: 'tools/call', params: { name: 'submit_enquiry', arguments: args } });
    const batch = await mcp({ request: post('https://williwolff.com/mcp', [call(1, { summary: 'no address given here' }), call(2, brief), call(3, brief)]), env });
    assert.deepEqual((await batch.json()).map(a => a.result.isError), [true, false, true]);
    assert.equal(sent.length, 1);
});

test('MCP answers malformed messages and odd arguments with an error, not a crash', async () => {
    for (const body of ['null', '[null]', '42', '"hi"']) {
        const response = await mcp({ request: post('https://williwolff.com/mcp', body), env });
        const answer = [].concat(await response.json())[0];
        assert.equal(answer.error.code, -32600, body);
    }
    const odd = await rpc('tools/call', { name: 'get_cv', arguments: { language: 'constructor', format: 'name' } });
    assert.equal(odd.body.result.isError, true);
    assert.match(odd.body.result.content[0].text, /language must be/);
});

test('MCP errors: unknown method, unknown tool, GET', async () => {
    assert.equal((await rpc('resources/list')).body.error.code, -32601);
    assert.equal((await rpc('tools/call', { name: 'delete_everything' })).body.error.code, -32602);
    const get = await mcp({ request: new Request('https://williwolff.com/mcp'), env });
    assert.equal(get.status, 405);
});

// --- published facts agree --------------------------------------------------------

test('the rate is the same on the page, in llms.txt and in hire.json', () => {
    const terms = JSON.parse(file('/hire.json'));
    const { from, to } = terms.rate;
    assert.match(file('/llms.txt'), new RegExp(from + ' to ' + to + ' EUR per hour'));
    assert.match(file('/brief/'), new RegExp(from + ' to ' + to + ' EUR per hour'));
    assert.match(file('/de/anfrage/'), new RegExp(from + ' bis ' + to + ' EUR pro Stunde'));
    // The home page does not show the hourly rate (Will, December 2026): it is on the
    // brief page, the service pages and in hire.json, and stays in the structured data.
    for (const path of ['/', '/de/']) {
        const visible = file(path).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
        assert.doesNotMatch(visible, /EUR per hour|EUR pro Stunde/, path + ' shows the rate');
    }
    // The range is typed by hand in a few places. Every mention, on every page
    // and in every Markdown twin, has to be the one in hire.json.
    const texts = pages.concat(subpages.map(p => p.slice(0, -1) + '.md'), ['/llms.txt', '/404.html']);
    for (const path of texts) {
        for (const [found, low, high] of file(path).matchAll(/(\d+) (?:to|bis) (\d+) EUR/g)) {
            assert.deepEqual([Number(low), Number(high)], [from, to], `${path} says "${found}"`);
        }
    }
    // The home pages and the service pages each carry the price as structured data.
    for (const path of pages.filter(p => p === '/' || p === '/de/' || /\/(services|leistungen)\/[a-z0-9-]+\/$/.test(p))) {
        const page = file(path);
        assert.match(page, new RegExp('"minPrice":\\s*' + from + '\\b'), path);
        assert.match(page, new RegExp('"maxPrice":\\s*' + to + '\\b'), path);
        assert.doesNotMatch(page, /From \d+ EUR per hour|Ab \d+ EUR pro Stunde/, path);
    }
});

test('the generated CV files match their Typst sources', async () => {
    const { execFileSync } = await import('node:child_process');
    execFileSync('node', ['scripts/build-cv-data.mjs', '--check'], { cwd: root });
});

test('the technologies recruiters search for are named where they look', () => {
    const wanted = ['React', 'React Native', 'TypeScript', 'JavaScript', 'Rust', 'Flutter', 'Swift', 'Java', 'Next.js', 'Kotlin', 'Node.js', 'PostgreSQL'];
    const word = name => new RegExp('(^|[^\\w.])' + name.replace(/[.]/g, '\\.') + '($|[^\\w.])');

    // The home page sells the range, not the keywords (December 2026). The names sit one
    // level down, as visible text, on the services overview and the about page.
    for (const page of ['services/index.html', 'de/leistungen/index.html', 'about/index.html', 'de/ueber-mich/index.html']) {
        const text = readFileSync(join(dist, page), 'utf8').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
        for (const name of wanted) assert.match(text, word(name), page + ' names ' + name);
    }
    // Each kind of work names its own stack on the services overview.
    assert.equal((readFileSync(join(dist, 'services', 'index.html'), 'utf8').match(/class="lane-stack"/g) || []).length, 4);

    // Structured data, the hiring summary and the profile for agents.
    const home = readFileSync(join(dist, 'index.html'), 'utf8');
    const graph = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const person = (graph['@graph'] || [graph]).find(node => node['@type'] === 'Person');
    const skills = Object.values(JSON.parse(readFileSync(join(dist, 'hire.json'), 'utf8')).skills).flat().join(', ');
    const profile = readFileSync(join(dist, 'llms.txt'), 'utf8');
    for (const name of wanted) {
        assert.ok(person.knowsAbout.includes(name), 'knowsAbout has ' + name);
        assert.match(skills, word(name), 'hire.json names ' + name);
        assert.match(profile, word(name), 'llms.txt names ' + name);
    }

    // Every service page carries a Stack line, in the page and in its Markdown twin.
    const services = readdirSync(join(dist, 'services')).filter(name => name !== 'index.html');
    assert.equal(services.filter(name => !name.endsWith('.md')).length,
        readdirSync(join(root, 'src/content/services')).filter(name => name.endsWith('.en.md')).length);
    for (const name of services) {
        const file = name.endsWith('.md') ? join(dist, 'services', name) : join(dist, 'services', name, 'index.html');
        assert.match(readFileSync(file, 'utf8'), name.endsWith('.md') ? /\*\*Stack:\*\* \w/ : /<dt>Stack<\/dt><dd>\w/, name);
    }
});

test('every page has its own title, description and link preview image', () => {
    const pages = (function walk(dir) {
        return readdirSync(dir, { withFileTypes: true }).flatMap(item => item.isDirectory() ? walk(join(dir, item.name)) : [join(dir, item.name)]);
    })(dist).filter(file => file.endsWith('index.html'));
    assert.equal(pages.length, 16 + sources.length);
    const cards = JSON.parse(readFileSync(join(dist, 'og', 'cards.json'), 'utf8'));
    const lock = JSON.parse(readFileSync(join(root, 'scripts', 'previews.lock.json'), 'utf8'));
    const plain = text => text.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
    const meta = (html, name) => (html.match(new RegExp('<meta (?:name|property)="' + name + '" content="([^"]*)"')) || [])[1];

    const seen = { title: new Map(), description: new Map(), image: new Map() };
    for (const file of pages) {
        const html = readFileSync(file, 'utf8');
        const name = file.slice(dist.length);
        const isHome = /^\/(de\/)?index\.html$/.test(name);
        // The overviews and the legal pages have no card of their own; they show the home card of their language.
        const isPlain = /^\/(services|work|imprint|privacy|de\/(leistungen|projekte|impressum|datenschutz))\/index\.html$/.test(name);
        // About, booking and brief have their own card, headed by the page's heading.
        const isPage = /^\/(about|book|brief|de\/(ueber-mich|termin|anfrage))\/index\.html$/.test(name);
        const title = plain(html.match(/<title>([^<]*)<\/title>/)[1]);
        const description = plain(meta(html, 'description'));

        // Search results cut titles at about 65 characters and descriptions at about 160.
        assert.ok(title.length >= 30 && title.length <= 65, name + ' title has ' + title.length + ' characters');
        assert.ok(description.length >= 110 && description.length <= 160, name + ' description has ' + description.length + ' characters');
        assert.equal(plain(meta(html, 'og:title')), title, name);
        assert.equal(plain(meta(html, 'og:description')), description, name);
        assert.equal(plain(meta(html, 'twitter:title')), title, name);
        assert.equal(meta(html, 'og:url'), html.match(/<link rel="canonical" href="([^"]*)"/)[1], name);
        assert.equal(meta(html, 'twitter:card'), 'summary_large_image', name);

        // The image belongs to this page: its language on a home page, its own card elsewhere.
        const image = meta(html, 'og:image');
        assert.equal(meta(html, 'twitter:image'), image, name);
        const card = cards.find(entry => 'https://williwolff.com' + entry.image === image);
        assert.ok(card, name + ' shows an image that is not a card: ' + image);
        assert.equal(card.lang, html.match(/<html lang="(\w+)"/)[1], name + ' image language');
        assert.equal(card.kind === 'home', isHome || isPlain, name + ' image kind');
        assert.equal(card.kind === 'page', isPage, name + ' image kind');
        if (isPage) assert.ok([card.kicker, card.title.replace(/\*/g, '')].includes(plain(html.match(/<h1[^>]*>([^<]*)</)[1]).trim()), name + ' card is headed by the page heading');
        assert.equal(plain(meta(html, 'og:image:alt')), card.alt, name);
        if (!isHome && !isPlain && !isPage) assert.ok(plain(html).includes(card.title), name + ' card title is the page title');
        assert.equal(meta(html, 'og:type'), card.kind === 'work' ? 'article' : 'website', name);
        if (card.kind === 'work') assert.match(meta(html, 'article:modified_time'), /^\d{4}-\d\d-\d\dT/, name);

        for (const [kind, value] of [['title', title], ['description', description], ['image', image]]) {
            if (kind === 'image' && isPlain) continue;
            assert.ok(!seen[kind].has(value), name + ' shares its ' + kind + ' with ' + seen[kind].get(value));
            seen[kind].set(value, name);
        }
    }

    // Each image exists at 1200 x 630, stays light enough for messengers, and was
    // drawn from what the page says today. Run `npm run previews` when this fails.
    assert.equal(cards.length, 8 + sources.length);
    assert.deepEqual(Object.keys(lock).sort(), cards.map(card => card.image).sort());
    for (const card of cards) {
        const png = readFileSync(join(dist, card.image));
        assert.equal(png.toString('latin1', 1, 4), 'PNG', card.image);
        assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], card.image + ' size');
        assert.ok(png.length < 300 * 1024, card.image + ' is ' + Math.round(png.length / 1024) + ' KB');
        assert.equal(lock[card.image], cardHash(card), card.image + ' is out of date: run `npm run previews`');
    }
    assert.deepEqual(readdirSync(join(dist, 'og')).filter(file => file.endsWith('.png')).length, cards.length - 2);
});

// Will went through the audit's before and after pictures on 2026-11-21 and chose per
// section. The first screen and the career section keep their earlier look (small
// capital labels, middle dots, the brighter button); the rest follows the audit.
test('the design holds the rules of the November 2026 audit', () => {
    const css = readFileSync(join(root, 'src', 'styles', 'site.css'), 'utf8');

    // Capitals with spread letters stay on two labels only: the small label of the first
    // screen and of the career section, and "Building now".
    assert.equal((css.match(/text-transform:\s*uppercase/g) || []).length, 2);
    assert.match(css, /\.section-kicker \{[^}]*text-transform: uppercase/);
    assert.match(css, /\.now-label \{[^}]*text-transform: uppercase/);
    for (const [, em] of css.matchAll(/letter-spacing:\s*(-?[\d.]+)em/g)) assert.ok(Number(em) <= 0.06, 'letter-spacing ' + em + 'em');
    // No text under 11px.
    for (const [, rem] of css.matchAll(/font-size:\s*([\d.]+)rem/g)) assert.ok(Number(rem) >= 0.7, 'font-size ' + rem + 'rem');
    // Motion names what it moves, and stops for a visitor who asked for less.
    assert.doesNotMatch(css, /transition:\s*all|transition:[^;]*\b(?:max-)?(?:width|height|top|left)\b/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\*, \*::before, \*::after \{/);
    // Fonts come from the tokens, and no page scrolls sideways.
    for (const [, value] of css.matchAll(/font-family:\s*([^;]+);/g)) assert.match(value, /^var\(--font-|^inherit$/, 'font-family ' + value);
    assert.match(css, /html, body \{ overflow-x: clip; \}/);

    // Contrast, worked out from the tokens: the edge of a field 3:1 in both palettes, button
    // text 4.5:1 in both.
    const token = (block, name) => block.match(new RegExp(name + ':\\s*(#[0-9a-f]{6})', 'i'))[1];
    const luminance = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
        .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
    const contrast = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
    const light = css.slice(css.indexOf(':root {'), css.indexOf('\n}'));
    const dark = css.slice(css.indexOf('\n:root[data-theme="dark"] {'));
    for (const [name, palette] of [['light', light], ['dark', dark]]) {
        for (const fill of ['--action', '--action-hover']) {
            assert.ok(contrast(token(palette, '--brand-ink'), token(palette, fill)) >= 4.5, name + ' button text on ' + fill);
        }
        assert.ok(contrast(token(palette, '--field-edge'), token(palette, '--bg')) >= 3, name + ' field edge');
        assert.ok(contrast(token(palette, '--brand'), token(palette, '--bg')) >= 3, name + ' focus ring');
    }
    assert.match(css, /\.btn-primary \{\s*background: var\(--action\);/);

    for (const path of pages) {
        const html = file(path).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '')
            .replace(/<section id="experience"[\s\S]*?<\/section>/, '');
        // Outside the career section, facts are joined by words, commas and layout. The one
        // dot left is the byline on the home page.
        const dots = (html.replace(/<[^>]+>/g, '').match(/·/g) || []).length;
        assert.ok(dots <= 1, path + ' joins text with ' + dots + ' middle dots');
        // An icon is hidden from screen readers or named.
        for (const [svg] of html.matchAll(/<svg\b[^>]*>/g)) assert.match(svg, /aria-hidden="true"|aria-label=|style="display:\s*none/, path + ' ' + svg.slice(0, 80));
        // Scripts say they run before the page is drawn, so nothing is collapsed without them.
        assert.match(file(path).slice(0, file(path).indexOf('</head>')), /classList\.add\('js'\)/, path);
    }
    // A role in the career section opens with a real button, and is open when scripts do not run.
    for (const path of ['/about/', '/de/ueber-mich/']) {
        const toggles = file(path).match(/<button type="button" class="job-toggle" aria-expanded="false">/g) || [];
        assert.equal(toggles.length, 10, path);
    }
    assert.match(css, /\.js \.job-content \{[^}]*visibility: hidden/);
});

// The form's dropdowns, fields and buttons move after transitions.dev (November 2026).
test('the form keeps its fallback without scripts and its motion rules', () => {
    const css = readFileSync(join(root, 'src', 'styles', 'site.css'), 'utf8');
    const js = readFileSync(join(root, 'public', 'js', 'brief.js'), 'utf8');
    for (const path of ['/brief/', '/de/anfrage/']) {
        const html = file(path);
        // Each select stays in the page, in a wrapper with its own arrow, so it holds the
        // value and looks like the other fields when the script does not run.
        assert.equal((html.match(/<div class="select">\s*<select [^>]*>[\s\S]*?<\/select>\s*<svg class="select-chevron"/g) || []).length, 3, path);
        // The script changes the text of these two labels, so each is a single piece of text.
        assert.match(html, /<span class="t-text-swap" id="brief-send-label">[^<]+<\/span>/, path);
        assert.match(html, /<span class="t-text-swap" id="brief-copy-label">[^<]+<\/span>/, path);
        assert.match(html, /<p class="brief-status t-panel-slide" id="brief-status" data-open="false" role="status"/, path);
        // The confirmation that takes the form's place is in the page, hidden until a brief
        // has gone out, with the reference and a button to copy it.
        const sent = html.match(/<div class="sent t-panel-slide" id="brief-sent"[^>]*>[\s\S]*?<aside class="back"/);
        assert.ok(sent, path + ' has the sent confirmation');
        assert.match(sent[0], /^<div[^>]* hidden>/, path);
        assert.match(sent[0], /<code id="brief-sent-code"><\/code>\s*<button type="button" class="sent-copy" id="brief-sent-copy">/, path);
        assert.match(sent[0], /<b data-sent-email><\/b>/, path);
        // What comes back stands beside the form, the JSON for agents below both.
        assert.ok(html.indexOf('class="back"') < html.indexOf('class="brief-agent"'), path + ' shows what comes back before the JSON');
        assert.match(sent[0], path === '/de/anfrage/' ? /Anfrage erhalten\.[\s\S]*Weitere Anfrage senden/ : /Brief received\.[\s\S]*Send another brief/, path);
    }
    assert.match(css, /\.sent\[hidden\] \{ display: none; \}/);
    assert.match(css, /\.is-sent > \.section-head,\s*\.is-sent \.brief-form,\s*\.is-sent > \.brief-agent \{ display: none; \}/);
    assert.match(css, /\.select\.is-enhanced select \{ display: none; \}/);
    assert.match(css, /\.field select \{[^}]*appearance: none/);
    // Every transition taken from transitions.dev keeps its own rule for less motion.
    for (const hook of ['t-dropdown', 't-input', 't-text-swap', 't-success-check', 't-panel-slide']) {
        assert.match(css, new RegExp('@media \\(prefers-reduced-motion: reduce\\) \\{\\s*\\.' + hook + ' \\{'), hook);
    }
    // The script waits as long as the sheet animates: it reads these, and they are plain milliseconds.
    for (const name of ['--dropdown-close-dur', '--text-swap-dur', '--shake-dur-a', '--shake-dur-b', '--revert-dur']) {
        assert.match(css, new RegExp(name + ': \\d+ms;'), name);
        assert.ok(js.includes("ms('" + name + "'"), name + ' is read by brief.js');
    }
});

test('the dark palette is complete and every page carries the switch', () => {
    const css = readFileSync(join(root, 'src', 'styles', 'site.css'), 'utf8');
    const declarations = block => block.split('\n').map(line => line.trim()).filter(line => /^(--[\w-]+|color-scheme):/.test(line));
    const between = (start, end) => css.slice(css.indexOf(start) + start.length, css.indexOf(end, css.indexOf(start)));

    // Plain CSS cannot share the list, so it exists twice: for a dark device and for a visitor who chose dark.
    const device = declarations(between(':root:not([data-theme="light"]) {', '}'));
    const chosen = declarations(between('\n:root[data-theme="dark"] {', '}'));
    assert.ok(device.length >= 20, 'dark palette has ' + device.length + ' entries');
    assert.deepEqual(device, chosen);

    // Every colour token of the light palette has a dark value, except the logo plate, which stays white.
    const light = declarations(between(':root {', '\n}')).map(line => line.split(':')[0]);
    const colours = declarations(between(':root {', '\n}')).filter(line => /#[0-9a-f]{3,8}\b|rgba?\(/i.test(line)).map(line => line.split(':')[0]);
    const dark = device.map(line => line.split(':')[0]);
    assert.deepEqual(colours.filter(name => !dark.includes(name)), ['--plate']);
    assert.deepEqual(dark.filter(name => !light.includes(name)), []);

    // Nothing outside the palettes names a colour, so no rule can stay light on a dark page.
    const rest = css.slice(css.indexOf('*, *::before, *::after'), css.indexOf('@media print'));
    assert.deepEqual(rest.match(/#[0-9a-f]{3,8}\b|rgba?\(/gi) || [], []);

    for (const page of ['index.html', 'de/index.html', 'services/web-mobile-products/index.html', 'de/projekte/alwayssandy/index.html', '404.html']) {
        const html = readFileSync(join(dist, page), 'utf8');
        assert.match(html, /<meta name="color-scheme" content="light dark">/, page);
        // The stored choice is applied in the head, before the page is drawn.
        const head = html.slice(0, html.indexOf('</head>'));
        assert.match(head, /localStorage\.getItem\('theme'\)/, page);
        // The switch waits hidden for its script, and says what a click does in the page's language.
        const button = html.match(/<button[^>]*id="theme-toggle"[^>]*>/)[0];
        assert.match(button, / hidden /, page);
        assert.match(button, page.startsWith('de/') ? /aria-label="Zum dunklen Design wechseln"/ : /aria-label="Switch to the dark theme"/, page);
        assert.match(html, /getElementById\('theme-toggle'\)/, page);
    }
});

// --- December 2026 review ---------------------------------------------------------

test('the legal pages name the operator, and every page links to them', () => {
    for (const [path, heading] of [['/imprint/', 'Imprint'], ['/de/impressum/', 'Impressum']]) {
        const html = file(path);
        assert.match(html, new RegExp('<h1>' + heading + '</h1>'), path);
        assert.match(html, /§ 5 DDG/, path);
        assert.match(html, /DE\d{9}/, path + ' names the VAT identification number');
        assert.match(html, /\d{5} Berlin/, path + ' names the address');
    }
    for (const path of ['/privacy/', '/de/datenschutz/']) {
        const html = file(path);
        for (const word of ['Cloudflare', 'Art. 15', 'theme']) assert.ok(html.includes(word), path + ' mentions ' + word);
    }
    for (const path of pages) {
        const html = file(path);
        const german = path.startsWith('/de/');
        assert.ok(html.includes(`href="${german ? '/de/impressum/' : '/imprint/'}"`), path + ' links to the imprint');
        assert.ok(html.includes(`href="${german ? '/de/datenschutz/' : '/privacy/'}"`), path + ' links to the privacy notice');
    }
    // The form says what happens to the details, next to the button.
    assert.match(file('/brief/'), /class="brief-privacy">[^<]*<a href="\/privacy\/">/);
    assert.match(file('/de/anfrage/'), /class="brief-privacy">[^<]*<a href="\/de\/datenschutz\/">/);
});

test('the overviews list every service page and case study', () => {
    for (const [overview, prefix] of [['/services/', '/services/'], ['/work/', '/work/'], ['/de/leistungen/', '/de/leistungen/'], ['/de/projekte/', '/de/projekte/']]) {
        const html = file(overview);
        const listed = subpages.filter(path => path.startsWith(prefix));
        assert.ok(listed.length >= 4, overview);
        for (const path of listed) {
            assert.ok(html.includes(`href="${path}"`), overview + ' does not list ' + path);
            assert.ok(file(path).includes(`href="${overview}"`), path + ' does not link back to ' + overview);
        }
    }
});

// December 2026: the home page became a short personal-brand page. Career, CV,
// projects and the brief form moved to pages of their own.
test('the home page is short, and everything that left it still has an address', () => {
    const moved = readFileSync(join(dist, 'js', 'moved.js'), 'utf8');
    const homes = {
        '/': { about: '/about/', work: '/work/', brief: '/brief/', book: '/book/' },
        '/de/': { about: '/de/ueber-mich/', work: '/de/projekte/', brief: '/de/anfrage/', book: '/de/termin/' },
    };
    for (const [home, to] of Object.entries(homes)) {
        const html = file(home);
        // The first screen and five sections under it.
        assert.deepEqual([...html.matchAll(/<section[^>]*\bid="([a-z]+)"/g)].map(m => m[1]), ['home', 'work', 'view', 'offer', 'reviews', 'start'], home);
        // The main button books a call.
        assert.ok(html.includes(`<a href="${to.book}" class="btn btn-primary btn-lg">`), home + ' main button');
        // Links from other sites into the old long page are forwarded to where the section is now.
        assert.match(html, /<script src="\/js\/moved\.js\?v=[^"]*"><\/script>/, home);
        for (const [id, page] of [['cv', to.about], ['experience', to.about], ['technologies', to.about], ['publications', to.about], ['projects', to.work], ['now', to.work], ['brief', to.brief]]) {
            assert.ok(!html.includes(`id="${id}"`), `${home} still has #${id}`);
            assert.ok(file(page).includes(`id="${id}"`), `${page} has no #${id}`);
            assert.match(moved, new RegExp('\\b' + id + ': pages\\.'), 'moved.js forwards #' + id);
            assert.ok(moved.includes(`'${page}'`), 'moved.js knows ' + page);
        }
    }
    for (const path of pages) {
        const html = file(path);
        // A link to a place inside a page finds that place.
        for (const [, target, id] of html.matchAll(/href="(\/[^"#?]*)?(?:\?[^"#]*)?#([^"]+)"/g)) {
            assert.ok(file(target || path).includes(`id="${id}"`), `${path} links to ${target || ''}#${id}, which does not exist`);
        }
        // The same four page links on every page, in the header and in the menu a phone shows.
        const to = homes[path.startsWith('/de/') ? '/de/' : '/'];
        for (const href of [to.work, to.about, to.about + '#cv']) {
            assert.ok(html.split(`<a href="${href}"`).length - 1 >= 2, `${path} header and menu link to ${href}`);
        }
        assert.match(html, /<details class="nav-menu">\s*<summary class="icon-btn" aria-label="[^"]+">/, path + ' has the menu');
        assert.ok(html.includes(`href="${to.book}" class="btn btn-primary"`), path + ' header button');
    }
    // The date of the CV is written at build time, from the CV's own data.
    const changed = new Date(JSON.parse(file('/cv.json')).meta.lastModified.slice(0, 10) + 'T00:00:00Z');
    assert.ok(file('/about/').includes(`class="cv-updated">Last updated ${changed.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.<`));
    assert.ok(file('/de/ueber-mich/').includes(`class="cv-updated">Stand: ${changed.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.<`));
});

test('the content policy names every script written into a page', async () => {
    const { createHash } = await import('node:crypto');
    const headers = readFileSync(join(dist, '_headers'), 'utf8');
    const policy = headers.match(/Content-Security-Policy: (.*)/)[1];
    for (const path of pages) {
        for (const [, attributes, body] of file(path).matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
            // Scripts come from the site itself, or the one statistics script from the self-hosted Umami.
            if (/\bsrc=/.test(attributes)) { assert.match(attributes, /src="(\/js\/|https:\/\/stats\.williwolff\.com\/script\.js")/, path + ' loads a script from elsewhere'); continue; }
            if (/application\/ld\+json/.test(attributes)) continue;
            const hash = "'sha256-" + createHash('sha256').update(body).digest('base64') + "'";
            assert.ok(policy.includes(hash), path + ' has an inline script the policy does not name: ' + hash);
        }
        assert.doesNotMatch(file(path), / on(click|load|error|submit)="/, path + ' has an inline event handler');
    }
    for (const part of ["default-src 'self'", "frame-ancestors 'none'", "object-src 'none'", "form-action 'self' mailto:"]) assert.ok(policy.includes(part), part);
    for (const name of ['Strict-Transport-Security: max-age=', 'X-Frame-Options: DENY', 'Permissions-Policy: ']) assert.ok(headers.includes(name), name);
    // Static files are answered without running the Function.
    const routes = JSON.parse(readFileSync(join(dist, '_routes.json'), 'utf8'));
    assert.deepEqual(routes.include, ['/*']);
    for (const prefix of ['/_astro/*', '/assets/*', '/og/*', '/js/*', '/data/*']) assert.ok(routes.exclude.includes(prefix), prefix);
    assert.match(readFileSync(join(dist, '.well-known', 'security.txt'), 'utf8'), /^Contact: mailto:/);
    const icon = readFileSync(join(dist, 'favicon.ico'));
    assert.deepEqual([icon.readUInt16LE(0), icon.readUInt16LE(2)], [0, 1], 'favicon.ico is an icon file');
});

test('the retired studio is not offered as a live one, and running dates are worked out', () => {
    for (const name of ['/', '/de/', '/work/', '/de/projekte/', '/about/', '/de/ueber-mich/', '/llms.txt', '/hire.json', '/services/web-mobile-products/', '/de/leistungen/web-mobile-produkte/']) {
        assert.doesNotMatch(file(name), /https:\/\/pagebase\.dev/, name + ' still links to pagebase.dev');
    }
    assert.doesNotMatch(file('/'), /"@id":"https:\/\/williwolff\.com\/#pagebase"/);
    // Not counted or badged as live, and the CV text agrees with the site.
    const stats = JSON.parse(file('/data/stats.json'));
    assert.notEqual(stats.projects.find(project => project.card === 'p-pagebase').status, 'live');
    for (const name of ['/cv.md', '/cv.de.md']) assert.match(file(name), /Pagebase[^\n]*\n[^\n]*2024 – 2026|Pagebase[\s\S]{0,200}2024 – 2026/, name);
    // The career timeline is on the about page.
    assert.doesNotMatch(file('/about/'), /\{\{since:/);
    assert.match(file('/about/'), /\d+ yrs?(?: \d+ mo)? · Remote · Contract · Nov 2021 – Present/);
    assert.match(file('/de/ueber-mich/'), /\d+ Jahre?(?:, \d+ Monate?)? · Remote · Auf Vertragsbasis · Nov\. 2021 – heute/);
    // The freelance work since 2024 opens the career list, as it does in the CV.
    for (const [name, first] of [['/about/', 'Self-employed'], ['/de/ueber-mich/', 'Selbstständig']]) {
        assert.equal(file(name).match(/<h3 class="company-name">([\s\S]*?)<\/h3>/)[1].replace(/<[^>]+>/g, '').trim(), first, name);
    }
    // Role dates are in the page language.
    assert.doesNotMatch(file('/de/ueber-mich/'), /class="job-date">[^<]*(Present|Oct )/);
    assert.match(file('/de/ueber-mich/'), /class="job-date">Okt\. 2026 – heute</);
});

test('IndexNow: the key file is served and only changed URLs are announced', () => {
    const key = findKey();
    assert.equal(file(`/${key}.txt`), key);
    const hashes = hashSitemap(dist);
    assert.ok(Object.keys(hashes).includes('https://williwolff.com/de/'));
    assert.deepEqual(changedUrls(null, hashes), Object.keys(hashes));
    assert.deepEqual(changedUrls(hashes, hashes), []);
    const edited = { ...hashes, 'https://williwolff.com/de/': 'x' };
    const gone = { ...hashes, 'https://williwolff.com/old/': 'y' };
    assert.deepEqual(changedUrls(hashes, edited), ['https://williwolff.com/de/']);
    assert.deepEqual(changedUrls(gone, hashes), ['https://williwolff.com/old/']);

    // A new style or script has a new name on every page. That is no news for a search engine.
    const dir = mkdtempSync(join(tmpdir(), 'indexnow-'));
    writeFileSync(join(dir, 'sitemap.xml'), '<loc>https://williwolff.com/</loc>');
    const hashOf = html => { writeFileSync(join(dir, 'index.html'), html); return hashSitemap(dir)['https://williwolff.com/']; };
    const page = '<link rel="stylesheet" href="/_astro/Footer.aaa.css"><script src="/js/home.js?v=1"></script><p>Text</p>';
    assert.equal(hashOf(page.replace('aaa', 'bbb').replace('v=1', 'v=2')), hashOf(page));
    assert.notEqual(hashOf(page.replace('Text', 'New text')), hashOf(page));
    rmSync(dir, { recursive: true });
});

// What others say (December 2026): LinkedIn recommendations and Google reviews Will chose,
// in src/data/reviews.json. Each page shows a quote in its own language: the original where
// it was written in that language, otherwise a translation that says so, with the original
// in the page behind it. They stay out of the structured data: Google treats Review markup
// a business puts on its own site about itself as self-serving.
test('what others say is word for word, translated openly, and not marked up as reviews', () => {
    const reviews = JSON.parse(readFileSync(join(root, 'src', 'data', 'reviews.json'), 'utf8'));
    assert.equal(reviews.length, 4);
    const graph = JSON.parse(readFileSync(join(root, 'src', 'data', 'jsonld.json'), 'utf8'))['@graph'];
    assert.equal(JSON.stringify(graph).includes('"Review"'), false);
    const llms = file('/llms.txt');
    const paragraphs = html => [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(m => m[1]);
    const TAG = { en: 'en-GB', de: 'de-DE' };
    for (const [path, lang] of [['/', 'en'], ['/de/', 'de']]) {
        const section = file(path).match(/<section id="reviews"[\s\S]*?<\/section>/)[0];
        const figures = section.split('<figure class="review">').slice(1);
        assert.equal(figures.length, reviews.length, path);
        figures.forEach((figure, index) => {
            const review = reviews[index];
            const where = `${path} ${review.name}`;
            assert.ok(figure.includes(`<strong>${review.name}</strong>`), where + ' is in its place');
            // The original, whole and unchanged, tagged with the language it was written in.
            const original = figure.match(new RegExp(`<blockquote lang="${TAG[review.lang]}" cite="[^"]+">([\\s\\S]*?)</blockquote>`))[1];
            assert.deepEqual(paragraphs(original), review.original, where + ' original');
            const own = review.lang === lang;
            const shown = own ? original : figure.match(/<blockquote class="review-translated">([\s\S]*?)<\/blockquote>/)[1];
            const texts = own ? review.original : review.translation;
            assert.deepEqual(paragraphs(shown), texts, where + ' shown text');
            // One paragraph shows; the rest is folded, in the page, and closed.
            const [first, rest = ''] = shown.split('<details class="review-more">');
            assert.equal(paragraphs(first).length, 1, where + ' shows one paragraph');
            assert.equal(paragraphs(rest).length, texts.length - 1, where + ' folds the rest');
            // A translation says that it is one and keeps the original behind it.
            assert.equal(/translated from|übersetzt/.test(figure), !own, where + ' translation label');
            assert.equal(figure.includes('<details class="review-original">'), !own, where + ' original behind the translation');
            assert.equal(review.translation.length, review.original.length, where + ' translation covers every paragraph');
            // Where it was posted, as a mark with a name.
            assert.match(figure, new RegExp(`<svg class="review-mark"[^>]*aria-label="${review.source === 'google' ? 'Google' : 'LinkedIn'}"`), where);
        });
        assert.doesNotMatch(section, /<details[^>]* open/, path + ' opens nothing by default');
    }
    for (const review of reviews) for (const paragraph of review.original) assert.ok(llms.includes(paragraph), 'llms.txt: ' + paragraph.slice(0, 40));

    // A quote also stands under the case study or service it names, and nowhere else.
    for (const path of subpages) {
        const html = file(path);
        const lang = /<html lang="de"/.test(html) ? 'de' : 'en';
        const block = (html.match(/<section class="article-reviews"[\s\S]*?<\/section>/) || [''])[0];
        const kind = /^\/(work|de\/projekte)\//.test(path) ? 'work' : 'services';
        const slug = path.split('/').at(-2);
        const source = readdirSync(join(root, 'src/content', kind)).find(name => readFileSync(join(root, 'src/content', kind, name), 'utf8').includes(`\nslug: ${slug}\n`));
        assert.ok(source, path + ' has a source');
        const place = `${kind}/${source.split('.')[0]}`;
        const names = reviews.filter(review => (review.shownOn || []).includes(place)).map(review => review.name);
        assert.deepEqual([...block.matchAll(/<strong>([^<]+)<\/strong>/g)].map(m => m[1]), names, path + ' quotes');
        for (const review of reviews.filter(r => names.includes(r.name))) {
            const original = block.match(new RegExp(`<blockquote lang="${TAG[review.lang]}" cite="[^"]+">([\\s\\S]*?)</blockquote>`))[1];
            assert.deepEqual(paragraphs(original), review.original, path + ' original');
            assert.equal(block.includes('<details class="review-original">'), review.lang !== lang, path + ' translation keeps the original');
        }
    }
    // The booking page asks a stranger for money: a photo, the role and one quote stand in the frame of the calendar.
    for (const [path, lang] of [['/book/', 'en'], ['/de/termin/', 'de']]) {
        const frame = file(path).match(/<div class="bk-panes" id="bk-pick">[\s\S]*?<\/figure>/)[0];
        assert.match(frame, /<p class="bk-host">\s*<img src="\/assets\/images\/will-160\.jpg"[\s\S]*?<strong>Willi Wolff<\/strong>/, path);
        const shown = reviews.filter(review => (review.shownOn || []).includes('book'));
        assert.deepEqual([...frame.slice(frame.indexOf('bk-quote')).matchAll(/<strong>([^<]+)<\/strong>/g)].map(m => m[1]), shown.map(review => review.name), path);
        const original = frame.match(new RegExp(`<blockquote lang="${TAG[shown[0].lang]}" cite="[^"]+">([\\s\\S]*?)</blockquote>`))[1];
        assert.deepEqual(paragraphs(original), shown[0].original, path + ' original');
        assert.equal(frame.includes('<details class="review-original">'), shown[0].lang !== lang, path + ' translation keeps the original');
    }
    assert.match(file('/work/lace-wallet-rearchitecture/'), /class="article-reviews"[\s\S]*Piotr Czeglik/);
    assert.match(file('/de/projekte/lace-wallet-neuarchitektur/'), /class="article-reviews"[\s\S]*aus dem Englischen übersetzt/);
});

test('the home page names who Will worked for and which clients he served, and hire.json says where to book', async () => {
    assert.match(file('/'), /<strong>Worked for<\/strong> Input Output Global \(IOG\), Deloitte and Mobility Data Lab\./);
    assert.match(file('/'), /<strong>Clients include<\/strong> Amazon, Target, Talanx, the Cardano Foundation, the Midnight Foundation, US state agencies/);
    assert.match(file('/de/'), /<strong>Gearbeitet für<\/strong> Input Output Global \(IOG\), Deloitte und Mobility Data Lab\./);
    assert.match(file('/de/'), /<strong>Zu den Kunden gehören<\/strong> Amazon, Target, Talanx, die Cardano Foundation, die Midnight Foundation, US-Behörden/);
    const hire = JSON.parse(file('/hire.json'));
    assert.deepEqual([hire.contact.book.en, hire.contact.book.de], ['https://williwolff.com/book/', 'https://williwolff.com/de/termin/']);
    assert.deepEqual([hire.contact.brief_form.en, hire.contact.brief_form.de], ['https://williwolff.com/brief/', 'https://williwolff.com/de/anfrage/']);
    for (const url of [hire.contact.book.en, hire.contact.book.de, hire.contact.brief_form.en, hire.contact.brief_form.de, hire.about.en, hire.about.de]) {
        assert.ok(file(new URL(url).pathname).includes('<h1'), url + ' is a page');
    }
    // An assistant asking for the about page as Markdown gets the CV in that language.
    for (const [path, source] of [['/about/', '/cv.md'], ['/de/ueber-mich/', '/cv.de.md']]) {
        const response = await visit('https://williwolff.com' + path, { accept: 'text/markdown' });
        assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8', path);
        assert.equal(response.headers.get('link'), `<https://williwolff.com${path}>; rel="canonical"`, path);
        assert.equal(await response.text(), file(source), path);
    }
});

// Checked against the schema.org vocabulary and Google's Rich Results Test on 2026-12-21.
test('the structured data is well formed: references resolve, dates parse, properties sit on types that have them', () => {
    const nodes = [];
    const ids = new Set();
    const refs = [];
    const visitNode = (node, path) => {
        if (Array.isArray(node)) return node.forEach(item => visitNode(item, path));
        if (!node || typeof node !== 'object') return;
        if (node['@id'] && Object.keys(node).length === 1) return refs.push([node['@id'], path]);
        if (node['@id']) ids.add(node['@id']);
        nodes.push([node, path]);
        for (const [key, value] of Object.entries(node)) if (!key.startsWith('@')) visitNode(value, path);
    };
    for (const path of pages) {
        for (const match of file(path).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
            const data = JSON.parse(match[1]);
            assert.equal(data['@context'], 'https://schema.org', path);
            visitNode(data['@graph'] ?? data, path);
        }
    }
    for (const [ref, path] of refs) assert.ok(ids.has(ref), `${path}: ${ref} points at nothing`);
    for (const [node, path] of nodes) {
        assert.ok(node['@type'], `${path}: a node without @type`);
        for (const key of ['datePublished', 'dateModified', 'dateCreated']) {
            if (node[key]) assert.match(node[key], /^\d{4}-\d\d-\d\d(T\d\d:\d\d(:\d\d)?(Z|[+-]\d\d:\d\d))?$/, `${path}: ${key}`);
        }
        // A Service has no language of its own in schema.org; it goes on the channel.
        if (node['@type'] === 'Service') {
            assert.equal(node.availableLanguage, undefined, path);
            assert.equal(node.inLanguage, undefined, path);
        }
        if (node['@type'] === 'Article') assert.ok(node.headline.length <= 110 && node.image && node.datePublished && node.author, path);
        // Google flags a bare date on Article and ProfilePage: a datetime with a time zone.
        if (['Article', 'ProfilePage'].includes(node['@type'])) {
            for (const key of ['datePublished', 'dateModified']) if (node[key]) assert.match(node[key], /T\d\d:\d\d(:\d\d)?(Z|[+-]\d\d:\d\d)$/, `${path}: ${key}`);
        }
        if (node['@type'] === 'TechArticle') assert.ok(node.headline, `${path}: ${node.name} needs a headline`);
        if (node['@type'] === 'BreadcrumbList') node.itemListElement.forEach((item, index) => assert.equal(item.position, index + 1, path));
    }
});

test('structured data uses well-formed values on every page', () => {
    const DATE = /^\d{4}-\d{2}-\d{2}$/;
    const DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
    const URLISH = /(^url$|Url$|^sameAs$|^image$|^logo$|^@id$|^item$|^urlTemplate$|^target$|^contentUrl$)/;
    const check = (node, path, trail) => {
        if (Array.isArray(node)) return node.forEach((n, i) => check(n, path, trail + '[' + i + ']'));
        if (!node || typeof node !== 'object') return;
        if (Object.keys(node).some(k => !k.startsWith('@')) && !('@type' in node) && !('@id' in node && Object.keys(node).length === 1)) assert.fail(path + ' ' + trail + ' has no @type');
        for (const [key, value] of Object.entries(node)) {
            const where = path + ' ' + trail + '.' + key;
            if (value === '' || value === null) assert.fail(where + ' is empty');
            if (typeof value === 'object') { check(value, path, trail + '.' + key); continue; }
            const v = String(value);
            if (/^(date|datePublished|dateModified|dateCreated|uploadDate|validFrom|validThrough|startDate|endDate|foundingDate)$/.test(key)) assert.match(v, /T/.test(v) ? DATETIME : DATE, where + ' is not ISO 8601 (with time zone)');
            if (/[cC]urrency$/.test(key)) assert.match(v, /^[A-Z]{3}$/, where + ' is not an ISO 4217 code');
            if (/^(price|minPrice|maxPrice)$/.test(key)) assert.match(v, /^\d+(\.\d+)?$/, where + ' is not a plain number');
            if (/^(availability|itemCondition|eventStatus|eventAttendanceMode|businessFunction|dayOfWeek)$/.test(key)) assert.match(v, /^https:\/\/schema\.org\/[A-Z]\w+$/, where + ' is not a schema.org enumeration URL');
            if (key === 'inLanguage') assert.match(v, /^(en|de)(-[A-Z]{2})?$/, where + ' is not a language tag');
            if (key === 'addressCountry') assert.match(v, /^[A-Z]{2}$/, where + ' is not an ISO 3166 country code');
            if (key === 'unitCode') assert.match(v, /^[A-Z0-9]{3}$/, where + ' is not a UN/CEFACT unit code');
            if (key === 'telephone') assert.match(v, /^\+[1-9]\d{6,14}$/, where + ' is not E.164');
            if (URLISH.test(key) && !v.startsWith('#')) assert.match(v, /^https:\/\/[^\s]+$/, where + ' is not an absolute https URL');
            if (key === '@context') assert.equal(v, 'https://schema.org', where);
        }
    };
    let blocks = 0;
    for (const path of pages) {
        for (const [, body] of file(path).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
            blocks++;
            check(JSON.parse(body), path, '');
        }
    }
    assert.ok(blocks >= pages.length - 5, 'most pages carry structured data');
});

// Cloudflare lets browsers keep these files for four hours. Under a fixed address someone who
// comes back after a release would run the old script on the new page.
test('every script of the site is loaded under an address made from its content', async () => {
    const { createHash } = await import('node:crypto');
    const loaded = new Set();
    for (const path of pages) {
        for (const [, name, mark] of file(path).matchAll(/<script[^>]*\bsrc="\/js\/([^"?]*)(?:\?v=([^"]*))?"/g)) {
            loaded.add(name);
            assert.equal(mark, createHash('sha256').update(readFileSync(join(dist, 'js', name))).digest('hex').slice(0, 8), path + ' loads ' + name);
        }
    }
    assert.deepEqual([...loaded].sort(), readdirSync(join(dist, 'js')).sort(), 'a script in public/js that no page loads');
});

test('statistics: Umami on every page, without query strings, and booking events carry nothing the visitor typed', () => {
    for (const path of pages) {
        const tag = file(path).match(/<script[^>]*stats\.williwolff\.com\/script\.js[^>]*>/);
        assert.ok(tag, path + ' has no Umami script');
        for (const attr of ['data-website-id="', 'data-exclude-search="true"', 'data-exclude-hash="true"', 'data-domains="williwolff.com"', 'data-before-send="wwBeforeSend"']) assert.ok(tag[0].includes(attr), path + ' Umami tag lacks ' + attr);
        const html = file(path);
        assert.ok(html.indexOf('src="/js/track.js') > -1 && html.indexOf('src="/js/track.js') < html.indexOf(tag[0]), path + ' loads js/track.js after Umami');
    }
    for (const name of ['book.js', 'brief.js', 'track.js']) {
        const source = readFileSync(join(root, 'public', 'js', name), 'utf8');
        for (const line of source.split('\n').filter(l => /track\(|wwTrack\(/.test(l))) {
            assert.doesNotMatch(line, /email|bk-name|bk-topic|summary|\.value/, name + ' sends visitor input to statistics: ' + line.trim());
        }
    }
});

test('the home intro: final headline in the HTML, script only on the home pages, off for reduced motion and repeat visits', () => {
    for (const [path, text] of [['/', 'I’ll build the</span> <em>solution</em>.'], ['/de/', 'Ich baue die</span> <em>Lösung</em>.']]) {
        const html = file(path);
        const h1 = html.match(/<h1 class="lead-title"[^>]*>([\s\S]*?)<\/h1>/);
        assert.ok(h1 && h1[1].includes(text), path + ' headline is not the final text');
        assert.match(html, /<script defer src="\/js\/hero\.js\?v=/, path + ' does not load js/hero.js');
        const head = html.match(/<script>document\.documentElement\.classList\.add\('js'\)[^<]*<\/script>/);
        assert.ok(head, path + ' lost its head script');
        for (const guard of ["sessionStorage.getItem('intro')", "prefers-reduced-motion: reduce", '!location.hash']) assert.ok(head[0].includes(guard), path + ' intro is not gated by ' + guard);
    }
    for (const path of pages.filter(p => p !== '/' && p !== '/de/')) assert.ok(!file(path).includes('/js/hero.js'), path + ' loads the home intro');
    const css = readFileSync(join(root, 'src/styles/site.css'), 'utf8');
    assert.match(css, /\.intro:not\(\.intro-run\)[^{]*\{\s*animation: intro-failsafe/, 'the first screen has no fallback if js/hero.js never runs');
    const js = readFileSync(join(root, 'public/js/hero.js'), 'utf8');
    for (const listener of ['scroll', 'keydown', 'pointerdown']) assert.ok(js.includes("addEventListener('" + listener + "', skip"), 'the intro cannot be skipped by ' + listener);
    // Only the headline and the grid behind it wait for the intro. Photo, name, role, buttons
    // and text stand from the start (Will, December 2026), so the first paint says whose page it is.
    const hidden = css.match(/([^{}]*)\{ opacity: 0; \}\s*\.intro:not\(\.intro-run\)/)[1].replace(/\/\*[\s\S]*?\*\//g, '');
    assert.deepEqual(hidden.split(',').map(s => s.trim()), ['.intro .lead-title', '.intro .lead-heat']);
    for (const [path, role] of [['/', 'Freelance software engineer and architect, Berlin'], ['/de/', 'Freelance-Softwareentwickler &amp; Architekt, Berlin']]) {
        assert.ok(file(path).includes('<p class="lead-role">' + role + '</p>'), path + ' says the role under the name');
    }
});

// From the review of 2026-12-22: visitors and assistants arrive on the inner pages first.
test('service pages say in the search title that this is freelance work, and every entry says who writes', () => {
    for (const path of subpages) {
        const html = file(path);
        const german = path.startsWith('/de/');
        assert.match(html, new RegExp(`<p class="article-by"><a href="${german ? '/de/ueber-mich/' : '/about/'}">Willi Wolff</a>, [^<]*Berlin</p>`), path + ' has no byline');
        const title = html.match(/<title>([^<]*)<\/title>/)[1];
        if (/\/(services|leistungen)\//.test(path)) { assert.match(title, /Freelanc/, path + ' is titled ' + title); continue; }
        // A case study keeps the day it went online when it is edited later.
        const article = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'].find(node => node['@type'] === 'Article');
        const firstDay = /\/(ai-network-testing|ki-netzwerktests)\/$/.test(path) ? '2026-12-28' : '2026-11-21';
        assert.equal(article.datePublished, firstDay + 'T00:00:00Z', path);
        assert.ok(article.dateModified >= article.datePublished, path + ' was changed before it was published');
        assert.ok(html.includes(`property="article:published_time" content="${article.datePublished}"`), path);
    }
});

test('agencies can reach the subcontracting brief from the home page and the public sector example', () => {
    for (const [home, sector, agency, brief, profile] of [
        ['/', '/services/public-sector-software/', '/services/software-subcontractor/', '/brief/', '/llms.txt'],
        ['/de/', '/de/leistungen/softwareentwicklung-oeffentliche-hand/', '/de/leistungen/softwareentwicklung-subunternehmer/', '/de/anfrage/', '/llms.de.txt'],
    ]) {
        for (const source of [home, sector]) assert.ok(file(source).includes(`href="${agency}"`), source);
        assert.ok(file(agency).includes(`href="${sector}"`));
        assert.ok(file(agency).replaceAll('&amp;', '&').includes(`${brief}?type=backend_architecture&focus=subcontracting`));
        assert.ok(file(profile).includes(agency));
    }
});

test('the two calls have the same names and price wherever they are offered', async () => {
    const { CALLS } = await import('../lib/booking.js');
    const net = CALLS.hour.price / 100;
    const [intro, session] = JSON.parse(file('/hire.json')).contact.book.calls;
    assert.equal(intro, `Intro call, ${CALLS.intro.minutes} minutes, free`);
    assert.equal(session, `Working session, ${CALLS.hour.minutes} minutes, ${net} EUR plus 19% VAT`);
    assert.match(file('/llms.txt').replace(/\s+/g, ' '), new RegExp(`intro call of ${CALLS.intro.minutes} minutes, free, [^.]*working session of ${CALLS.hour.minutes} minutes [^.]*${net} EUR plus 19% VAT`));
    for (const path of ['/', '/book/']) assert.ok(file(path).includes('Working session'), path);
    for (const path of ['/de/', '/de/termin/']) assert.ok(file(path).includes('Arbeitssitzung'), path);
    // The name the paid call had before online booking. It stays in the booking page's data
    // for calls booked under it, so only the text a visitor reads is checked.
    const read = path => file(path).replace(/<[^>]+>/g, ' ');
    for (const path of ['/', '/book/', '/privacy/', '/llms.txt', '/hire.json']) assert.doesNotMatch(read(path), /consultation/i, path);
    assert.doesNotMatch(read('/de/'), /Beratung/);
});

test('every project is described in both languages, and llms.txt counts what the Work page counts', () => {
    const cards = readFileSync(join(root, 'src/partials/work/projects.html'), 'utf8').match(/<p class="project-description">[\s\S]*?<\/p>/g);
    const { projects } = JSON.parse(file('/data/stats.json'));
    assert.equal(cards.length, projects.length);
    for (const card of cards) assert.match(card, /<span lang="en">[\s\S]+<span lang="de">/, card.slice(0, 120));
    const count = status => projects.filter(project => project.status === status).length;
    assert.ok(file('/llms.txt').includes(`${projects.length} projects are listed on the site: ${count('live')} still running, ${count('failed')} failed.`));
});

test('a page works as it is served: addresses readable, nothing fetched from elsewhere, headings in order', () => {
    const policy = readFileSync(join(dist, '_headers'), 'utf8').match(/Content-Security-Policy: (.*)/)[1];
    assert.match(policy, /img-src 'self' data:;/);
    for (const path of pages) {
        const html = file(path);
        // Cloudflare hides every email address behind a script unless these comments surround it.
        const body = html.slice(html.indexOf('<body'));
        assert.match(body, /^<body[^>]*>\s*<!--email_off-->[\s\S]*<!--\/email_off-->\s*<\/body>/, path);
        assert.doesNotMatch(html, /<img[^>]*\ssrc="(?:https?:)?\/\//, path + ' shows an image from another site');
        assert.doesNotMatch(html, /href="http:\/\//, path + ' has a link without https');
        const markup = html.replace(/<script[\s\S]*?<\/script>/g, '');
        let last = 0;
        for (const [, level] of markup.matchAll(/<h([1-6])\b/g)) {
            assert.ok(level <= last + 1, `${path} goes from h${last} to h${level}`);
            last = Number(level);
        }
        const names = [...markup.matchAll(/<nav\b[^>]*aria-label="([^"]*)"/g)].map(match => match[1]);
        assert.deepEqual(names, [...new Set(names)], path + ' has two navigations with one name');
    }
});
