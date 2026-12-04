// src/pages/NowPage.tsx
// Content lives in src/data/now.json — edit that file (and bump "updated") to refresh the page.
import React from 'react';
import { Box, Typography, Button, Chip, Stack, Link as MuiLink } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import Seo from '../components/Seo';
import now from '../data/now.json';

const CONTACT_EMAIL = 'yigitcelik798@gmail.com';

interface NowItem {
  title: string;
  text?: string;
  list?: string[];
  links?: { label: string; url: string }[];
}

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const theme = useTheme();
  return (
    <Typography
      variant="overline"
      component="h2"
      sx={{ color: theme.palette.text.secondary, letterSpacing: 2, fontWeight: 700, display: 'block', mb: 1.5 }}
    >
      {children}
    </Typography>
  );
};

/** Internal link: SPA routes go through the router; static /tools/ and /demos/ pages need a plain <a>. */
export const PageLink: React.FC<{ url: string; label: string }> = ({ url, label }) => {
  const theme = useTheme();
  const sx = { fontSize: '0.8rem', fontFamily: 'monospace', color: theme.palette.primary.main };
  const plain = !url.startsWith('/') || url.startsWith('/tools/') || url.startsWith('/demos/');
  return plain ? (
    <MuiLink href={url} sx={sx}>
      {label} →
    </MuiLink>
  ) : (
    <MuiLink component={RouterLink} to={url} sx={sx}>
      {label} →
    </MuiLink>
  );
};

const NowPage: React.FC = () => {
  const theme = useTheme();
  const items = now.now as NowItem[];
  const card = {
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.background.paper,
    borderRadius: 2,
    p: 2,
  };

  return (
    <Box sx={{ py: theme.spacing(4) }}>
      <Seo
        title="Now — Yiğit Çelik"
        description="What Yiğit Çelik is working on now: launching a free sheet-nesting tool, measured material & quote audits for sign shops, a weekly optimisation / applied-AI project ladder, and a research semester in Lisbon."
        path="/now"
        image="/images/og/now.png"
      />

      <Typography variant="h4" component="h1" sx={{ fontWeight: 700, fontSize: { xs: '1.6rem', sm: '2rem' }, mb: 0.5 }}>
        Now
      </Typography>
      <Typography sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: theme.palette.primary.main, mb: 2 }}>
        Last updated: {formatDate(now.updated)} · {now.season}
      </Typography>
      <Typography variant="body1" sx={{ color: theme.palette.text.secondary, lineHeight: 1.7, mb: 5 }}>
        {now.intro}
      </Typography>

      {/* Now */}
      <Box component="section" sx={{ mb: 6 }}>
        <SectionLabel>This season</SectionLabel>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {items.map((it) => (
            <Box key={it.title} sx={{ pl: 2, borderLeft: `2px solid ${theme.palette.primary.main}` }}>
              <Typography component="h3" sx={{ fontWeight: 700, fontSize: '1rem', mb: 0.5 }}>
                {it.title}
              </Typography>
              {it.text && (
                <Typography variant="body2" sx={{ color: theme.palette.text.secondary, lineHeight: 1.75 }}>
                  {it.text}
                </Typography>
              )}
              {it.list && (
                <Box component="ol" sx={{ pl: 2.5, m: 0, color: theme.palette.text.secondary }}>
                  {it.list.map((li) => (
                    <Typography key={li} component="li" variant="body2" sx={{ lineHeight: 1.75, mb: 0.25 }}>
                      {li}
                    </Typography>
                  ))}
                </Box>
              )}
              {it.links && (
                <Stack direction="row" flexWrap="wrap" columnGap={2} rowGap={0.5} sx={{ mt: 1 }}>
                  {it.links.map((l) => (
                    <PageLink key={l.url} url={l.url} label={l.label} />
                  ))}
                </Stack>
              )}
            </Box>
          ))}
        </Box>
      </Box>

      {/* Services */}
      <Box component="section" sx={{ mb: 6 }}>
        <SectionLabel>Services</SectionLabel>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mb: 2.5 }}>
          {now.services.map((s) => (
            <Box key={s.title} sx={card}>
              <Typography component="h3" sx={{ fontWeight: 700, fontSize: '0.95rem', mb: 0.75 }}>
                {s.title}
              </Typography>
              <Typography variant="body2" sx={{ color: theme.palette.text.secondary, lineHeight: 1.65, fontSize: '0.83rem' }}>
                {s.text}
              </Typography>
              {s.link && (
                <Box sx={{ mt: 1 }}>
                  <PageLink url={s.link.url} label={s.link.label} />
                </Box>
              )}
            </Box>
          ))}
        </Box>
        <Box
          sx={{
            ...card,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 1.5,
            borderColor: theme.palette.primary.main,
          }}
        >
          <Typography variant="body2" sx={{ color: theme.palette.text.primary, lineHeight: 1.6 }}>
            Have cut files to audit, a sign to visualise or a workflow to automate? Send a DXF, a photo or the dimensions and I'll reply with how I'd approach it.
          </Typography>
          <Button variant="contained" href={`mailto:${CONTACT_EMAIL}?subject=Project%20inquiry`} sx={{ flexShrink: 0 }}>
            Email me
          </Button>
        </Box>
        <Typography sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: theme.palette.text.secondary, mt: 1 }}>
          {CONTACT_EMAIL} · examples in{' '}
          <MuiLink component={RouterLink} to="/projects" sx={{ color: theme.palette.primary.main }}>
            projects
          </MuiLink>
        </Typography>
      </Box>

      {/* Interests */}
      <Box component="section" sx={{ mb: 6 }}>
        <SectionLabel>Interests</SectionLabel>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {now.interests.map((i) => (
            <Box key={i.title} sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 0.25, sm: 2 } }}>
              <Chip
                label={i.title}
                size="small"
                sx={{
                  alignSelf: 'flex-start',
                  minWidth: { sm: 170 },
                  justifyContent: 'flex-start',
                  backgroundColor: theme.palette.background.paper,
                  border: `1px solid ${theme.palette.divider}`,
                  color: theme.palette.text.primary,
                  fontWeight: 500,
                }}
              />
              <Typography variant="body2" sx={{ color: theme.palette.text.secondary, lineHeight: 1.7 }}>
                {i.text}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Next */}
      <Box component="section" sx={{ mb: 4 }}>
        <SectionLabel>Next</SectionLabel>
        <Typography variant="body1" sx={{ color: theme.palette.text.primary, lineHeight: 1.75 }}>
          {now.next}
        </Typography>
      </Box>

      <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
        Longer-range ideas and directions live on{' '}
        <MuiLink component={RouterLink} to="/ideas" sx={{ color: theme.palette.primary.main }}>
          /ideas
        </MuiLink>
        . This page follows the{' '}
        <MuiLink href="https://nownownow.com/about" target="_blank" rel="noopener" sx={{ color: theme.palette.primary.main }}>
          /now page
        </MuiLink>{' '}
        convention.
      </Typography>
    </Box>
  );
};

export default NowPage;
