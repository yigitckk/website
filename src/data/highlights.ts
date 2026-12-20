// src/data/highlights.ts — the sourced record behind /highlights (and the last few on the home page).
// Rule: every entry links to the thing it describes. If the only proof is my own CV, the source says "CV" so the
// reader can weigh it. Numbers must match the linked post (docs/BRAND_STANDARD.md §2). Newest first.
export type HighlightKind = 'shipped' | 'writing' | 'code' | 'study';

export interface Highlight {
  date: string; // YYYY-MM or YYYY-MM-DD
  kind: HighlightKind;
  title: string;
  detail: string;
  where: string; // venue / place / source label
  url: string;
}

export const highlightKinds: { kind: HighlightKind; label: string }[] = [
  { kind: 'shipped', label: 'Tools and systems' },
  { kind: 'writing', label: 'Measured write-ups' },
  { kind: 'code', label: 'Open source' },
  { kind: 'study', label: 'Study and research' },
];

export const highlights: Highlight[] = [
  {
    date: '2026-12-05',
    kind: 'shipped',
    title: 'Cut List Optimiser goes live',
    detail: 'Free 1D cutting tool for bars and tubes. On 107 letter-return strips it needs 44 bars, equal to the lower bound; first-fit decreasing needs 45.',
    where: 'yigitc.tech',
    url: '/tools/cut-list/',
  },
  {
    date: '2026-12-05',
    kind: 'code',
    title: 'Five study repositories made public',
    detail: 'cut-stock-1d, letter-nesting, des-capacity, niche-topsis and x402-paid-tool, each with the data and scripts behind its write-up.',
    where: 'GitHub',
    url: 'https://github.com/yigitckk?tab=repositories',
  },
  {
    date: '2026-12-05',
    kind: 'writing',
    title: 'Cutting bars to length: FFD vs column generation vs ALNS',
    detail: '75 public instances: first-fit decreasing reaches the optimum on 18, column generation on 28, ALNS on 32.',
    where: 'Case study',
    url: '/blog/cutting-stock-ffd-vs-column-generation',
  },
  {
    date: '2026-12-04',
    kind: 'shipped',
    title: 'Sheet Nesting tool goes live',
    detail: 'True-shape DXF nesting in the browser for sign and laser shops. 109 real letter faces: 4 sheets by hand, 2 nested.',
    where: 'yigitc.tech',
    url: '/tools/sheet-nesting/',
  },
  {
    date: '2026-12-04',
    kind: 'writing',
    title: 'Discrete-event simulation: when does a second machine pay off?',
    detail: 'A CNC router 85% busy ships 7.6% of jobs late; a leased second router pays once a late job costs more than about $270.',
    where: 'Simulation study',
    url: '/blog/discrete-event-simulation-second-machine',
  },
  {
    date: '2026-12-03',
    kind: 'writing',
    title: 'How much does chunk size change retrieval?',
    detail: 'A small RAG ablation on 300 SQuAD questions: 512-word chunks drop dense retrieval from 87% to 48%.',
    where: 'Ablation',
    url: '/blog/chunk-size-vs-retrieval-quality',
  },
  {
    date: '2026-10-29',
    kind: 'writing',
    title: 'Forecasting a part that moves twice a year',
    detail: '2,674 real spare-part series: choosing the method per part cuts error 16.6% against an ERP-style average.',
    where: 'Audit write-up',
    url: '/blog/forecasting-a-part-that-moves-twice-a-year',
  },
  {
    date: '2026-10-27',
    kind: 'shipped',
    title: 'Signage CAD → fabrication pipeline in production use',
    detail: 'One spec file drives CAD, cut DXF, a technical PDF and renders behind QA gates; first runs on new job types found 9 and then 8 real bugs.',
    where: 'Project',
    url: '/projects/signage-cad-fabrication-pipeline',
  },
  {
    date: '2026-10-27',
    kind: 'code',
    title: 'Route, vendor-selection and F1 strategy studies',
    detail: 'CVRP with OR-Tools (58.0% less driving on a synthetic fleet), AHP + TOPSIS vendor ranking, and 1,070 pit-stop pairs from the 2024 season.',
    where: 'Projects',
    url: '/projects',
  },
  {
    date: '2026-06-24',
    kind: 'code',
    title: 'Backend foundations: auth service and job queue',
    detail: 'JWT auth with sessions and revocation, then a PostgreSQL job queue with atomic claims and a dead-letter table, each with a postmortem.',
    where: 'Postmortems',
    url: '/blog/job-queue-postmortem',
  },
  {
    date: '2024-10',
    kind: 'study',
    title: 'Research scholar on a TÜBİTAK 1001 optimisation project',
    detail: 'Oct 2024 – Feb 2025: meeting notes, literature and watching how solvers are applied to a real problem, end to end.',
    where: 'CV',
    url: 'https://github.com/yigitckk/aboutMe',
  },
  {
    date: '2024',
    kind: 'study',
    title: 'Exchange year at Białystok University of Technology',
    detail: 'Computer science and engineering management, 2024–2025: data mining, mathematical statistics, OOP.',
    where: 'Białystok, Poland',
    url: '/education',
  },
  {
    date: '2022',
    kind: 'study',
    title: 'Industrial Engineering & Management, Pamukkale University',
    detail: 'Operations research, linear algebra, statistics, financial optimisation.',
    where: 'Denizli, Türkiye',
    url: '/education',
  },
  {
    date: '2020-09',
    kind: 'study',
    title: 'TEKNOFEST, Human Benefit National Technology Competition',
    detail: 'Competition entry, certificate in the archive.',
    where: 'Certificate',
    url: 'https://github.com/yigitckk/certificates',
  },
];

/** Shown on the home page under "Open source". Descriptions say what the repo proves, not what it is built with. */
export const openSource: { name: string; desc: string; url: string; lang: string }[] = [
  { name: 'x402-paid-tool', desc: 'A TOPSIS API that AI agents pay per call over HTTP 402 (testnet).', url: 'https://github.com/yigitckk/x402-paid-tool', lang: 'Python' },
  { name: 'intermittent-demand-audit', desc: 'Croston, SBA and TSB against a moving average on 2,674 spare-part series, method chosen per part.', url: 'https://github.com/yigitckk/intermittent-demand-audit', lang: 'Python' },
  { name: 'cad-task-prep', desc: 'Grades a STEP model against a dimensioned drawing with geometric checks, PASS or FAIL.', url: 'https://github.com/yigitckk/cad-task-prep', lang: 'Python' },
  { name: 'des-capacity', desc: 'SimPy model of a workshop: when a second CNC router pays for itself.', url: 'https://github.com/yigitckk/des-capacity', lang: 'Python' },
  { name: 'cut-stock-1d', desc: 'FFD vs column generation vs ALNS on 75 BPPLIB instances, with the LP bound.', url: 'https://github.com/yigitckk/cut-stock-1d', lang: 'Python' },
  { name: 'letter-nesting', desc: 'True-shape nesting of letter parts: a 100-line heuristic against CP-SAT and sparrow.', url: 'https://github.com/yigitckk/letter-nesting', lang: 'Python' },
  { name: 'vendor-selection-mcdm', desc: 'AHP weights with a consistency check, TOPSIS ranking, for supplier selection.', url: 'https://github.com/yigitckk/vendor-selection-mcdm', lang: 'Python' },
  { name: 'job-queue', desc: 'PostgreSQL job queue: FOR UPDATE SKIP LOCKED, bounded retries, dead-letter table.', url: 'https://github.com/yigitckk/job-queue', lang: 'Python' },
];
