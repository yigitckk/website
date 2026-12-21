// src/components/SiteFooter.tsx — one plain footer on every SPA page (static demos carry a matching plain-HTML one):
// a link row and the location line. No motion, no texture (BRAND_STANDARD §6).
import React from 'react';
import { Box, Typography, Link as MuiLink } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';

const links: { label: string; to: string }[] = [
  { label: 'Projects', to: '/projects' },
  { label: 'Writing', to: '/blog' },
  { label: 'Highlights', to: '/highlights' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/#contact' },
];

const SiteFooter: React.FC = () => {
  const theme = useTheme();
  const linkSx = { fontSize: '0.875rem', color: theme.palette.text.secondary, '&:hover': { color: theme.palette.text.primary } };

  return (
    <Box component="footer" sx={{ mt: 4 }}>
      <Box sx={{ maxWidth: 720, mx: 'auto', px: { xs: 2.5, sm: 3 }, pt: 4, pb: { xs: 5, sm: 6 }, borderTop: `1px solid ${theme.palette.divider}`, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2.25 } }}>
          {links.map((l) => (
            <MuiLink key={l.to} component={RouterLink} to={l.to} underline="none" sx={linkSx}>
              {l.label}
            </MuiLink>
          ))}
        </Box>
        <Typography sx={{ fontSize: '0.875rem', color: theme.palette.text.secondary, lineHeight: 1.6 }}>
          Yiğit Çelik · AI engineering · ML engineering · agentic development · Manisa, TR → Lisbon, PT (Feb 2027)
        </Typography>
      </Box>
    </Box>
  );
};

export default SiteFooter;
