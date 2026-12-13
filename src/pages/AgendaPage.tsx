// src/pages/AgendaPage.tsx — /agenda: the 2027 agenda by lane, study tracks, reading notes (hidden while empty).
// Data: src/data/agenda.ts. Rows, not cards; status chips as on /ideas (BRAND_STANDARD §6).
import React from 'react';
import { Box, Typography, Chip, Link as MuiLink } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import Seo from '../components/Seo';
import { lanes, items, tracks, reading, AGENDA_UPDATED, Status, Family } from '../data/agenda';
import { families } from '../data/direction';

const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const famName = (k?: Family) => families.find((f) => f.key === k)?.name.split(':')[0];

const StatusChip: React.FC<{ status: Status }> = ({ status }) => {
  const theme = useTheme();
  const c = { exploring: theme.palette.text.secondary, building: theme.palette.secondary.main, shipped: theme.palette.primary.main }[status];
  return <Chip label={status} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.66rem', fontFamily: mono, fontWeight: 600, color: c, borderColor: c, flexShrink: 0 }} />;
};

const AnyLink: React.FC<{ to: string; children: React.ReactNode; sx?: object }> = ({ to, children, sx }) => {
  if (to.startsWith('http')) return <MuiLink href={to} target="_blank" rel="noopener noreferrer" sx={sx}>{children}</MuiLink>;
  if (to.startsWith('/tools/') || to.startsWith('/demos/') || to.includes('#')) return <MuiLink href={to} sx={sx}>{children}</MuiLink>;
  return <MuiLink component={RouterLink} to={to} sx={sx}>{children}</MuiLink>;
};

