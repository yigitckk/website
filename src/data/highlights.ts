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
    date: '2026-12-20',
    kind: 'study',
    title: 'Hand-labelling an LLM email drafter',
    detail: "The rule validator agreed with my hand labels at Cohen's κ 0.19; a rebuilt drafter passed every rule 24/24 and still lost my blind test 1 to 7.",
    where: 'Project',
    url: '/projects/outreach-eval',
  },
  {
    date: '2026-12-20',
    kind: 'shipped',
    title: 'llm-regression-gate v0.1',
    detail: 'Rules, mutation tests and a kappa report with a bootstrap CI; an lrg CLI, 52 tests, no runtime dependencies. Not yet public.',
    where: 'Project',
    url: '/projects/llm-regression-gate',
  },
  {
    date: '2026-12-14',
    kind: 'code',
    title: 'Drawing-to-CAD checker on GitHub',
    detail: 'cad-task-prep grades a STEP model against a dimensioned drawing with geometric checks, PASS or FAIL.',
    where: 'GitHub',
    url: 'https://github.com/yigitckk/cad-task-prep',
  },
  {
    date: '2026-12-05',
    kind: 'code',
    title: 'An API that AI agents pay per call',
    detail: 'x402-paid-tool: a TOPSIS ranking endpoint behind HTTP 402 payments, testnet only; replayed and tampered payments are rejected.',
    where: 'GitHub',
    url: 'https://github.com/yigitckk/x402-paid-tool',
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

/** Shown on the home page under "Open source". Descriptions say what the repo proves, not what it is built with.
 *  Only public repos of work still on the site (2026-12-20 pruning); add llm-regression-gate once it is public. */
export const openSource: { name: string; desc: string; url: string; lang: string }[] = [
  { name: 'x402-paid-tool', desc: 'A TOPSIS API that AI agents pay per call over HTTP 402 (testnet).', url: 'https://github.com/yigitckk/x402-paid-tool', lang: 'Python' },
  { name: 'cad-task-prep', desc: 'Grades a STEP model against a dimensioned drawing with geometric checks, PASS or FAIL.', url: 'https://github.com/yigitckk/cad-task-prep', lang: 'Python' },
];
