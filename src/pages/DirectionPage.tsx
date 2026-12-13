// src/pages/DirectionPage.tsx — /direction: problems I work on → techniques → shipped work → research question → next.
// Content lives in src/data/direction.ts. Rows, not cards; one accent per view (BRAND_STANDARD §4–6).
import React from 'react';
import { Box, Typography, Chip, Link as MuiLink, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import Seo from '../components/Seo';
import { CONTACT_EMAIL } from '../components/Contact';
import { families, pathSteps, DIRECTION_INTRO, DIRECTION_UPDATED, Status } from '../data/direction';

const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const StatusChip: React.FC<{ status: Status }> = ({ status }) => {
  const theme = useTheme();
  const c = { exploring: theme.palette.text.secondary, building: theme.palette.secondary.main, shipped: theme.palette.primary.main }[status];
  return (
    <Chip label={status} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.66rem', fontFamily: mono, fontWeight: 600, color: c, borderColor: c, flexShrink: 0 }} />
  );
};

const AnyLink: React.FC<{ to: string; children: React.ReactNode; sx?: object }> = ({ to, children, sx }) => {
  if (to.startsWith('http')) return <MuiLink href={to} target="_blank" rel="noopener noreferrer" sx={sx}>{children}</MuiLink>;
  if (to.startsWith('/tools/') || to.startsWith('/demos/') || to.includes('#')) return <MuiLink href={to} sx={sx}>{children}</MuiLink>;
  return <MuiLink component={RouterLink} to={to} sx={sx}>{children}</MuiLink>;
};

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const theme = useTheme();
  return (
    <Typography component="h3" sx={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: theme.palette.text.secondary, mt: 2, mb: 0.75 }}>
      {children}
    </Typography>
  );
};

