// Tells search engines that use IndexNow (Bing, Yandex, Seznam, Naver and
// others) which URLs changed in the deploy that just went live, so they
// recrawl those pages now instead of on their next pass.
//
//   node scripts/indexnow.mjs <manifest.json> [--dry-run]
//
// The script hashes every file the built sitemap (dist/sitemap.xml) lists and
// compares the hashes with the manifest the previous deploy left behind. It
// submits the URLs that are new, changed or gone, then writes the new hashes
// to the manifest. Without a manifest (first run, or the CI cache expired) it
// submits every URL in the sitemap, which IndexNow accepts.
//
// The key is the name of the one `<32 hex>.txt` file in public/, whose content
// is the key itself; engines fetch it from the site root to check the sender.
// A failed submission is reported but never fails the deploy.

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ENDPOINT = 'https://api.indexnow.org/indexnow';

export function findKey(dir = join(root, 'public')) {
    const files = readdirSync(dir).filter(name => /^[0-9a-f]{32}\.txt$/.test(name));
    if (files.length !== 1) throw new Error(`expected one IndexNow key file in public/, found ${files.length}`);
    const key = files[0].slice(0, -4);
    if (readFileSync(join(dir, files[0]), 'utf8').trim() !== key) throw new Error(`${files[0]} must contain its own name`);
    return key;
}

// URL -> sha256 of the built file Pages serves for it. The names of styles and scripts
// change with their content, on every page at once; a page is not new because of that.
export function hashSitemap(dir = dist) {
    const sitemap = readFileSync(join(dir, 'sitemap.xml'), 'utf8');
    const hashes = {};
    for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
        const url = loc.replace(/&amp;/g, '&');
        let file = join(dir, decodeURIComponent(new URL(url).pathname));
        if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
        let content = readFileSync(file);
        if (file.endsWith('.html')) content = content.toString('utf8').replace(/(\/(?:_astro|js)\/)[^"]+/g, '$1');
        hashes[url] = createHash('sha256').update(content).digest('hex');
    }
    return hashes;
}

// New, changed and removed URLs, in sitemap order.
export function changedUrls(previous, current) {
    if (!previous) return Object.keys(current);
    const changed = Object.keys(current).filter(url => previous[url] !== current[url]);
    const removed = Object.keys(previous).filter(url => !(url in current));
    return changed.concat(removed);
}

async function main([manifestPath, flag]) {
    if (!manifestPath) throw new Error('usage: node scripts/indexnow.mjs <manifest.json> [--dry-run]');
    const key = findKey();
    const current = hashSitemap();
    const previous = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : null;
    const urls = changedUrls(previous, current);
    const host = new URL(Object.keys(current)[0]).host;

    console.log(previous ? `${urls.length} of ${Object.keys(current).length} URLs changed since the last deploy.` : `No manifest from an earlier deploy, so all ${urls.length} URLs are submitted.`);
    for (const url of urls) console.log('  ' + url);

    let sent = urls.length === 0;
    if (urls.length && flag === '--dry-run') {
        console.log('Dry run: nothing submitted.');
        return;
    }
    if (urls.length) {
        try {
            const response = await fetch(ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json; charset=utf-8' },
                body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList: urls }),
                signal: AbortSignal.timeout(30_000),
            });
            // 200: received. 202: received, key check still pending.
            sent = response.status === 200 || response.status === 202;
            console.log(`IndexNow answered ${response.status} ${response.statusText}`);
            if (!sent) console.log(`::warning::IndexNow submission failed with ${response.status}: ${(await response.text()).slice(0, 300)}`);
        } catch (error) {
            console.log(`::warning::IndexNow submission failed: ${error.message}`);
        }
    }
    // Keep the old manifest after a failure, so the next deploy submits these URLs again.
    if (sent) {
        mkdirSync(dirname(manifestPath), { recursive: true });
        writeFileSync(manifestPath, JSON.stringify(current, null, 1) + '\n');
    }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    main(process.argv.slice(2)).catch(error => {
        console.log(`::warning::IndexNow step skipped: ${error.message}`);
    });
}
