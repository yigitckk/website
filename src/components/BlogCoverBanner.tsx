// src/components/BlogCoverBanner.tsx
import React from 'react';
import { Box, Chip, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

interface BlogCoverBannerProps {
  title: string;
  category?: string;
  date?: string;
  summary?: string;
  tags?: string[];
  /** Optional real result image (render, chart from the post's own data). No decorative art. */
  cover?: string;
  coverAlt?: string;
}

/**
 * Post header: typographic (category · date, title, summary, tags), plus an optional
 * cover that is always a real artifact from the post — a render or a chart of its data.
 */
export const BlogCoverBanner: React.FC<BlogCoverBannerProps> = ({ title, category, date, summary, tags = [], cover, coverAlt }) => {
  const theme = useTheme();
  const meta = [category, date].filter(Boolean).join('  ·  ');

  return (
    <Box component="header" sx={{ mb: 4, pb: 3, borderBottom: `1px solid ${theme.palette.divider}` }}>
      {meta && (
        <Typography
          variant="caption"
          component="p"
          sx={{ fontFamily: 'monospace', fontSize: '0.78rem', letterSpacing: 0.4, color: theme.palette.text.secondary, mb: 1.25, whiteSpace: 'pre-wrap' }}
        >
          {meta}
        </Typography>
      )}
      <Typography
        component="h1"
        sx={{
          fontWeight: 750,
          fontSize: { xs: '1.6rem', sm: '2.1rem' },
          lineHeight: 1.2,
          letterSpacing: '-0.02em',
          color: theme.palette.text.primary,
        }}
      >
        {title}
      </Typography>
      {summary && (
        <Typography sx={{ mt: 1.5, fontSize: '1.02rem', lineHeight: 1.6, color: theme.palette.text.secondary }}>
          {summary}
        </Typography>
      )}
      {tags.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 2 }}>
          {tags.map((t) => (
            <Chip key={t} label={t} size="small" variant="outlined" sx={{ fontSize: '0.72rem', height: 22, color: theme.palette.text.secondary, borderColor: theme.palette.divider }} />
          ))}
        </Box>
      )}
      {cover && (
        <Box component="figure" sx={{ m: 0, mt: 3 }}>
          <Box
            component="img"
            src={cover}
            alt={coverAlt || ''}
            sx={{ width: '100%', height: 'auto', display: 'block', borderRadius: 2, border: `1px solid ${theme.palette.divider}`, backgroundColor: '#fff' }}
          />
          {coverAlt && (
            <Typography component="figcaption" sx={{ mt: 1, fontSize: '0.82rem', lineHeight: 1.5, color: theme.palette.text.secondary }}>
              {coverAlt}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
};

export default BlogCoverBanner;
