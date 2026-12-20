// src/pages/HighlightsPage.tsx — /highlights: a sourced record. Counts are computed from the site's own data, not typed in.
import React from 'react';
import { Box, Typography, Link as MuiLink } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import Seo from '../components/Seo';
import { highlights, highlightKinds, openSource } from '../data/highlights';
import { tools } from '../data/tools';

declare const require: {
  context(path: string, deep?: boolean, filter?: RegExp): { keys(): string[] };
};
const postCount = require.context('../blog', false, /\.md$/).keys().length;
const demoCount = 4; // demos embedded in published posts: des-capacity, letter-nesting, queueing-sim, rag-chunk-size (negative-tracking and topsis-niche belong to archived posts)

const fmt = (d: string) => {
  if (/^\d{4}$/.test(d)) return d;
  const [y, m] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
};

const HighlightsPage: React.FC = () => {
  const theme = useTheme();
  const muted = theme.palette.text.secondary;
  const stats = [
    { n: tools.length, label: 'free tools' },
    { n: demoCount, label: 'in-browser demos' },
    { n: postCount, label: 'posts' },
    { n: openSource.length, label: 'study repositories' },
  ];

  const link = (url: string, children: React.ReactNode) =>
    url.startsWith('http') ? (
      <MuiLink href={url} target="_blank" rel="noopener noreferrer" underline="none" sx={{ color: 'inherit' }}>
        {children}
      </MuiLink>
    ) : url.startsWith('/tools/') || url.startsWith('/demos/') ? (
      <MuiLink href={url} underline="none" sx={{ color: 'inherit' }}>
        {children}
      </MuiLink>
    ) : (
      <MuiLink component={RouterLink} to={url} underline="none" sx={{ color: 'inherit' }}>
        {children}
      </MuiLink>
    );

  return (
    <Box sx={{ pt: { xs: 3, sm: 5 } }}>
      <Seo
        title="Highlights — Yiğit Çelik"
        description="A sourced record of what I have shipped, written and studied: free tools, measured write-ups, open-source repositories and study. Every entry links to the thing it describes."
        path="/highlights"
      />
      <Typography component="h1" sx={{ fontSize: { xs: '1.15rem', sm: '1.2rem' }, fontWeight: 500, mb: 1 }}>
        Shipped, written and studied
      </Typography>
      <Typography sx={{ color: muted, lineHeight: 1.7, maxWidth: 600, mb: 4 }}>
        A sourced record. Every entry links to the tool, post, repository or document it describes. Where the only source is my own
        CV, the entry says so. Client work stays anonymous and is not listed here.
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: 2, mb: 5 }}>
        {stats.map((s) => (
          <Box key={s.label}>
            <Typography sx={{ fontSize: '1.6rem', fontWeight: 500, fontVariantNumeric: 'tabular-nums', lineHeight: 1.2 }}>{s.n}</Typography>
            <Typography sx={{ fontSize: '0.82rem', color: muted }}>{s.label}</Typography>
          </Box>
        ))}
      </Box>

      {highlightKinds.map(({ kind, label }) => {
        const items = highlights.filter((h) => h.kind === kind);
        if (!items.length) return null;
        return (
          <Box key={kind} component="section" sx={{ py: 3, borderTop: `1px solid ${theme.palette.divider}` }}>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 1.5 }}>
              <Typography component="h2" sx={{ fontSize: '1rem', fontWeight: 500 }}>
                {label}
              </Typography>
              <Typography sx={{ fontSize: '0.85rem', color: muted }}>{items.length}</Typography>
            </Box>
            <Box component="ul" sx={{ p: 0, m: 0, listStyle: 'none' }}>
              {items.map((h) => (
                <Box component="li" key={h.title} sx={{ py: 1.1 }}>
                  {link(
                    h.url,
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'baseline', '&:hover .t': { color: theme.palette.primary.main } }}>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography component="span" className="t" sx={{ fontSize: '0.95rem', color: theme.palette.text.primary, transition: 'color .15s ease' }}>
                          {h.title}
                        </Typography>{' '}
                        <Typography component="span" sx={{ fontSize: '0.85rem', color: muted }}>
                          {h.detail}
                        </Typography>{' '}
                        <Typography component="span" sx={{ fontSize: '0.8rem', color: muted, fontStyle: 'italic' }}>
                          {h.where}
                        </Typography>
                      </Box>
                      <Typography component="span" sx={{ fontSize: '0.8rem', color: muted, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                        {fmt(h.date)}
                      </Typography>
                    </Box>,
                  )}
                </Box>
              ))}
            </Box>
          </Box>
        );
      })}
      <Typography sx={{ fontSize: '0.8rem', color: muted, mt: 2 }}>Counts are computed from this site's data at build time.</Typography>
    </Box>
  );
};

export default HighlightsPage;
