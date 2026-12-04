// src/components/About.tsx
// Home hero + direction. The tagline is mirrored in scripts/postbuild.js (home meta),
// public/index.html and docs/DESIGN.md (§ Positioning) — change them together.
import React from 'react';
import { Box, Typography, Button, Stack, Link as MuiLink } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';

export const TAGLINE = 'Optimisation and applied AI for small manufacturers, measured on their own data.';

const directions: { label: string; status: 'active' | 'next'; note: string }[] = [
  { label: 'Operations research & optimisation', status: 'active', note: 'cutting & packing, simulation, queueing, routing, metaheuristics' },
  { label: 'Applied AI engineering', status: 'active', note: 'forward-deployed: discovery, messy data, a system that passes an evaluation' },
  { label: 'Industrial engineering & digital efficiency', status: 'active', note: 'shop-floor problems, parametric CAD, fabrication files' },
  { label: 'Decision science / MCDM', status: 'next', note: 'AHP, TOPSIS, weights you can defend; part of the Lisbon research' },
  { label: 'ML & data engineering', status: 'next', note: 'forecasting, pipelines with quality gates, honest baselines' },
];

const About: React.FC = () => {
  const theme = useTheme();

  return (
    <Box sx={{ width: '100%', py: theme.spacing(4) }}>
      {/* Hero */}
      <Box sx={{ mb: theme.spacing(5) }}>
        <Typography
          variant="h3"
          component="h1"
          sx={{ fontWeight: 700, fontSize: { xs: '1.9rem', sm: '2.5rem' }, letterSpacing: '-0.02em', color: theme.palette.text.primary, mb: 1 }}
        >
          Yiğit Çelik
        </Typography>

        <Typography
          component="p"
          sx={{ color: theme.palette.text.primary, fontWeight: 500, mb: 3, fontSize: { xs: '1.1rem', sm: '1.25rem' }, lineHeight: 1.45, maxWidth: 620 }}
        >
          {TAGLINE}
        </Typography>

        <Typography variant="body1" sx={{ color: theme.palette.text.primary, lineHeight: 1.8, fontSize: { xs: '0.95rem', sm: '1rem' }, mb: 2 }}>
          I'm an industrial-engineering student (PAU, Türkiye) working on the questions small shops actually ask: how many sheets a
          job needs, when a second machine pays off, which spare parts to keep on the shelf, how far to trust a model. Today that work
          runs through sign making: 3D sign visualisation with fabrication files, a free{' '}
          <MuiLink href="/tools/sheet-nesting/" sx={{ color: theme.palette.primary.main }}>
            sheet-nesting tool
          </MuiLink>{' '}
          for sign and laser shops, and measured material &amp; quote audits.
        </Typography>

        <Typography variant="body1" sx={{ color: theme.palette.text.secondary, lineHeight: 1.8, fontSize: { xs: '0.95rem', sm: '1rem' }, mb: 4 }}>
          From February 2027 I'm in Lisbon for a research semester at FCT NOVA (optimisation, ML, decision science). Every result on
          this site comes with the number, how it was measured, and its limits.
        </Typography>

        <Stack direction="row" flexWrap="wrap" gap={1.25}>
          <Button variant="contained" href="/tools/sheet-nesting/">
            Try the nesting tool
          </Button>
          <Button variant="outlined" component={RouterLink} to="/#audit">
            Material &amp; quote audit
          </Button>
          <Button variant="text" component={RouterLink} to="/blog">
            Read the case studies
          </Button>
        </Stack>
      </Box>

      {/* Direction */}
      <Box>
        <Typography variant="overline" component="h2" sx={{ color: theme.palette.text.secondary, letterSpacing: 2, fontWeight: 700, mb: 1.5, display: 'block' }}>
          Direction
        </Typography>
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {directions.map(({ label, status, note }) => (
            <Box component="li" key={label} sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5 }}>
              <Box
                title={status === 'active' ? 'active now' : 'next'}
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  flexShrink: 0,
                  backgroundColor: status === 'active' ? theme.palette.primary.main : 'transparent',
                  border: `1.5px solid ${status === 'active' ? theme.palette.primary.main : theme.palette.text.secondary}`,
                }}
              />
              <Typography variant="body2" sx={{ color: theme.palette.text.primary, lineHeight: 1.6 }}>
                <Box component="span" sx={{ fontWeight: 600 }}>
                  {label}
                </Box>
                <Box component="span" sx={{ color: theme.palette.text.secondary }}>
                  {' '}
                  — {note}
                </Box>
              </Typography>
            </Box>
          ))}
        </Box>
        <Typography variant="caption" sx={{ display: 'block', mt: 1.5, color: theme.palette.text.secondary, fontFamily: 'monospace' }}>
          ● active now · ○ next · details on{' '}
          <MuiLink component={RouterLink} to="/now" sx={{ color: theme.palette.primary.main }}>
            /now
          </MuiLink>{' '}
          and{' '}
          <MuiLink component={RouterLink} to="/ideas" sx={{ color: theme.palette.primary.main }}>
            /ideas
          </MuiLink>
        </Typography>
      </Box>
    </Box>
  );
};

export default About;
