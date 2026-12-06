// src/components/About.tsx
// Home hero + "How I work" + focus areas. The tagline is mirrored in scripts/postbuild.js (home meta),
// public/index.html, scripts/og_images.py and docs/BRAND_STANDARD.md (§ Positioning) — change them together.
import React from 'react';
import { Box, Typography, Button, Stack, Link as MuiLink } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';

export const TAGLINE = 'Optimisation, applied AI and decision systems for operations, measured on real data.';

/** Inline link: SPA routes go through the router; static /tools/ and /demos/ pages need a plain <a>. */
const L: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => {
  const theme = useTheme();
  const sx = { color: theme.palette.primary.main };
  return to.startsWith('/tools/') || to.startsWith('/demos/') ? (
    <MuiLink href={to} sx={sx}>
      {children}
    </MuiLink>
  ) : (
    <MuiLink component={RouterLink} to={to} sx={sx}>
      {children}
    </MuiLink>
  );
};

/* How I work: each step points at a real piece of work on this site that shows it. */
const steps: { title: string; body: React.ReactNode }[] = [
  {
    title: 'Problem',
    body: (
      <>
        Start from a decision someone has to make about a real process: how many sheets to buy, whether to lease a second machine,
        which spare parts to keep on the shelf.
      </>
    ),
  },
  {
    title: 'Discovery',
    body: (
      <>
        Talk to the people who run it and look at their own files before choosing a method. The data often decides the model: the
        median letter fills only 56% of its bounding box, so a{' '}
        <L to="/blog/nesting-letter-parts-heuristic-vs-or-tools">rectangle model was the wrong one</L>.
      </>
    ),
  },
  {
    title: 'Model',
    body: (
      <>
        The simplest model that answers the question, next to an honest baseline: a heuristic against CP-SAT, a{' '}
        <L to="/blog/discrete-event-simulation-second-machine">SimPy simulation</L> against the queueing formula, per-part method
        selection against an <L to="/blog/forecasting-a-part-that-moves-twice-a-year">ERP-style average</L>.
      </>
    ),
  },
  {
    title: 'Measured result',
    body: (
      <>
        A number, how it was measured, and where it stops holding. Every measured write-up ends with its limits, and the browser
        simulations are checked against their Python reference.
      </>
    ),
  },
  {
    title: 'Tool',
    body: (
      <>
        If a result is useful more than once, it becomes something people can use without me. The free{' '}
        <L to="/tools/sheet-nesting/">sheet-nesting</L> and <L to="/tools/cut-list/">cut-list</L> tools came out of the nesting and
        cutting-stock studies and run entirely in the browser.
      </>
    ),
  },
];

const focus: { label: string; status: 'active' | 'next'; note: string }[] = [
  { label: 'Operations research & optimisation', status: 'active', note: 'cutting & packing, scheduling, routing, simulation, metaheuristics' },
  { label: 'Applied AI engineering (forward-deployed)', status: 'active', note: 'discovery with the people doing the work, messy data, a system that passes an evaluation' },
  { label: 'Industrial engineering', status: 'active', note: 'capacity, shop-floor problems, parametric CAD and fabrication files' },
  { label: 'Decision science / MCDM', status: 'active', note: 'TOPSIS, AHP, VIKOR, with the weights and their sensitivity in the open' },
  { label: 'Data & ML engineering', status: 'next', note: 'forecasting, pipelines with quality gates, honest baselines' },
  { label: 'R&D', status: 'next', note: 'research semester at FCT NOVA from February 2027: cutting & packing on real shop data' },
];

const About: React.FC = () => {
  const theme = useTheme();
  const label = { color: theme.palette.text.secondary, letterSpacing: 2, fontWeight: 700, mb: 1.5, display: 'block' } as const;

  return (
    <Box sx={{ width: '100%', py: theme.spacing(4) }}>
      {/* Hero */}
      <Box sx={{ mb: theme.spacing(6) }}>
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
          I'm an industrial-engineering student (PAU, Türkiye) who builds measured software for operations decisions: nesting and
          cutting stock, queueing and simulation, forecasting audits and multi-criteria selection, plus the LLM tooling around them.
          Each project starts from a real process and its data, states a baseline, and reports what changed and where it breaks.
        </Typography>

        <Typography variant="body1" sx={{ color: theme.palette.text.secondary, lineHeight: 1.8, fontSize: { xs: '0.95rem', sm: '1rem' }, mb: 4 }}>
          My first public work came from sign and laser shops: free <L to="/tools/sheet-nesting/">sheet-nesting</L> and{' '}
          <L to="/tools/cut-list/">cut-list</L> tools, measured material &amp; quote audits, and 3D sign mockups with fabrication files. From February 2027 I'm doing optimisation, ML and
          decision-science research at FCT NOVA in Lisbon, and I'm open to forward-deployed, applied-AI, optimisation and data roles on operations problems,
          from a single workshop to platform-scale logistics, retail, fintech and manufacturing.
        </Typography>

        <Stack direction="row" flexWrap="wrap" gap={1.25}>
          <Button variant="contained" component={RouterLink} to="/tools">
            Try the free tools
          </Button>
          <Button variant="outlined" component={RouterLink} to="/#audit">
            Material &amp; quote audit
          </Button>
          <Button variant="text" component={RouterLink} to="/blog">
            Read the case studies
          </Button>
        </Stack>
      </Box>

      {/* How I work */}
      <Box component="section" id="how-i-work" sx={{ mb: theme.spacing(6), scrollMarginTop: '88px' }}>
        <Typography variant="overline" component="h2" sx={label}>
          How I work
        </Typography>
        <Box
          component="ol"
          sx={{
            listStyle: 'none',
            p: 0,
            m: 0,
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 2,
            backgroundColor: theme.palette.background.paper,
            overflow: 'hidden',
          }}
        >
          {steps.map((s, i) => (
            <Box
              component="li"
              key={s.title}
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '170px 1fr' },
                gap: { xs: 0.25, sm: 2 },
                p: 2,
                borderTop: i === 0 ? 'none' : `1px solid ${theme.palette.divider}`,
              }}
            >
              <Typography component="h3" sx={{ fontWeight: 700, fontSize: '0.95rem' }}>
                <Box component="span" sx={{ fontFamily: 'monospace', color: theme.palette.text.secondary, mr: 1, fontWeight: 400 }}>
                  {i + 1}
                </Box>
                {s.title}
              </Typography>
              <Typography variant="body2" sx={{ color: theme.palette.text.secondary, lineHeight: 1.7 }}>
                {s.body}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Focus areas */}
      <Box component="section" id="focus">
        <Typography variant="overline" component="h2" sx={label}>
          Focus areas
        </Typography>
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {focus.map(({ label: name, status, note }) => (
            <Box component="li" key={name} sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5 }}>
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
                  {name}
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
