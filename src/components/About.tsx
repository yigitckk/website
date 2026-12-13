// src/components/About.tsx
// /about: "How I work" + focus areas. TAGLINE and HERO (the home hero) live here too; the tagline is mirrored in
// scripts/postbuild.js (home meta), public/index.html, src/components/Seo.tsx, scripts/og_images.py and
// docs/BRAND_STANDARD.md (§1 Positioning) — change them together.
import React from 'react';
import { Box, Typography, Link as MuiLink } from '@mui/material';
import Seo from './Seo';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { STATEMENT, lanes } from '../data/agenda';

export const TAGLINE = 'Applied AI and ML: forecasting, optimisation and AI agent systems, measured on real data.';

/** Home hero: a headline that says what I build and what is different about it, then who I am in two sentences. */
export const HERO = {
  headline: 'Building AI systems you can check',
  intro:
    "I'm Yiğit Çelik. I study industrial engineering and build applied AI and ML: forecasting models, optimisation, and lately AI agent systems, each tested against an honest baseline or an evaluation set.",
  more: 'My first public work came from manufacturing; I ship small free tools along the way, and from February 2027 I do research at NOVA FCT in Lisbon.',
};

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
  { label: 'Applied AI & ML engineering', status: 'active', note: 'forecasting under intermittent demand, retrieval (RAG) with ablations, LLM tools gated by an evaluation set and an LLM judge checked against human labels' },
  { label: 'AI agent systems', status: 'active', note: 'agents with tools, evaluation and tracing; agents that hand the maths to a solver; decision tools other agents can call and pay for (testnet)' },
  { label: 'Operations decisions', status: 'active', note: 'cutting, scheduling, stock and capacity; manufacturing is where my first public work came from, not a limit' },
  { label: 'Optimisation and simulation (the toolbox)', status: 'active', note: 'LP/MILP, CP-SAT, column generation, metaheuristics, discrete-event simulation' },
  { label: 'Decision science / MCDM', status: 'active', note: 'TOPSIS, AHP, VIKOR, with the weights and their sensitivity in the open' },
  { label: 'ML engineering (MLOps)', status: 'next', note: 'pipelines with tests, versioned data, deployment and drift monitoring around a forecasting model' },
  { label: 'Preference learning & behavioural decisions', status: 'next', note: 'learning criteria weights from the choices people actually make; gamification as a way to collect those choices' },
  { label: 'R&D', status: 'next', note: 'research term at NOVA FCT from February 2027, on real shop data' },
];

const About: React.FC = () => {
  const theme = useTheme();
  const label = { color: theme.palette.text.secondary, letterSpacing: 2, fontWeight: 700, mb: 1.5, display: 'block' } as const;

  return (
    <Box sx={{ width: '100%', py: theme.spacing(4) }}>
      <Seo
        title="About — how I work · Yiğit Çelik"
        description="Who I am in two paragraphs, the five lanes my work sits in (academic, operational, technology & systems, economic, human & cultural), the five steps every project follows, and my focus areas."
        path="/about"
      />
      <Box sx={{ mb: theme.spacing(5) }}>
        <Typography component="h1" sx={{ fontWeight: 600, fontSize: { xs: '1.6rem', sm: '2rem' }, letterSpacing: '-0.02em', mb: 1.5 }}>
          About
        </Typography>
        {STATEMENT.map((p) => (
          <Typography key={p.slice(0, 24)} sx={{ color: theme.palette.text.primary, lineHeight: 1.8, fontSize: { xs: '0.95rem', sm: '1rem' }, maxWidth: 640, mb: 1.5 }}>
            {p}
          </Typography>
        ))}
      </Box>

      {/* Where my work sits */}
      <Box component="section" id="lanes" sx={{ mb: theme.spacing(6), scrollMarginTop: '88px' }}>
        <Typography variant="overline" component="h2" sx={label}>
          Where my work sits
        </Typography>
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
          {lanes.map((l) => (
            <Box component="li" key={l.key} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '170px 1fr' }, gap: { xs: 0.25, sm: 2 }, py: 1, borderTop: `1px solid ${theme.palette.divider}` }}>
              <MuiLink component={RouterLink} to={`/agenda#${l.key}`} underline="hover" sx={{ fontWeight: 700, fontSize: '0.95rem', color: theme.palette.text.primary }}>
                {l.name}
              </MuiLink>
              <Typography variant="body2" sx={{ color: theme.palette.text.secondary, lineHeight: 1.7 }}>
                {l.line}
              </Typography>
            </Box>
          ))}
        </Box>
        <Typography variant="caption" sx={{ display: 'block', mt: 1.5, color: theme.palette.text.secondary, fontFamily: 'monospace' }}>
          the problems: <MuiLink component={RouterLink} to="/direction" sx={{ color: theme.palette.primary.main }}>/direction</MuiLink> · the plan, by lane:{' '}
          <MuiLink component={RouterLink} to="/agenda" sx={{ color: theme.palette.primary.main }}>/agenda</MuiLink>
        </Typography>
      </Box>

      {/* How I work */}
      <Box component="section" id="how-i-work" sx={{ mb: theme.spacing(6), scrollMarginTop: '88px' }}>
        <Typography variant="overline" component="h2" sx={label}>
          How I work: the five steps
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