const DirectionPage: React.FC = () => {
  const theme = useTheme();
  const muted = theme.palette.text.secondary;
  const updated = new Date(`${DIRECTION_UPDATED}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <Box sx={{ maxWidth: 720, mx: 'auto' }}>
      <Seo
        title="Direction — the operational problems I work on · Yiğit Çelik"
        description="Five problem families: material, capacity and time, stock, multi-criteria decisions and checkable AI systems. For each: shipped work with measured numbers, an open research question and the next technique."
        path="/direction"
      />
      <Typography component="h1" sx={{ fontSize: { xs: '1.6rem', sm: '2rem' }, fontWeight: 700, lineHeight: 1.2, mb: 1.5 }}>
        Problems I work on
      </Typography>
      <Typography sx={{ color: muted, lineHeight: 1.75, mb: 1 }}>{DIRECTION_INTRO}</Typography>
      <Typography sx={{ color: muted, fontSize: '0.8rem', fontFamily: mono, mb: 3 }}>Updated {updated} · <AnyLink to="/blog/where-im-heading-operational-problems" sx={{ color: theme.palette.primary.main }}>Why this direction →</AnyLink></Typography>

      {/* Index */}
      <Box component="ol" sx={{ p: 0, m: 0, mb: 1, counterReset: 'fam' }}>
        {families.map((f, i) => (
          <Box component="li" key={f.key} sx={{ listStyle: 'none', py: 0.6, display: 'grid', gridTemplateColumns: '18px 1fr', columnGap: 1.5 }}>
            <Typography component="span" sx={{ fontFamily: mono, fontSize: '0.8rem', color: muted, pt: '3px' }}>{i + 1}</Typography>
            <Box>
              <MuiLink href={`#${f.key}`} underline="hover" sx={{ color: theme.palette.text.primary, fontSize: '0.95rem' }}>{f.name}</MuiLink>
              <Typography sx={{ color: muted, fontSize: '0.85rem', lineHeight: 1.5 }}>{f.question}</Typography>
            </Box>
          </Box>
        ))}
      </Box>

      {families.map((f, i) => (
        <Box component="section" id={f.key} key={f.key} sx={{ borderTop: `1px solid ${theme.palette.divider}`, py: { xs: 3.5, sm: 4.5 }, scrollMarginTop: '88px' }}>
          <Typography component="h2" sx={{ fontSize: '1.25rem', fontWeight: 600, mb: 0.5 }}>
            <Box component="span" sx={{ fontFamily: mono, color: muted, fontSize: '0.9rem', mr: 1 }}>{i + 1}</Box>
            {f.name}
          </Typography>
          <Typography sx={{ fontSize: '1rem', lineHeight: 1.6, mb: 1 }}>“{f.question}”</Typography>
          <Typography sx={{ fontSize: '0.8rem', fontFamily: mono, color: muted }}>{f.techniques.join(' · ')}</Typography>

          <Label>Measured so far</Label>
          <Box component="ul" sx={{ p: 0, m: 0 }}>
            {f.evidence.map((e) => (
              <Box component="li" key={e.label} sx={{ listStyle: 'none', py: 0.8, display: 'flex', gap: 1.5, alignItems: 'baseline', justifyContent: 'space-between' }}>
                <Box sx={{ minWidth: 0 }}>
                  {e.url ? (
                    <AnyLink to={e.url} sx={{ fontSize: '0.95rem' }}>{e.label}</AnyLink>
                  ) : (
                    <Typography component="span" sx={{ fontSize: '0.95rem' }}>{e.label}</Typography>
                  )}
                  <Typography sx={{ fontSize: '0.85rem', color: muted, lineHeight: 1.55 }}>{e.note}</Typography>
                </Box>
                <StatusChip status={e.status} />
              </Box>
            ))}
          </Box>

          <Label>Open question</Label>
          <Typography sx={{ fontSize: '0.92rem', lineHeight: 1.7 }}>{f.research}</Typography>
          <Label>Learning next</Label>
          <Typography sx={{ fontSize: '0.92rem', lineHeight: 1.7, color: muted }}>{f.next}</Typography>
          {f.offer && (
            <Typography sx={{ fontSize: '0.88rem', mt: 1.5 }}>
              <AnyLink to={f.offer.url} sx={{ color: theme.palette.primary.main }}>{f.offer.label} →</AnyLink>
            </Typography>
          )}
        </Box>
      ))}

      <Box component="section" sx={{ borderTop: `1px solid ${theme.palette.divider}`, py: { xs: 3.5, sm: 4.5 } }}>
        <Typography component="h2" sx={{ fontSize: '1.25rem', fontWeight: 600, mb: 0.5 }}>How it grows</Typography>
        <Typography sx={{ color: muted, fontSize: '0.92rem', lineHeight: 1.7, mb: 1.5 }}>
          The sector is not the boundary. Sign and laser shops are where the first real data comes from; the same questions show up in any
          operation that cuts, schedules, stocks or chooses.
        </Typography>
        <Box component="ol" sx={{ p: 0, m: 0 }}>
          {pathSteps.map((s) => (
            <Box component="li" key={s.when} sx={{ listStyle: 'none', py: 0.8, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '170px 1fr' }, gap: { xs: 0.25, sm: 2 } }}>
              <Typography sx={{ fontFamily: mono, fontSize: '0.8rem', color: muted, pt: '2px' }}>{s.when}</Typography>
              <Typography sx={{ fontSize: '0.92rem', lineHeight: 1.65 }}>{s.what}</Typography>
            </Box>
          ))}
        </Box>
        <Box sx={{ mt: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="contained" size="small" disableElevation href={`mailto:${CONTACT_EMAIL}?subject=An%20operational%20problem`}>
            Send me a problem
          </Button>
          <AnyLink to="/agenda" sx={{ fontSize: '0.88rem', color: muted }}>2027 agenda →</AnyLink>
          <AnyLink to="/about" sx={{ fontSize: '0.88rem', color: muted }}>About →</AnyLink>
        </Box>
      </Box>
    </Box>
  );
};

export default DirectionPage;
