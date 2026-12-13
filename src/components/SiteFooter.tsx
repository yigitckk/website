// src/components/SiteFooter.tsx — one footer on every SPA page (static tools/demos carry a matching plain-HTML one):
// a link row, the location line and the annealing dot field (the site's only ambient motion, BRAND_STANDARD §10).
import React from 'react';
import { Box, Typography, Link as MuiLink } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import AnnealingField from './AnnealingField';

const links: { label: string; to: string; plain?: boolean }[] = [
  { label: 'Now', to: '/now' },
  { label: 'Direction', to: '/direction' },
  { label: '2027 agenda', to: '/agenda' },
  { label: 'Writing', to: '/blog' },
  { label: 'Projects', to: '/projects' },
  { label: 'Tools', to: '/tools' },
  { label: 'Ideas', to: '/ideas' },
  { label: 'Highlights', to: '/highlights' },
  { label: 'About', to: '/about' },
  { label: 'Nesting tool', to: '/tools/sheet-nesting/', plain: true },
  { label: 'Cut list tool', to: '/tools/cut-list/', plain: true },
  { label: 'Contact', to: '/#contact' },
];

const SiteFooter: React.FC = () => {
  const theme = useTheme();
  const linkSx = { fontSize: '0.8rem', color: theme.palette.text.secondary, '&:hover': { color: theme.palette.text.primary } };

  return (
    <Box component="footer" sx={{ mt: 4 }}>
      <Box sx={{ maxWidth: 720, mx: 'auto', px: { xs: 2.5, sm: 3 }, pt: 4, borderTop: `1px solid ${theme.palette.divider}`, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2.25 } }}>
          {links.map((l) =>
            l.plain ? (
              <MuiLink key={l.to} href={l.to} underline="none" sx={linkSx}>
                {l.label}
              </MuiLink>
            ) : (
              <MuiLink key={l.to} component={RouterLink} to={l.to} underline="none" sx={linkSx}>
                {l.label}
              </MuiLink>
            ),
          )}
        </Box>
        <Typography variant="caption" sx={{ color: theme.palette.text.secondary, lineHeight: 1.5 }}>
          Yiğit Çelik · applied AI &amp; ML · AI agent systems · Manisa, TR → Lisbon, PT (Feb 2027)
        </Typography>
      </Box>
      <AnnealingField />
    </Box>
  );
};

export default SiteFooter;
