// src/data/tools.ts — the free static tools under public/tools/<slug>/, as product cards (/tools, home).
// Every number must match the tool page caption and the linked study (docs/BRAND_STANDARD.md §2).
export interface Tool {
  slug: string;
  name: string;
  url: string;
  /** one-line value proposition */
  pitch: string;
  /** who it is for, one sentence */
  who: string;
  /** the measured result behind it */
  proof: string;
  /** what the visitor gets out, in their words */
  gives: string[];
  /** how the tool tells you whether the answer is optimal */
  quality: string;
  cover: string;
  coverAlt: string;
  study: { label: string; url: string };
  project: string;
  /** public repo with the benchmark / engine reference */
  repo: string;
}

export const tools: Tool[] = [
  {
    slug: 'sheet-nesting',
    name: 'Sheet Nesting',
    url: '/tools/sheet-nesting/',
    pitch: 'Fewer acrylic and ACM sheets for the same letters: DXF in, true-shape nested sheets and a cut-ready DXF out.',
    who: 'Sign makers, laser and CNC-router shops cutting letters, logos and panels from full sheets.',
    proof: '109 real letter faces: 4 sheets laid out by hand, 2 nested (£291 → £146 of acrylic).',
    gives: ['nested sheets with utilisation and material cost', 'one DXF per sheet (R12, mm), SVG and PNG', 'a label: optimal, within 1 sheet, or heuristic'],
    quality: 'Compares the sheet count with the area floor, which no layout can beat.',
    cover: '/images/projects/sheet-nesting-tool/cover.webp',
    coverAlt: "The tool's sample file, 60 letter parts on 2440 × 1220 mm sheets: rows of bounding boxes need 3 sheets, the tool's nest needs 2.",
    study: { label: 'Nesting study', url: '/blog/nesting-letter-parts-heuristic-vs-or-tools' },
    project: 'sheet-nesting-tool',
    repo: 'https://github.com/yigitckk/letter-nesting',
  },
  {
    slug: 'cut-list',
    name: 'Cut List Optimiser',
    url: '/tools/cut-list/',
    pitch: 'Buy fewer bars and know when to stop looking: a cut pattern for every bar, and proof of how close the plan is to the best possible.',
    who: 'Sign shops and fabricators cutting raceway, extrusion, steel tube, flat bar, timber or pipe from stock lengths.',
    proof: '107 letter-return strips: first-fit decreasing needs 45, the tool 44, which is the lower bound.',
    gives: ['cut patterns per bar, waste, cost and kept offcuts', 'a printable cut sheet, bars CSV and cuts CSV', 'a label: optimal, within 1 bar, or heuristic'],
    quality: 'Compares the plan with a linear-programming lower bound; a 0 % gap proves it optimal.',
    cover: '/images/projects/cut-list-tool/cover.webp',
    coverAlt: '107 letter-return strips on 2440 mm stock: first-fit decreasing needs 45 strips, the tool 44, equal to the lower bound.',
    study: { label: 'Cutting-stock study', url: '/blog/cutting-stock-ffd-vs-column-generation' },
    project: 'cut-list-tool',
    repo: 'https://github.com/yigitckk/cut-stock-1d',
  },
];
