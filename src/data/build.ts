// src/data/build.ts — the work catalogue behind /projects ("Things I have built") and the home "Things I build" grid.
// Since the 2026-12-20 pruning only AI engineering, ML engineering and agent work stays on the site (docs/BRAND_STANDARD.md §1);
// everything else lives in _archive/ and src/blog/_archive/, and its old URLs redirect (src/data/redirects.json).
// Rules (docs/BRAND_STANDARD.md §2, §6, §9):
//  - a line repeats a number only if the linked post, project page or repo states it exactly;
//  - every item has a 16:9 cover (1200 × 675) from scripts/make_covers.py;
//  - `stars` is the GitHub stargazer count, checked by hand on STARS_CHECKED; the card shows it only when > 0.
import data from './projects.json';
import redirects from './redirects.json';

export type FilterKey = 'ai' | 'agents' | 'evaluation' | 'libraries';

/** Category labels shown in the card footer (`year · category`). With five projects /projects has no filter pills. */
export const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'ai', label: 'AI & LLM' },
  { key: 'agents', label: 'Agents' },
  { key: 'evaluation', label: 'Evaluation' },
  { key: 'libraries', label: 'Libraries' },
];

export const filterLabel = (k: FilterKey) => FILTERS.find((f) => f.key === k)?.label || k;

export interface WorkItem {
  key: string;
  title: string;
  line: string;
  url: string; // SPA route or external repo
  year: string;
  cat: FilterKey;
  cover: string; // 16:9
  repo?: string; // github.com/yigitckk/<repo>
  stars?: number;
  tags?: string[];
  /** The project's own microsite. Unset until the site exists; the card and project page then show "Project site →". */
  site?: string;
}

export const STARS_CHECKED = '2026-12-20'; // all public repos had 0 stars on this date

type P = (typeof data.projects)[number];
const proj = (slug: string): P => data.projects.find((p) => p.slug === slug)!;
const fromProject = (slug: string, cat: FilterKey, over: Partial<WorkItem> = {}): WorkItem => {
  const p = proj(slug);
  const gh = p.links.find((l) => l.url.includes('github.com/yigitckk/'));
  return {
    key: slug,
    title: p.title.split(' — ')[0],
    line: p.summary,
    url: `/projects/${slug}`,
    year: (p.date || '').slice(0, 4),
    cat,
    cover: p.cover,
    repo: gh ? gh.url.split('/').pop() : undefined,
    tags: p.tags,
    site: (p as { site?: string }).site,
    ...over,
  };
};

export const work: WorkItem[] = [
  {
    key: 'rag-chunk-size',
    title: 'Chunk size in retrieval (RAG)',
    line: '300 SQuAD questions, BM25 against a local embedding model: 512-word chunks drop dense retrieval from 87% to 48%.',
    url: '/blog/chunk-size-vs-retrieval-quality',
    year: '2026',
    cat: 'ai',
    cover: '/images/covers/rag-chunk-size.webp',
    tags: ['RAG', 'retrieval', 'embeddings', 'evaluation', 'LLM'],
  },
  fromProject('outreach-eval', 'evaluation', {
    line: 'Hand labels on a blind sample of 60 drafts: the rule validator agreed with me at κ 0.19; a drafter that passed every rule 24/24 lost my blind test 1 to 7.',
  }),
  {
    key: 'x402-paid-tool',
    title: 'An API that AI agents pay per call',
    line: 'A TOPSIS ranking endpoint behind HTTP 402 (x402) payments, testnet only; replayed and tampered payments are rejected.',
    url: 'https://github.com/yigitckk/x402-paid-tool',
    year: '2026',
    cat: 'agents',
    cover: '/images/covers/x402-paid-tool.webp',
    repo: 'x402-paid-tool',
    tags: ['agents', 'x402', 'payments', 'API'],
  },
  fromProject('llm-regression-gate', 'libraries', {
    title: 'llm-regression-gate',
    line: 'A small package for LLM regression gates: rules, mutation tests and a kappa report with a bootstrap CI. 52 tests, no runtime dependencies. Not yet public.',
  }),
  {
    key: 'cad-task-prep',
    title: 'Drawing-to-CAD checker',
    line: 'Grades a STEP model against a dimensioned drawing: volume, holes, probe points and assembly clearance, PASS or FAIL.',
    url: 'https://github.com/yigitckk/cad-task-prep',
    year: '2026',
    cat: 'evaluation',
    cover: '/images/covers/cad-task-prep.webp',
    repo: 'cad-task-prep',
    tags: ['evaluation', 'CAD', 'STEP', 'checker'],
  },
];

/** Home page "Things I build": all of them, AI / ML / agents first. */
export const SELECTED = work.map((w) => w.key);
export const selected: WorkItem[] = SELECTED.map((k) => work.find((w) => w.key === k)!);

/** What I work on: the three pillars. Home shows only the names, as one line under the hero; /about shows the lines. */
export const pillars: { name: string; line: string }[] = [
  { name: 'AI engineering', line: 'LLM applications, retrieval, evaluation, and tools and protocols such as MCP.' },
  { name: 'ML engineering', line: 'Models and forecasting, from training to serving and monitoring.' },
  { name: 'Agentic development', line: 'Agents and multi-agent systems, with approvals and safety built in.' },
];

/** Home "Libraries": packages I maintain. Only llm-regression-gate, marked coming soon until it is public (owner's call,
 *  2026-12-21; BRAND_STANDARD §1). Hide the section by emptying the list. */
export const libraries: { name: string; line: string; url: string; status: string }[] = [
  {
    name: 'llm-regression-gate',
    line: 'Regression gates for LLM outputs: rules, mutation tests and a kappa report with a bootstrap CI. 52 tests, no runtime dependencies.',
    url: '/projects/llm-regression-gate',
    status: 'coming soon',
  },
];

/** Posts taken off the blog (files in src/blog/_archive/). Old links redirect to /blog. */
export const ARCHIVED_POSTS: string[] = redirects.archivedPosts;

/** Retired pages and removed work: old links redirect (React Router here, meta-refresh stubs in scripts/postbuild.js). */
export const REDIRECTS: { from: string; to: string }[] = [
  ...redirects.toHome.map((from) => ({ from, to: '/' })),
  ...redirects.toProjects.map((from) => ({ from, to: '/projects' })),
  ...redirects.toBlog.map((from) => ({ from, to: '/blog' })),
];
