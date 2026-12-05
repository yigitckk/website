// src/components/SiteFooter.tsx — one footer on every SPA page (static tools/demos carry a matching plain-HTML one)
import React from 'react';
import { Box, Typography, Link as MuiLink } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import Monogram from './Monogram';

const links: { label: string; to: string; plain?: boolean }[] = [
  { label: 'Now', to: '/now' },
  { label: 'Writing', to: '/blog' },
  { label: 'Projects', to: '/projects' },
  { label: 'Tools', to: '/tools' },
  { label: 'Ideas', to: '/ideas' },
  { label: 'Nesting tool', to: '/tools/sheet-nesting/', plain: true },
  { label: 'Cut list tool', to: '/tools/cut-list/', plain: true },
  { label: 'Contact', to: '/#contact' },
];

const SiteFooter: React.FC = () => {
  const theme = useTheme();
  const linkSx = { fontSize: '0.8rem', color: theme.palette.text.secondary, '&:hover': { color: theme.palette.primary.main } };

  return (
    <Box
      component="footer"
      sx={{
        maxWidth: 720,
        mx: 'auto',
        px: { xs: 2.5, sm: 3 },
        pt: 4,
        pb: 5,
        borderTop: `1px solid ${theme.palette.divider}`,
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2.5 } }}>
        {links.map((l) =>
          l.plain ? (
            <MuiLink key={l.to} href={l.to} underline="hover" sx={linkSx}>
              {l.label}
            </MuiLink>
          ) : (
            <MuiLink key={l.to} component={RouterLink} to={l.to} underline="hover" sx={linkSx}>
              {l.label}
            </MuiLink>
          ),
        )}
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Monogram size={22} color={theme.palette.primary.main} />
        <Typography variant="caption" sx={{ color: theme.palette.text.secondary, lineHeight: 1.5 }}>
          Yiğit Çelik · optimisation, applied AI &amp; industrial engineering · Manisa, TR → Lisbon, PT (Feb 2027)
        </Typography>
      </Box>
    </Box>
  );
};

export default SiteFooter;
