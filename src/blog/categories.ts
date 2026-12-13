// Blog categories. A post opts in with `category: <key>` in its front matter.
// Posts without a category still show under "All" (backward compatible).
export interface BlogCategory {
  key: string;
  label: string;
  description: string;
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  {
    key: 'engineering-case-studies',
    label: 'Engineering case studies',
    description: 'Applied work, measured: problem → approach → measured result → limits.',
  },
  {
    key: 'learning-notes',
    label: 'Learning notes',
    description: 'Theory intros with small simulations, written for the sake of learning.',
  },
  {
    key: '3d-cad',
    label: '3D & CAD work',
    description: 'Sign and product visualization: parametric CAD, fabrication files, renders.',
  },
  {
    key: 'essays',
    label: 'Essays & reading notes',
    description: 'Written by me, by hand, after reading or thinking something through. No AI drafting.',
  },
  {
    key: 'ideas-notes',
    label: 'Ideas & notes',
    description: 'Shorter notes, open questions and work in progress.',
  },
];

export const categoryLabel = (key?: string): string | undefined =>
  BLOG_CATEGORIES.find((c) => c.key === key)?.label;

// front-matter may give tags as a YAML list or a comma-separated string
export const normalizeTags = (tags: unknown): string[] => {
  if (Array.isArray(tags)) return tags.map(String).filter(Boolean);
  if (typeof tags === 'string') return tags.split(',').map((t) => t.trim()).filter(Boolean);
  return [];
};

export interface PostMeta {
  title?: string;
  uploadDate?: string;
  category?: string;
  tags?: string[] | string;
  summary?: string;
  /** real result image shown under the post header (render / chart of the post's data) */
  cover?: string;
  coverAlt?: string;
  ogImage?: string;
}
