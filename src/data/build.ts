// src/data/build.ts — the work catalogue behind /projects ("Things I have built") and the home "Things I build" grid.
// Order = AI engineering / LLM / agents first, then ML, optimisation, tools, backend; earlier CAD work last.
// Rules (docs/BRAND_STANDARD.md §2, §6, §9):
//  - a line repeats a number only if the linked post or repo states it exactly;
//  - every item has a 16:9 cover (1200 × 675): a real screenshot (tools), a designed cover from
//    scripts/make_covers.py (studies), or the project's own render (CAD work);
//  - `stars` is the GitHub stargazer count, checked by hand on STARS_CHECKED; the card shows it only when > 0.
import data from './projects.json';

export type FilterKey = 'ai' | 'agents' | 'ml' | 'optimisation' | 'tools' | 'libraries' | 'backend' | 'cad';

export const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'ai', label: 'AI & LLM' },
  { key: 'agents', label: 'Agents' },
  { key: 'ml', label: 'ML & data' },
  { key: 'optimisation', label: 'Optimisation' },
  { key: 'tools', label: 'Tools' },
  { key: 'libraries', label: 'Libraries' },
  { key: 'backend', label: 'Backend' },
  { key: 'cad', label: 'Earlier CAD work' },
];

export const filterLabel = (k: FilterKey) => FILTERS.find((f) => f.key === k)?.label || k;

export interface WorkItem {
  key: string;
  title: string;
  line: string;
  url: string; // SPA route, static /tools/ page, or external repo
  year: string;
  cat: FilterKey;
  cover: string; // 16:9
  repo?: string; // github.com/yigitckk/<repo>
  stars?: number;
  tags?: string[];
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
  {
    key: 'intermittent-demand',
    title: 'Forecasting spare parts that rarely move',
    line: '2,674 real part series: choosing the method per part cuts error 16.6% against an ERP-style average.',
    url: '/blog/forecasting-a-part-that-moves-twice-a-year',
    year: '2026',
    cat: 'ml',
    cover: '/images/covers/intermittent-demand.webp',
    repo: 'intermittent-demand-audit',
    tags: ['forecasting', 'Croston', 'TSB', 'inventory'],
  },
  {
    key: 'cad-task-prep',
    title: 'Drawing-to-CAD checker',
    line: 'Grades a STEP model against a dimensioned drawing: volume, holes, probe points and assembly clearance, PASS or FAIL.',
    url: 'https://github.com/yigitckk/cad-task-prep',
    year: '2026',
    cat: 'tools',
    cover: '/images/covers/cad-task-prep.webp',
    repo: 'cad-task-prep',
    tags: ['evaluation', 'CAD', 'STEP', 'checker'],
  },
  {
    key: 'des-second-machine',
    title: 'When does a second machine pay off?',
    line: 'A SimPy model: a router 85% busy ships 7.6% of jobs late; a second one pays once a late job costs more than about $270.',
    url: '/blog/discrete-event-simulation-second-machine',
    year: '2026',
    cat: 'optimisation',
    cover: '/images/covers/des-second-machine.webp',
    repo: 'des-capacity',
    tags: ['simulation', 'SimPy', 'capacity'],
  },
  fromProject('sheet-nesting-tool', 'tools', { title: 'Sheet Nesting tool', line: 'True-shape DXF nesting in the browser. 109 real letter faces: 4 sheets by hand, 2 nested.' }),
  {
    key: 'letter-nesting',
    title: 'Nesting letter parts: heuristic vs OR-Tools',
    line: '109 real letter faces: rows by hand need 4 sheets, CP-SAT on rectangles 3, a 100-line true-shape heuristic 2.',
    url: '/blog/nesting-letter-parts-heuristic-vs-or-tools',
    year: '2026',
    cat: 'optimisation',
    cover: '/images/covers/letter-nesting.webp',
    repo: 'letter-nesting',
    tags: ['nesting', 'CP-SAT', 'heuristics'],
  },
  {
    key: 'cutting-stock',
    title: 'Cutting bars to length: FFD vs column generation vs ALNS',
    line: '75 public instances: first-fit decreasing reaches the optimum on 18, column generation on 28, ALNS on 32.',
    url: '/blog/cutting-stock-ffd-vs-column-generation',
    year: '2026',
    cat: 'optimisation',
    cover: '/images/covers/cutting-stock.webp',
    repo: 'cut-stock-1d',
    tags: ['cutting stock', 'column generation', 'ALNS'],
  },
  fromProject('cut-list-tool', 'tools', { title: 'Cut List Optimiser' }),
  fromProject('vendor-selection-mcdm', 'optimisation', {
    title: 'Vendor selection with AHP + TOPSIS',
    line: 'Auditable supplier ranking: AHP turns judgements into weights with a consistency check, TOPSIS ranks the vendors.',
  }),
  fromProject('field-service-route-optimizer', 'optimisation', {
    title: 'Field-service route optimiser',
    line: 'CVRP with OR-Tools: 58.0% less driving than booking-order dispatch on a synthetic 14-job, 2-van day.',
  }),
  fromProject('f1-strategy-lab', 'ml'),
  fromProject('job-queue', 'backend', { title: 'Job queue on PostgreSQL' }),
  fromProject('auth-service', 'backend'),
  fromProject('plotpoint-space', 'backend'),
  // Earlier CAD work: sign CAD, fabrication files, product renders (kept reachable, listed last)
  ...data.projects
    .filter((p) => p.category === '3d-sign-design' || p.category === 'product-visualization')
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .map((p) => fromProject(p.slug, 'cad')),
];

/** Home page "Things I build": six, AI / ML / agents first. */
export const SELECTED = ['rag-chunk-size', 'x402-paid-tool', 'intermittent-demand', 'cad-task-prep', 'des-second-machine', 'sheet-nesting-tool'];
export const selected: WorkItem[] = SELECTED.map((k) => work.find((w) => w.key === k)!);

/** What I work on: the three pillars (home + /about). */
export const pillars: { name: string; line: string }[] = [
  { name: 'AI engineering', line: 'LLM applications, retrieval, evaluation, and tools and protocols such as MCP.' },
  { name: 'ML engineering', line: 'Models and forecasting, from training to serving and monitoring.' },
  { name: 'Agentic development', line: 'Agents and multi-agent systems, with approvals and safety built in.' },
];

/** A study map condensed from an AI/ML curriculum. It lists where I build and study, not claimed expertise. */
export const areas: string[] = [
  'Maths for ML',
  'ML fundamentals',
  'Deep learning',
  'Computer vision',
  'NLP and transformers',
  'LLM engineering',
  'Generative and multimodal models',
  'Tools and protocols (MCP)',
  'Agents and multi-agent systems',
  'Production, evaluation and safety',
];

/** Posts taken off the blog (files in src/blog/_archive/). Old links redirect to /blog. */
export const ARCHIVED_POSTS = [
  'my-2027-agenda-five-lanes-one-method',
  'where-im-heading-operational-problems',
  'choosing-a-freelance-niche-with-topsis',
  '3d-sign-visualization-what-i-built-so-far',
  'sample-post',
  'lambda',
];

/** Retired pages; old links redirect to the home page. */
export const RETIRED_ROUTES = ['/direction', '/agenda', '/now', '/ideas'];
