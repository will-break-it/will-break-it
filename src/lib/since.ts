// "{{since:2021-11:en}}" in a partial becomes the time since that month, worked out
// at build time, so a running engagement never shows a stale length.
export function since(html: string): string {
    return html.replace(/\{\{since:(\d{4})-(\d{2}):(en|de)\}\}/g, (_, year, month, language) => {
        const now = new Date();
        const months = (now.getUTCFullYear() - Number(year)) * 12 + now.getUTCMonth() + 1 - Number(month);
        const y = Math.floor(months / 12), m = months % 12;
        if (language === 'de') return [y && `${y} ${y === 1 ? 'Jahr' : 'Jahre'}`, m && `${m} ${m === 1 ? 'Monat' : 'Monate'}`].filter(Boolean).join(', ');
        return [y && `${y} ${y === 1 ? 'yr' : 'yrs'}`, m && `${m} mo`].filter(Boolean).join(' ');
    });
}
