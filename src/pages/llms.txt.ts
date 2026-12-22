// /llms.txt: the site for agents. The prose lives in src/data/llms.md; the
// list of service pages and case studies and the project counts are filled in
// here, so a new page or project cannot be forgotten.
import type { APIRoute } from 'astro';
import source from '../data/llms.md?raw';
import stats from '../../public/data/stats.json';
import { find, list } from '../lib/content';
import { abs } from '../lib/site';

const MARK = '<!-- pages -->';
const COUNTS = '<!-- counts -->';

function section(title: string, kind: 'services' | 'work') {
    const lines = list(kind, 'en').map(entry => {
        const german = find(kind, entry.key, 'de');
        return `- [${entry.title}](${abs(entry.markdownPath)}): ${entry.description} Page: ${abs(entry.path)} · German: ${abs(german.path)}`;
    });
    return `## ${title}\n\n${lines.join('\n')}`;
}

// The same figures the Work page counts from the same list.
const withStatus = (status: string) => stats.projects.filter(project => project.status === status).length;
const counts = `${stats.projects.length} projects are listed on the site: ${withStatus('live')} still running, ${withStatus('failed')} failed.`;

export const GET: APIRoute = () => {
    for (const mark of [MARK, COUNTS]) if (!source.includes(mark)) throw new Error(`src/data/llms.md has lost its ${mark} marker`);
    const pages = [
        section('Services', 'services'),
        section('Case studies', 'work'),
    ].join('\n\n');
    return new Response(source.replace(MARK, pages).replace(COUNTS, counts), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
