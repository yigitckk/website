// src/data/agenda.ts — /agenda (2027 agenda) and the "Where my work sits" lanes on /about.
// Rules (docs/BRAND_STANDARD.md §2): planned items give a month or no date, status words are fixed (exploring · building ·
// shipped), shipped items link to the thing. Families = the five problem families on /direction (src/data/direction.ts).
// Canon (Turkish) + Vikunja mapping: Obsidian `👑 Sovereign Empire/Gundem_2027_Seritler_2026-12-13.md`.

export type Status = 'exploring' | 'building' | 'shipped';
export type Family = 'material' | 'capacity' | 'stock' | 'decisions' | 'ai-systems';
export type Output = 'study' | 'tool' | 'research' | 'post' | 'case' | 'notes';

export const AGENDA_UPDATED = '2026-12-15';

/** The personal statement. Short, first person, no adjectives about myself. */
export const STATEMENT = [
  'I trained as an industrial engineer and I build applied AI and ML. I read well outside that: operations research and machine learning, but also psychology, sociology, economics and history, because the problems I care about sit where these meet. A cutting plan is mathematics; whether a shop trusts it is psychology; whether it spreads is economics.',
  'What I am after is a place of my own made from that mix: models that are measured against the way the work is done today, tools people use without me, and research that starts from real data. This site is the record of how far that has got.',
];

export interface Lane {
  key: string;
  name: string;
  line: string; // one sentence: what this lane is for me
}

export const lanes: Lane[] = [
  { key: 'academic', name: 'Academic', line: 'Research questions taken from real operations, and the mathematics and ML I study to answer them. From February 2027 at NOVA FCT, Lisbon.' },
  { key: 'operational', name: 'Operational', line: 'Measured work on real processes in a sector: audits, case studies, tools. Sign and laser shops first; the method is not tied to one sector.' },
  { key: 'technology', name: 'Technology & systems', line: 'AI and ML engineering, AI agents, data pipelines, and newer layers such as Industry 4.0 shop-floor data, human-centred Industry 5.0 and agent payments on Web3 rails.' },
  { key: 'economic', name: 'Economic', line: 'Decisions about money: what a product should cost, whom to contact, how much capital a service level ties up, when an investment pays back.' },
  { key: 'human', name: 'Human & cultural', line: 'How people decide, trust and learn: behavioural decision making, gamification, sociology and history. Reading notes here are written by me, by hand.' },
];

export interface AgendaItem {
  title: string;
  lane: Lane['key'];
  family?: Family;
  output: Output;
  when: string; // month or quarter, never "soon"
  status: Status;
  note: string;
  url?: string;
}

