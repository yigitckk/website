// src/pages/ProjectsPage.tsx
import React from 'react';
import { Box, Typography, Link as MuiLink } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import Projects from '../components/Projects';
import Seo from '../components/Seo';
import { projects, SITE_URL } from '../data/projects';

const ProjectsPage: React.FC = () => {
  const theme = useTheme();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Projects — Yiğit Çelik',
    url: `${SITE_URL}/projects`,
    hasPart: projects.map((p) => ({ '@type': 'CreativeWork', name: p.title, url: `${SITE_URL}/projects/${p.slug}` })),
  };
  return (
    <Box sx={{ py: theme.spacing(4) }}>
      <Seo
        title="Projects — Yiğit Çelik"
        description="Optimisation & decision science, 3D sign design & parametric CAD, product visualisation and backend projects by Yiğit Çelik — each with the problem, the approach and a measured result."
        image="/images/og/projects.png"
        path="/projects"
        jsonLd={jsonLd}
      />
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700, fontSize: { xs: '1.6rem', sm: '2rem' }, mb: 1 }}>
        Projects
      </Typography>
      <Typography variant="body1" sx={{ color: theme.palette.text.secondary, mb: 3 }}>
        Optimisation &amp; decision science, 3D sign design and parametric CAD, product visualisation, and the backend projects I
        started with. Each has a write-up of the problem, the approach and the measured result. Longer studies are under{' '}
        <MuiLink component={RouterLink} to="/blog" sx={{ color: theme.palette.primary.main }}>
          Writing
        </MuiLink>
        .
      </Typography>
      <Projects />
    </Box>
  );
};

export default ProjectsPage;
