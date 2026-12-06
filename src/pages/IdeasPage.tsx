// src/pages/IdeasPage.tsx
// Content lives in src/data/ideas.json — edit status ("exploring" | "building" | "shipped") and add a link when shipped.
import React from 'react';
import { Box, Typography, Chip, Link as MuiLink } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import Seo from '../components/Seo';
import ideas from '../data/ideas.json';
import { SectionLabel, formatDate } from './NowPage';

type Status = 'exploring' | 'building' | 'shipped';

interface Idea {
  title: string;
  why: string;
  status: string;
  link?: { label: string; url: string };
}

interface Group {
  slug: string;
  title: string;
  description: string;
  items: Idea[];
  backlog?: { title: string; items: string[] };
}

const StatusChip: React.FC<{ status: string }> = ({ status }) => {
  const theme = useTheme();
  const colors: Record<Status, string> = {
    exploring: theme.palette.text.secondary,
    building: theme.palette.secondary.main,
    shipped: theme.palette.primary.main,
  };
  const c = colors[status as Status] || theme.palette.text.secondary;
  return (
    <Chip
      label={status}
      size="small"
      variant="outlined"
      sx={{
        height: 20,
        fontSize: '0.66rem',
        fontFamily: 'monospace',
        fontWeight: 600,
        color: c,
        borderColor: c,
        flexShrink: 0,
      }}
    />
  );
};

const IdeaLink: React.FC<{ link: { label: string; url: string } }> = ({ link }) => {
  const theme = useTheme();
  const sx = { fontSize: '0.78rem', fontFamily: 'monospace', color: theme.palette.primary.main, whiteSpace: 'nowrap' as const };
  return link.url.startsWith('/') && !link.url.startsWith('/tools/') && !link.url.startsWith('/demos/') ? (
    <MuiLink component={RouterLink} to={link.url} sx={sx}>
      {link.label} →
    </MuiLink>
  ) : (
    <MuiLink href={link.url} {...(link.url.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})} sx={sx}>
      {link.label} →
    </MuiLink>
  );
};

const IdeasPage: React.FC = () => {
  const theme = useTheme();
  const groups = ideas.groups as Group[];
  const all = groups.flatMap((g) => g.items);
  const count = (s: Status) => all.filter((i) => i.status === s).length;

  return (
    <Box sx={{ py: theme.spacing(4) }}>
      <Seo
        title="Ideas & directions — Yiğit Çelik"
        description="Tools, measured studies, research directions and business-model notes around optimisation, applied AI and decision systems — each with an honest status: exploring, building or shipped."
        path="/ideas"
        image="/images/og/ideas.png"
      />

      <Typography variant="h4" component="h1" sx={{ fontWeight: 700, fontSize: { xs: '1.6rem', sm: '2rem' }, mb: 0.5 }}>
        Ideas &amp; directions
      </Typography>
      <Typography sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: theme.palette.primary.main, mb: 2 }}>
        Last updated: {formatDate(ideas.updated)}
      </Typography>
      <Typography variant="body1" sx={{ color: theme.palette.text.secondary, lineHeight: 1.7, mb: 2 }}>
        Everything here serves one direction: optimisation, applied AI and decision science for operations, from a single workshop to platform scale. These are
        things I'm exploring, not promises. Most will change shape or be dropped; the ones that ship get a write-up and a link.
        What I'm doing this week is on{' '}
        <MuiLink component={RouterLink} to="/now" sx={{ color: theme.palette.primary.main }}>
          /now
        </MuiLink>
        .
      </Typography>

      {/* Legend */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 1, sm: 2 }, mb: 5 }}>
        {(Object.keys(ideas.statuses) as Status[]).map((s) => (
          <Box key={s} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }} title={(ideas.statuses as Record<string, string>)[s]}>
            <StatusChip status={s} />
            <Typography sx={{ fontSize: '0.75rem', color: theme.palette.text.secondary, fontFamily: 'monospace' }}>{count(s)}</Typography>
          </Box>
        ))}
      </Box>

      {groups.map((g) => (
        <Box component="section" id={g.slug} key={g.slug} sx={{ mb: 6, scrollMarginTop: '88px' }}>
          <SectionLabel>{g.title}</SectionLabel>
          <Typography variant="body2" sx={{ color: theme.palette.text.secondary, mt: -1, mb: 2 }}>
            {g.description}
          </Typography>
          <Box
            sx={{
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 2,
              backgroundColor: theme.palette.background.paper,
              overflow: 'hidden',
            }}
          >
            {g.items.map((it, idx) => (
              <Box
                key={it.title}
                sx={{
                  p: 2,
                  borderTop: idx === 0 ? 'none' : `1px solid ${theme.palette.divider}`,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5, mb: 0.5 }}>
                  <Typography component="h3" sx={{ fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.4 }}>
                    {it.title}
                  </Typography>
                  <StatusChip status={it.status} />
                </Box>
                <Typography variant="body2" sx={{ color: theme.palette.text.secondary, lineHeight: 1.65, fontSize: '0.85rem' }}>
                  {it.why}
                </Typography>
                {it.link && (
                  <Box sx={{ mt: 0.75 }}>
                    <IdeaLink link={it.link} />
                  </Box>
                )}
              </Box>
            ))}
          </Box>

          {g.backlog && (
            <Box component="details" sx={{ mt: 1.5, '& summary': { cursor: 'pointer' } }}>
              <Typography
                component="summary"
                sx={{ fontSize: '0.8rem', fontFamily: 'monospace', color: theme.palette.text.secondary, '&:hover': { color: theme.palette.primary.main } }}
              >
                {g.backlog.title} ({g.backlog.items.length})
              </Typography>
              <Box component="ol" sx={{ pl: 3, mt: 1, color: theme.palette.text.secondary }}>
                {g.backlog.items.map((b) => (
                  <Typography key={b} component="li" variant="body2" sx={{ lineHeight: 1.75 }}>
                    {b}
                  </Typography>
                ))}
              </Box>
            </Box>
          )}
        </Box>
      ))}
    </Box>
  );
};

export default IdeasPage;
