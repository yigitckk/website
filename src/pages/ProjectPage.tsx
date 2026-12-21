// src/pages/ProjectPage.tsx — blog-style detail page for one project. Reading column ≤ 720 px, body 17 px / 1.6,
// one sans; a "Project site →" link appears first when `site` is set (per-project microsites are built separately).
import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Box, Typography, Button, Chip, Stack, Link as MuiLink } from '@mui/material';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import GitHubIcon from '@mui/icons-material/GitHub';
import LaunchIcon from '@mui/icons-material/Launch';
import Seo from '../components/Seo';
import { WorkGrid } from '../components/ListBits';
import { work } from '../data/build';
import { getProject, getCategory, projects, SITE_URL, Project } from '../data/projects';

const SECTION_TITLES: [keyof Project['sections'], string][] = [
  ['problem', 'Problem'],
  ['approach', 'Approach'],
  ['result', 'Result'],
];

const ProjectPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const theme = useTheme();
  const project = getProject(slug);

  if (!project) {
    return (
      <Box sx={{ py: theme.spacing(8), textAlign: 'center' }}>
        <Seo title="Project not found — yigitc.tech" description="This project does not exist." path={`/projects/${slug ?? ''}`} />
        <Typography sx={{ color: theme.palette.text.secondary }}>Project not found.</Typography>
        <Button component={RouterLink} to="/projects" sx={{ mt: 2 }} variant="outlined">
          ← All projects
        </Button>
      </Box>
    );
  }

  const cat = getCategory(project.category);
  const isCode = project.links.some((l) => l.url.includes('github.com'));
  const url = `${SITE_URL}/projects/${project.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': isCode ? 'SoftwareSourceCode' : 'CreativeWork',
    name: project.title,
    headline: project.title,
    description: project.summary,
    url,
    image: `${SITE_URL}${project.ogImage || project.cover}`,
    keywords: project.tags.join(', '),
    genre: cat?.label,
    ...(project.date ? { dateCreated: project.date } : {}),
    author: { '@type': 'Person', name: 'Yiğit Çelik', url: SITE_URL },
    ...(isCode ? { codeRepository: project.links.find((l) => l.url.includes('github.com'))?.url } : {}),
  };

  const gallery = project.gallery.filter((g) => g.src !== project.cover);
  const related = projects
    .filter((p) => p.category === project.category && p.slug !== project.slug)
    .map((p) => work.find((w) => w.key === p.slug))
    .filter((w): w is NonNullable<typeof w> => Boolean(w))
    .slice(0, 2);

  const mdSx = {
    color: theme.palette.text.primary,
    lineHeight: 1.6,
    fontSize: { xs: '1rem', sm: '1.0625rem' },
    maxWidth: 680,
    '& p': { mb: 1.75 },
    '& ul, & ol': { pl: 3, mb: 1.5 },
    '& li': { mb: 0.5 },
    '& strong': { color: theme.palette.text.primary },
    '& code': {
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
      fontSize: '0.875em',
      px: 0.5,
      borderRadius: 0.5,
      backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
    },
    '& blockquote': {
      borderLeft: `3px solid ${theme.palette.primary.main}`,
      pl: 2,
      my: 2,
      color: theme.palette.text.secondary,
    },
    '& a': { color: theme.palette.primary.main },
  } as const;

  return (
    <Box component="article" sx={{ width: '100%', py: theme.spacing(4) }}>
      <Seo
        title={`${project.title} — Yiğit Çelik`}
        description={project.summary}
        path={`/projects/${project.slug}`}
        image={project.ogImage || project.cover}
        type="article"
        jsonLd={jsonLd}
      />

      <Button
        component={RouterLink}
        to={cat ? `/projects?category=${cat.slug}` : '/projects'}
        size="small"
        sx={{ mb: 3, px: 0, minWidth: 0, color: theme.palette.text.secondary, fontWeight: 400, fontSize: '0.875rem', '&:hover': { color: theme.palette.text.primary, backgroundColor: 'transparent' } }}
      >
        ← {cat ? cat.label : 'All projects'}
      </Button>

      {/* Hero */}
      <Box
        component="img"
        src={project.cover}
        alt={project.coverAlt}
        fetchPriority="high"
        sx={{
          width: '100%',
          display: 'block',
          borderRadius: 2,
          border: `1px solid ${theme.palette.divider}`,
          mb: 3,
          maxHeight: 460,
          objectFit: 'cover',
          backgroundColor: '#0d0f14',
        }}
      />

      <Typography sx={{ color: theme.palette.text.secondary, fontSize: '0.875rem', fontVariantNumeric: 'tabular-nums' }}>
        {cat?.label}
        {project.status ? ` · ${project.status}` : ''}
        {project.date ? ` · ${project.date.replace(/-/g, '.')}` : ''}
      </Typography>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 600, fontSize: { xs: '1.625rem', sm: '2rem' }, lineHeight: 1.25, letterSpacing: '-0.015em', mt: 1, mb: 1.5 }}>
        {project.title}
      </Typography>
      <Typography variant="body1" sx={{ color: theme.palette.text.secondary, mb: 2.5, fontSize: { xs: '1.0625rem', sm: '1.125rem' }, lineHeight: 1.6, maxWidth: 680 }}>
        {project.summary}
      </Typography>

      <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mb: 2.5 }}>
        {project.tags.map((tag) => (
          <Chip
            key={tag}
            label={tag}
            size="small"
            sx={{ backgroundColor: 'transparent', border: `1px solid ${theme.palette.divider}`, color: theme.palette.text.secondary, fontSize: '0.72rem', height: 24 }}
          />
        ))}
      </Stack>

      {(project.site || project.links.length > 0) && (
        <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mb: 4 }}>
          {/* Placeholder: the project's own microsite. `site` is unset for every project for now. */}
          {project.site && (
            <Button href={project.site} target="_blank" rel="noopener" variant="contained" size="small" disableElevation>
              Project site →
            </Button>
          )}
          {project.links.map((l) => {
            const external = l.url.startsWith('http') || l.url.startsWith('/demos/') || l.url.startsWith('/files/') || /\.pdf$/i.test(l.url);
            const icon = l.url.includes('github.com') ? <GitHubIcon sx={{ fontSize: 16 }} /> : <LaunchIcon sx={{ fontSize: 16 }} />;
            return external ? (
              <Button key={l.url} href={l.url} {...(l.url.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})} variant="outlined" size="small" startIcon={icon}>
                {l.label}
              </Button>
            ) : (
              <Button key={l.url} component={RouterLink} to={l.url} variant="outlined" size="small" startIcon={icon}>
                {l.label}
              </Button>
            );
          })}
        </Stack>
      )}

      {SECTION_TITLES.map(([key, label]) => (
        <Box component="section" key={key} sx={{ mb: 4 }}>
          <Typography component="h2" sx={{ color: theme.palette.text.primary, fontSize: '1.125rem', fontWeight: 600, mb: 1 }}>
            {label}
          </Typography>
          <Box sx={mdSx}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{project.sections[key]}</ReactMarkdown>
          </Box>
        </Box>
      ))}

      {gallery.length > 0 && (
        <Box component="section" sx={{ mb: 5 }}>
          <Typography component="h2" sx={{ color: theme.palette.text.primary, fontSize: '1.125rem', fontWeight: 600, mb: 1.5 }}>
            Gallery
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: gallery.length > 1 ? '1fr 1fr' : '1fr' }, gap: 2 }}>
            {gallery.map((g) => (
              <Box component="figure" key={g.src} sx={{ m: 0 }}>
                <MuiLink href={g.src} target="_blank" rel="noopener">
                  <Box
                    component="img"
                    src={g.src}
                    alt={g.alt}
                    loading="lazy"
                    decoding="async"
                    sx={{ width: '100%', display: 'block', borderRadius: 1.5, border: `1px solid ${theme.palette.divider}`, maxHeight: 520, objectFit: 'contain', backgroundColor: '#0d0f14' }}
                  />
                </MuiLink>
                {g.caption && (
                  <Typography component="figcaption" variant="caption" sx={{ color: theme.palette.text.secondary, display: 'block', mt: 0.75 }}>
                    {g.caption}
                  </Typography>
                )}
              </Box>
            ))}
          </Box>
        </Box>
      )}

      <Typography sx={{ color: theme.palette.text.secondary, fontSize: '1rem', mb: 5 }}>
        A similar problem in your team?{' '}
        <MuiLink href="mailto:yigitcelik798@gmail.com" sx={{ color: theme.palette.primary.main }}>
          Email me
        </MuiLink>{' '}
        with the files or a short description.
      </Typography>

      {related.length > 0 && (
        <Box component="section" sx={{ borderTop: `1px solid ${theme.palette.divider}`, pt: 4 }}>
          <Typography component="h2" sx={{ color: theme.palette.text.primary, fontSize: '1.125rem', fontWeight: 600, mb: 1.5 }}>
            More in {cat?.label}
          </Typography>
          <WorkGrid items={related} />
        </Box>
      )}
    </Box>
  );
};

export default ProjectPage;