const AgendaPage: React.FC = () => {
  const theme = useTheme();
  const muted = theme.palette.text.secondary;
  const divider = `1px solid ${theme.palette.divider}`;
  const updated = new Date(`${AGENDA_UPDATED}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <Box sx={{ maxWidth: 720, mx: 'auto' }}>
      <Seo
        title="2027 agenda — what I will study, research and ship · Yiğit Çelik"
        description="My 2027 agenda in five lanes (academic, operational, technology & systems, economic, human & cultural): research at NOVA FCT, measured studies, tools, and the study tracks behind them, each with a month and a status."
        path="/agenda"
      />
      <Typography component="h1" sx={{ fontSize: { xs: '1.6rem', sm: '2rem' }, fontWeight: 700, lineHeight: 1.2, mb: 1.5 }}>
        2027 agenda
      </Typography>
      <Typography sx={{ color: muted, lineHeight: 1.75, mb: 1 }}>
        What I plan to study, research and ship next year, in five lanes. Every item serves one of the{' '}
        <AnyLink to="/direction">problems I work on</AnyLink>, has a month and a status, and moves to <i>shipped</i> with a link when it is done.
        Things I am only thinking about stay on <AnyLink to="/ideas">/ideas</AnyLink>.
      </Typography>
      <Typography sx={{ color: muted, fontSize: '0.8rem', fontFamily: mono, mb: 3 }}>
        Updated {updated} · <AnyLink to="/blog/my-2027-agenda-five-lanes-one-method" sx={{ color: theme.palette.primary.main }}>Why five lanes →</AnyLink>
      </Typography>

      {lanes.map((lane) => {
        const rows = items.filter((it) => it.lane === lane.key);
        return (
          <Box component="section" id={lane.key} key={lane.key} sx={{ borderTop: divider, py: { xs: 3, sm: 4 }, scrollMarginTop: '88px' }}>
            <Typography component="h2" sx={{ fontSize: '1.25rem', fontWeight: 600, mb: 0.5 }}>{lane.name}</Typography>
            <Typography sx={{ color: muted, fontSize: '0.92rem', lineHeight: 1.7, mb: 1.5 }}>{lane.line}</Typography>
            <Box component="ul" sx={{ p: 0, m: 0 }}>
              {rows.map((it) => (
                <Box component="li" key={it.title} sx={{ listStyle: 'none', py: 1, display: 'grid', gridTemplateColumns: { xs: '1fr auto', sm: '110px 1fr auto' }, columnGap: 2, rowGap: 0.25, alignItems: 'baseline' }}>
                  <Typography sx={{ fontFamily: mono, fontSize: '0.78rem', color: muted, gridColumn: { xs: '1 / 2', sm: 'auto' } }}>{it.when}</Typography>
                  <Box sx={{ minWidth: 0, gridColumn: { xs: '1 / 3', sm: 'auto' }, gridRow: { xs: 2, sm: 'auto' } }}>
                    {it.url ? <AnyLink to={it.url} sx={{ fontSize: '0.95rem' }}>{it.title}</AnyLink> : <Typography component="span" sx={{ fontSize: '0.95rem' }}>{it.title}</Typography>}
                    <Typography sx={{ fontSize: '0.85rem', color: muted, lineHeight: 1.55 }}>{it.note}</Typography>
                    <Typography sx={{ fontSize: '0.75rem', color: muted, fontFamily: mono, mt: 0.25 }}>
                      {it.output}
                      {it.family && (
                        <>
                          {' · '}
                          <AnyLink to={`/direction#${it.family}`} sx={{ color: muted }}>{famName(it.family)}</AnyLink>
                        </>
                      )}
                    </Typography>
                  </Box>
                  <Box sx={{ gridColumn: { xs: '2 / 3', sm: 'auto' }, gridRow: { xs: 1, sm: 'auto' }, justifySelf: 'end' }}>
                    <StatusChip status={it.status} />
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        );
      })}

      <Box component="section" id="study" sx={{ borderTop: divider, py: { xs: 3, sm: 4 }, scrollMarginTop: '88px' }}>
        <Typography component="h2" sx={{ fontSize: '1.25rem', fontWeight: 600, mb: 0.5 }}>Study tracks</Typography>
        <Typography sx={{ color: muted, fontSize: '0.92rem', lineHeight: 1.7, mb: 1.5 }}>
          What I am learning, and the problems it is for. A track earns a place here only when an item above needs it.
        </Typography>
        <Box component="ul" sx={{ p: 0, m: 0 }}>
          {tracks.map((t) => (
            <Box component="li" key={t.name} sx={{ listStyle: 'none', py: 0.9, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '200px 1fr' }, gap: { xs: 0.25, sm: 2 } }}>
              <Typography sx={{ fontSize: '0.95rem', fontWeight: 600 }}>{t.name}</Typography>
              <Box>
                <Typography sx={{ fontSize: '0.9rem', lineHeight: 1.6 }}>{t.topics}</Typography>
                <Typography sx={{ fontSize: '0.75rem', color: muted, fontFamily: mono }}>for: {t.serves}</Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      {reading.length > 0 && (
        <Box component="section" id="reading" sx={{ borderTop: divider, py: { xs: 3, sm: 4 }, scrollMarginTop: '88px' }}>
          <Typography component="h2" sx={{ fontSize: '1.25rem', fontWeight: 600, mb: 0.5 }}>Reading notes</Typography>
          <Typography sx={{ color: muted, fontSize: '0.92rem', lineHeight: 1.7, mb: 1.5 }}>Written by me after reading, without AI drafting.</Typography>
          <Box component="ul" sx={{ p: 0, m: 0 }}>
            {reading.map((r) => (
              <Box component="li" key={r.title} sx={{ listStyle: 'none', py: 0.8, display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                <Box>
                  {r.url ? <AnyLink to={r.url}>{r.title}</AnyLink> : <Typography component="span">{r.title}</Typography>}
                  <Typography sx={{ fontSize: '0.85rem', color: muted }}>{r.author}</Typography>
                </Box>
                <Typography sx={{ fontFamily: mono, fontSize: '0.78rem', color: muted }}>{r.when}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default AgendaPage;
