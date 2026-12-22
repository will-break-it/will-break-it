// The address of a script in public/js, with a mark made from its content.
// Cloudflare lets browsers keep these files for four hours. Under a fixed address
// someone who comes back after a release would run the old script on the new page;
// with the mark, a changed script has a new address.

import { createHash } from 'node:crypto';

const files = import.meta.glob('../../public/js/*.js', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export function script(name: string): string {
    const source = files[`../../public/js/${name}.js`];
    if (source === undefined) throw new Error(`public/js/${name}.js does not exist`);
    return `/js/${name}.js?v=${createHash('sha256').update(source).digest('hex').slice(0, 8)}`;
}
