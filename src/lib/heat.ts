// The GitHub contribution year as a faint grid behind the first screen.
// Rendered at build time from public/data/activity.json, which the activity
// workflow refreshes and redeploys every few hours, so the page needs no
// script or request for it. Purely decorative: the Work page holds the
// readable grid with counts, months and tooltips.
import activity from '../../public/data/activity.json';

interface Day { date: string; total: number }
export interface Cell { level: number; glow: number | null }

// Order in which the glowing days take turns, after transitions.dev's matrix
// loader "twinkle" table: spread out so neighbours never pulse together.
const TWINKLE = [7, 2, 11, 5, 14, 9, 0, 12, 3, 15, 6, 10, 13, 1, 8, 4];
// The latest weeks, which narrow screens still show (see site.css).
const RECENT_DAYS = 16 * 7;

// The same layout and scale as the grid on the Work page: one column per week,
// Sunday on top, the newest week on the right, levels on a log scale.
export function heatCells(data: { generated: string; days?: Day[] } = activity): Cell[] {
    const byDay = new Map((data.days ?? []).map(d => [d.date, d.total]));
    const iso = (d: Date) => d.toISOString().slice(0, 10);
    const end = new Date(data.generated.slice(0, 10) + 'T00:00:00Z');
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - 52 * 7 - end.getUTCDay());
    const totals: number[] = [];
    for (const d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) totals.push(byDay.get(iso(d)) ?? 0);
    const max = Math.max(1, ...totals);

    // The busiest days glow: six among the weeks a phone shows, eight before
    // them, and always the latest day, which is today's work.
    const busiest = (from: number, to: number, n: number) => totals
        .map((v, i) => ({ v, i })).slice(from, to).filter(d => d.v > 0)
        .sort((a, b) => b.v - a.v).slice(0, n).map(d => d.i);
    const recent = totals.length - RECENT_DAYS;
    const glowing = [...new Set([...busiest(0, recent, 8), ...busiest(recent, totals.length, 6), totals.length - 1])].sort((a, b) => a - b);

    return totals.map((v, i) => {
        const turn = glowing.indexOf(i);
        return {
            level: v <= 0 ? 0 : Math.max(1, Math.ceil((4 * Math.log(1 + v)) / Math.log(1 + max))),
            glow: turn === -1 ? null : TWINKLE[turn % TWINKLE.length],
        };
    });
}

// A small seeded generator (mulberry32), so the scattered order is the same
// on every build of the same day and both languages match.
function random(seed: number): () => number {
    return () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// Each cell carries a scattered moment (--i, 0 to 999) at which it appears,
// so the year fills in at random places rather than in date order; a glowing
// cell also carries its turn (--g) in the twinkle.
export function heatGrid(): string {
    const next = random(Number(activity.generated.slice(0, 10).replaceAll('-', '')));
    const cells = heatCells().map(c => {
        const at = Math.floor(next() * 1000);
        return c.glow === null
            ? `<i data-l="${c.level}" style="--i:${at}"></i>`
            : `<i data-l="${Math.max(c.level, 1)}" class="is-glow" style="--i:${at};--g:${c.glow}"></i>`;
    }).join('');
    return `<div class="lead-heat" aria-hidden="true">${cells}</div>`;
}