export const items: AgendaItem[] = [
  // Academic
  { lane: 'academic', family: 'decisions', output: 'research', when: 'Feb–Jun 2027', status: 'building', title: 'Preference learning for maintenance priorities', note: 'TOPSIS and ELECTRE rank work orders; a preference model learns the weights from what planners actually pick. Research term at UNIDEMI, NOVA FCT.' },
  { lane: 'academic', family: 'material', output: 'research', when: 'Jul 2027', status: 'exploring', title: 'An open real-shop nesting instance set', note: 'Anonymised cut files from sign and laser shops, with a benchmark, published with a DOI so others can test on real parts.' },
  { lane: 'academic', family: 'material', output: 'study', when: 'Q1 2027', status: 'building', title: 'Metaheuristic nesting on ESICUP', note: 'Bottom-left plus simulated annealing on 12 public strip-packing instances, comparable with published nesters.' },
  { lane: 'academic', output: 'study', when: 'Jan–Feb 2027', status: 'building', title: 'Formulation notebook: 12 classic OR models by hand', note: 'One linear or integer model a week, on paper first, then solved and checked.' },

  // Operational
  { lane: 'operational', family: 'material', output: 'case', when: 'Jan 2027', status: 'building', title: 'Measured material & quote audits', note: 'First five shops free. The first anonymised case is due by the end of January; if no shop finds a real saving, I say so on /now.', url: '/#audit' },
  { lane: 'operational', family: 'capacity', output: 'study', when: 'Jul 2027', status: 'exploring', title: 'Repairing a schedule after a breakdown', note: 'Taillard flow-shop instances with injected machine failures: CP-SAT warm start against right-shift repair.' },
  { lane: 'operational', family: 'capacity', output: 'study', when: 'Oct 2027', status: 'exploring', title: 'Energy-aware scheduling on Portuguese hourly prices', note: 'Laser and CNC jobs against real OMIE prices: makespan versus energy cost, as a Pareto front.' },

  // Technology & systems
  { lane: 'technology', family: 'ai-systems', output: 'study', when: 'Dec 2026', status: 'building', title: 'An LLM regression gate in CI', note: '172 real drafts from an LLM outreach tool: error taxonomy, then a check that fails the build when quality drops.' },
  { lane: 'technology', family: 'ai-systems', output: 'study', when: 'Jan 2027', status: 'building', title: 'Can a vision model turn a drawing into CAD that passes a check?', note: 'Dimensioned drawings go to several vision LLMs, which write CadQuery; a geometric checker that catches 15 of 15 planted mistakes grades the parts. Pass rates, failure types and cost.' },
  { lane: 'technology', family: 'capacity', output: 'study', when: 'Sep 2027', status: 'exploring', title: 'A factory event pipeline (Industry 4.0 data)', note: 'Open-source ERP manufacturing orders → data contracts → an event table → OEE and late-order alerts.' },
  { lane: 'technology', family: 'capacity', output: 'tool', when: 'Aug 2027', status: 'exploring', title: 'The LLM parses, the solver solves', note: 'Production scheduling from plain-language requests: the model only translates, CP-SAT decides, and the result is checked.' },
  { lane: 'technology', family: 'stock', output: 'study', when: 'Sep 2027', status: 'exploring', title: 'ML engineering around a forecasting model', note: 'The spare-parts forecast as a reproducible pipeline: versioned data, tracked runs, a served model and drift checks.' },
  { lane: 'technology', family: 'ai-systems', output: 'study', when: 'Apr 2027', status: 'exploring', title: 'Agent payments on testnet (x402)', note: 'A decision API that AI agents pay per call over HTTP 402. Testnet only; the open step is real testnet settlement.', url: 'https://github.com/yigitckk/x402-paid-tool' },

  // Economic
  { lane: 'economic', family: 'ai-systems', output: 'study', when: 'Oct 2027', status: 'exploring', title: 'Who should get the email?', note: 'Uplift modelling on a public dataset, then a pre-registered test on my own outreach.' },
  { lane: 'economic', family: 'stock', output: 'study', when: 'Jun 2027', status: 'exploring', title: 'Predict-then-optimise for spare parts', note: 'The most accurate forecast is not always the cheapest stock policy; measured on real car-part series.' },
  { lane: 'economic', output: 'post', when: 'Feb 2027', status: 'exploring', title: 'Eight weeks of outreach in numbers', note: 'Emails, replies, conversations and what shipped, including what did not work.' },

  // Human & cultural
  { lane: 'human', family: 'decisions', output: 'notes', when: 'Jan 2027', status: 'exploring', title: 'Gamification meets MCDM: a reading map', note: 'What the gamification and decision-science literatures say about each other, before the Lisbon research term.' },
  { lane: 'human', family: 'ai-systems', output: 'study', when: '2027', status: 'exploring', title: 'Does working with AI erode skill?', note: 'An A/B protocol for planners working with and without AI assistance; a human-centred (Industry 5.0) question with a measurement.' },
];

/** Study tracks: what I am learning, and which problem family it serves. */
export const tracks: { name: string; topics: string; serves: string }[] = [
  { name: 'Mathematical optimisation', topics: 'linear and integer programming, decomposition and column generation, constraint programming', serves: 'material · capacity' },
  { name: 'Metaheuristics', topics: 'ALNS, simulated annealing, iterated greedy, learned heuristics', serves: 'material · capacity' },
  { name: 'Machine learning', topics: 'forecasting under intermittent demand, uplift and causal effects, preference learning', serves: 'stock · decisions · economic' },
  { name: 'AI & ML engineering', topics: 'evaluation sets and LLM judges, agents with tools and tracing, retrieval, MLOps (versioned data, tracked runs, drift)', serves: 'AI systems' },
  { name: 'Decision science', topics: 'MCDM methods and their sensitivity, behavioural decision making', serves: 'decisions · human' },
  { name: 'Simulation', topics: 'discrete-event simulation, queueing, Monte Carlo for payback ranges', serves: 'capacity · economic' },
];

/** Reading notes I write myself. Empty until the first one is written; the section hides while empty. */
export const reading: { title: string; author: string; lane: Lane['key']; url?: string; when: string }[] = [];
