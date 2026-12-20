// src/pages/ProjectsPage.tsx — /projects, "Things I have built". Since the 2026-12-20 pruning (docs/BRAND_STANDARD.md §1)
// the list holds five AI / ML / agent projects, so there is no search box and no filter pills: the count on the right
// of the list label, then a 2-column card grid (1 on mobile). Data: src/data/build.ts; card spec: BRAND_STANDARD §6.
import React from 'react';
import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Seo from '../components/Seo';
import { WorkGrid } from '../components/ListBits';
import { SITE_URL } from '../data/projects';
import { work } from '../data/build';

const DESCRIPTION =
  'Things Yiğit Çelik has built in AI engineering, ML engineering and agentic development: a RAG ablation, an LLM drafter checked against hand labels, a regression-gate package, an API agents pay per call and a drawing-to-CAD checker.';

const ProjectsPage: React.FC = () => {
  const theme = useTheme();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Projects — Yiğit Çelik',
    url: `${SITE_URL}/projects`,
    hasPart: work.map((w) => ({ '@type': 'CreativeWork', name: w.title, url: w.url.startsWith('http') ? w.url : `${SITE_URL}${w.url}` })),
  };

  return (
    <Box sx={{ py: theme.spacing(4) }}>
      <Seo title="Projects — Yiğit Çelik" description={DESCRIPTION} image="/images/og/projects.png" path="/projects" jsonLd={jsonLd} />
      <Typography component="h1" sx={{ fontWeight: 600, fontSize: { xs: '1.6rem', sm: '2rem' }, letterSpacing: '-0.02em', mb: 0.75 }}>
        Things I have built
      </Typography>
      <Typography sx={{ color: theme.palette.text.secondary, fontSize: '0.95rem', lineHeight: 1.7, mb: 3.5 }}>
        AI engineering, ML engineering and agent work. Each one links to a write-up, a project page or the code.
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mb: 2.5 }}>
        <Typography component="h2" sx={{ fontSize: '1rem', fontWeight: 500 }}>
          All projects
        </Typography>
        <Typography component="span" sx={{ fontSize: '0.85rem', color: theme.palette.text.secondary, fontVariantNumeric: 'tabular-nums' }}>
          {work.length}
        </Typography>
      </Box>

      <WorkGrid items={work} />
    </Box>
  );
};

export default ProjectsPage;
