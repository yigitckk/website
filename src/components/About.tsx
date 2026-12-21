// src/components/About.tsx
// /about: a short statement, the three pillars, then education / experience links. TAGLINE and HERO (the home hero)
// live here too; the tagline is mirrored in scripts/postbuild.js (home meta), public/index.html, src/components/Seo.tsx,
// scripts/og_images.py and docs/BRAND_STANDARD.md (§1 Positioning) — change them together.
import React from 'react';
import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Seo from './Seo';
import { Section, Row, Pillars } from './ListBits';
import { pillars } from '../data/build';

export const TAGLINE = 'AI engineering, ML engineering and agentic development, measured.';

/** Home hero: one headline, then two short lines (who I am and what I build; where I am). ≤ 50 words, no adjectives
 *  about myself. The three pillars follow as one muted line (rendered in src/pages/index.tsx). */
export const HERO = {
  headline: 'Building AI systems you can check',
  // DRAFT: owner to rewrite in own voice
  lines: [
    "I'm Yiğit Çelik. I build AI and ML systems and AI agents, and I measure them: evaluation sets, honest baselines, regression gates.",
    "I study industrial engineering; from February 2027 I'm doing research at NOVA FCT in Lisbon.",
  ],
};

// DRAFT: owner to rewrite in own voice
const STATEMENT = [
  'I build AI and ML systems and AI agents. Each project starts from a question and a metric, gets a small evaluation set and an honest baseline, and ends with a write-up that states its limits.',
  "I study industrial engineering. From February 2027 I'm doing research at NOVA FCT in Lisbon.",
];

const record: { to: string; title: string; sub: string }[] = [
  { to: '/education', title: 'Education', sub: 'Industrial Engineering & Management, Pamukkale University; exchange year at Białystok University of Technology.' },
  { to: '/experience', title: 'Experience', sub: 'Research scholar on a TÜBİTAK 1001 optimisation project, Oct 2024 – Feb 2025.' },
  { to: '/certifications', title: 'Certifications', sub: 'Courses and certificates, with links to the archive.' },
  { to: '/highlights', title: 'Highlights', sub: 'A sourced record of what I have shipped, written and studied.' },
  { to: 'https://github.com/yigitckk/aboutMe/blob/main/YiğitÇelikcv.pdf', title: 'CV (PDF)', sub: 'On GitHub.' },
];

const About: React.FC = () => {
  const theme = useTheme();

  return (
    <Box sx={{ width: '100%', py: theme.spacing(4) }}>
      <Seo
        title="About · Yiğit Çelik"
        description={`${TAGLINE} A short statement, what I work on (AI engineering, ML engineering, agentic development), education and experience.`}
        path="/about"
      />
      <Box sx={{ mb: { xs: 1, sm: 2 } }}>
        <Typography component="h1" sx={{ fontWeight: 600, fontSize: { xs: '1.6rem', sm: '2rem' }, letterSpacing: '-0.02em', mb: 1.5 }}>
          About
        </Typography>
        {STATEMENT.map((p) => (
          <Typography key={p.slice(0, 24)} sx={{ color: theme.palette.text.primary, lineHeight: 1.6, fontSize: { xs: '1rem', sm: '1.0625rem' }, maxWidth: 680, mb: 1.5 }}>
            {p}
          </Typography>
        ))}
      </Box>

      <Section id="work" title="What I work on">
        <Pillars pillars={pillars} />
      </Section>

      <Section id="record" title="Education and experience">
        <Box component="ul" sx={{ p: 0, m: 0 }}>
          {record.map((r) => (
            <Row key={r.to} to={r.to} title={r.title} sub={r.sub} />
          ))}
        </Box>
      </Section>
    </Box>
  );
};

export default About;
