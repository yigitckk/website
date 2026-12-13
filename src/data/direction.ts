// src/data/direction.ts — /direction: the operational problems I work on, the techniques, what is shipped, what I
// am researching next. Numbers must match their source posts (docs/BRAND_STANDARD.md §2). Status words are fixed:
// exploring · building · shipped. Canon (Turkish): Obsidian `👑 Sovereign Empire/Yon_Problem_Haritasi_2026-12-13.md`.

export type Status = 'exploring' | 'building' | 'shipped';

export interface Evidence {
  label: string;
  url?: string;
  status: Status;
  note: string;
}

export interface ProblemFamily {
  key: string;
  name: string;
  question: string; // in the buyer's words
  techniques: string[];
  evidence: Evidence[];
  offer?: { label: string; url: string };
  research: string; // the open question I want to answer with data
  next: string; // the technique I am learning next for this problem
}

export const DIRECTION_UPDATED = '2026-12-13';

export const DIRECTION_INTRO =
  'I work on operational problems: the everyday decisions that cost a business material, time, stock or money. For each one I build a model, measure it against the way the work is done today, and turn what holds up into a small tool. The five problem families below are where my work sits now. Each has shipped work, an open research question and the technique I am learning next.';

export const families: ProblemFamily[] = [
  {
    key: 'material',
    name: 'Material: cutting and packing',
    question: 'How many sheets or bars do these parts really need?',
    techniques: ['true-shape nesting heuristics', 'CP-SAT', 'column generation', 'ALNS'],
    evidence: [
      { label: 'Sheet nesting tool', url: '/tools/sheet-nesting/', status: 'shipped', note: 'Free, in the browser. 109 real letter faces: 4 sheets by hand, 2 nested (£291 → £146).' },
      { label: 'Cut list tool', url: '/tools/cut-list/', status: 'shipped', note: 'Free 1D cutting for bars and tubes, with a proven lower bound.' },
      { label: 'Cutting-stock study', url: '/blog/cutting-stock-ffd-vs-column-generation', status: 'shipped', note: '75 public instances: FFD optimal on 18, column generation on 28, ALNS on 32.' },
    ],
    offer: { label: 'Measured material & quote audit', url: '/#audit' },
    research: 'Do nesting methods tested on textbook benchmarks hold up on real shop files? I am collecting anonymised cut files from sign and laser shops to build a real-world instance set.',
    next: 'Learned placement policies and multi-objective nesting (material × cutting time × sorting effort).',
  },
  {
    key: 'capacity',
    name: 'Capacity and time: queues, schedules, routes',
    question: 'Why do jobs run late, and what would actually fix it?',
    techniques: ['discrete-event simulation', 'queueing theory', 'vehicle routing (OR-Tools)'],
    evidence: [
      { label: 'Second machine study', url: '/blog/discrete-event-simulation-second-machine', status: 'shipped', note: 'A CNC router 85% busy ships 7.6% of jobs late; a second one pays once a late job costs more than about $270.' },
      { label: 'Queueing intuition', url: '/blog/queueing-intuition-90-percent-busy', status: 'shipped', note: 'From 80% to 90% busy, the wait goes from about 4 h to 9 h.' },
      { label: 'Field-service routes', url: '/projects/field-service-route-optimizer', status: 'shipped', note: 'Capacitated routing with OR-Tools for a field-service crew.' },
    ],
    research: 'Small shops schedule installers and machines by hand. How much lateness is the schedule itself, and how much is the quote?',
    next: 'Constraint programming for crew and machine scheduling (CP-SAT), checked against simulated weeks.',
  },
  {
    key: 'stock',
    name: 'Stock under uncertainty',
    question: 'How much should we keep of parts that rarely move?',
    techniques: ['intermittent-demand forecasting', 'service-level policy', 'backtesting'],
    evidence: [
      { label: 'Spare-parts forecasting', url: '/blog/forecasting-a-part-that-moves-twice-a-year', status: 'shipped', note: '2,674 real part series: choosing the method per part cuts error 16.6%; 95% → 99% fill costs about 5× the capital.' },
      { label: 'intermittent-demand-audit', url: 'https://github.com/yigitckk/intermittent-demand-audit', status: 'shipped', note: 'The code behind the study.' },
    ],
    research: 'Which stock policy is right per part when the forecast itself is unreliable?',
    next: 'Inventory policy optimisation with simulation, not just a better forecast.',
  },
  {
    key: 'decisions',
    name: 'Decisions with several criteria',
    question: 'Which supplier, machine or job comes first, and how stable is that choice?',
    techniques: ['AHP', 'TOPSIS', 'VIKOR', 'PROMETHEE', 'ELECTRE', 'preference learning'],
    evidence: [
      { label: 'Vendor selection toolkit', url: '/projects/vendor-selection-mcdm', status: 'shipped', note: 'AHP weights + TOPSIS ranking.' },
      { label: 'Rank stability study', url: '/blog/choosing-a-freelance-niche-with-topsis', status: 'shipped', note: 'One option stayed in the TOPSIS top 3 for 94% of 20,000 random weightings.' },
      { label: 'Maintenance priority demonstrator', status: 'building', note: 'TOPSIS and ELECTRE rank work orders; a preference model learns from what the planner picks.' },
    ],
    research: 'Do MCDM rankings match what planners actually choose, and can their choices teach the weights?',
    next: 'Preference learning (Bradley–Terry and its extensions) on real planner decisions, from February 2027 at NOVA FCT.',
  },
  {
    key: 'ai-systems',
    name: 'AI systems you can check',
    question: 'Is the AI part right, and can other software rely on it?',
    techniques: ['retrieval evaluation', 'LLM error analysis', 'agent-callable APIs', 'HTTP 402 payments (testnet)'],
    evidence: [
      { label: 'Chunk size in RAG', url: '/blog/chunk-size-vs-retrieval-quality', status: 'shipped', note: 'At a fixed 512-word context, 512-word chunks drop dense retrieval from 87% to 48%.' },
      { label: 'x402-paid-tool', url: 'https://github.com/yigitckk/x402-paid-tool', status: 'shipped', note: 'A TOPSIS API that AI agents pay per call over HTTP 402, on testnet.' },
      { label: 'LLM outreach evaluation', status: 'building', note: '172 real LLM drafts: error taxonomy and a regression gate for CI.' },
    ],
    research: 'If AI agents start buying decisions from other software, what has to be true for a small decision tool to be trusted and paid?',
    next: 'Evaluation sets for agent workflows; decision tools exposed as agent-callable services.',
  },
];

export const pathSteps: { when: string; what: string }[] = [
  { when: 'Dec 2026 – Jan 2027', what: 'Measured material audits for sign and laser shops (first five free). Each audit is a real data point and an anonymised case.' },
  { when: 'Feb – Jun 2027', what: 'Research at NOVA FCT, Lisbon: real-shop nesting instances, and preference learning for multi-criteria decisions.' },
  { when: 'After that', what: 'The same method in new sectors, and new techniques where the problem needs them: learned heuristics, scheduling, agent systems.' },
];
