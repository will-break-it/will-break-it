// One-time setup for the booking page: gets a Google refresh token for Will's
// calendar, to be stored as the Cloudflare secret GOOGLE_REFRESH_TOKEN.
//
//   GOOGLE_CLIENT_ID=… GOOGLE_CLIENT_SECRET=… node scripts/google-refresh-token.mjs
//   node scripts/google-refresh-token.mjs --client client_secret_….json --out private/google-refresh-token.txt
//
// With --client the id and secret are read from the JSON file Google offers
// for download. With --out the token goes into that file (mode 600) and is not
// printed.
// The OAuth client must be of type "Desktop app". The script opens a local
// address, prints the Google consent link, and prints the token once you have
// agreed. Nothing is written to disk. Set the OAuth app to "In production"
// in the Google Cloud console first: in "Testing", Google ends the token after 7 days.
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';

const arg = name => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : ''; };
let { GOOGLE_CLIENT_ID: id, GOOGLE_CLIENT_SECRET: secret } = process.env;
if (arg('--client')) {
    const file = JSON.parse(readFileSync(arg('--client'), 'utf8'));
    const client = file.installed || file.web || file;
    id = client.client_id;
    secret = client.client_secret;
}
const out = arg('--out');
if (!id || !secret) {
    console.error('Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET, or pass --client <json>.');
    process.exit(1);
}
const SCOPE = 'https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.freebusy';

const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const code = url.searchParams.get('code');
    if (!code) { res.end('No code.'); return; }
    const redirect = 'http://127.0.0.1:' + server.address().port + '/';
    const answer = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        body: new URLSearchParams({ code, client_id: id, client_secret: secret, redirect_uri: redirect, grant_type: 'authorization_code' }),
    }).then(r => r.json());
    res.end(answer.refresh_token ? 'Done. Go back to the terminal.' : 'No refresh token, see the terminal.');
    if (!answer.refresh_token) console.log('No refresh token:', answer.error || 'unknown error');
    else if (out) {
        writeFileSync(out, 'GOOGLE_CLIENT_ID=' + id + '\nGOOGLE_CLIENT_SECRET=' + secret + '\nGOOGLE_REFRESH_TOKEN=' + answer.refresh_token + '\n', { mode: 0o600 });
        console.log('Saved to ' + out + ' (not printed).');
    } else console.log('\nGOOGLE_REFRESH_TOKEN=' + answer.refresh_token + '\n');
    server.close();
});
server.listen(0, '127.0.0.1', () => {
    const redirect = 'http://127.0.0.1:' + server.address().port + '/';
    const consent = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
        client_id: id, redirect_uri: redirect, response_type: 'code', scope: SCOPE, access_type: 'offline', prompt: 'consent',
    });
    console.log('Open this link, sign in with the calendar account and agree:\n\n' + consent + '\n');
    if (process.platform === 'darwin') import('node:child_process').then(c => c.spawn('open', [consent]));
});
