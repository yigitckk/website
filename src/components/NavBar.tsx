// src/components/NavBar.tsx — a plain top bar (BRAND_STANDARD §6): the name on the left; Projects · Writing ·
// Highlights · About; small GitHub / X / LinkedIn / email icons and the theme toggle. Static, in the page flow, no motion.
// It shares the 720 px column with <main>. Below 600 px the links drop to a second line.
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Box, Typography, IconButton } from '@mui/material';
import GitHubIcon from '@mui/icons-material/GitHub';
import XIcon from '@mui/icons-material/X';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import { useTheme } from '@mui/material/styles';
import { CONTACT_EMAIL } from './Contact';

interface NavBarProps {
  toggleTheme: () => void;
  themeMode: 'light' | 'dark';
}

const navItems: { to: string; label: string }[] = [
  { to: '/projects', label: 'Projects' },
  { to: '/blog', label: 'Writing' },
  { to: '/highlights', label: 'Highlights' },
  { to: '/about', label: 'About' },
];

const profiles = [
  { label: 'GitHub', href: 'https://github.com/yigitckk', icon: <GitHubIcon sx={{ fontSize: 17 }} /> },
  { label: 'X', href: 'https://x.com/yigitopt', icon: <XIcon sx={{ fontSize: 15 }} /> },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/yigitck/', icon: <LinkedInIcon sx={{ fontSize: 18 }} /> },
  { label: 'Email', href: `mailto:${CONTACT_EMAIL}`, icon: <MailOutlineIcon sx={{ fontSize: 18 }} /> },
];

const NavBar: React.FC<NavBarProps> = ({ toggleTheme, themeMode }) => {
  const theme = useTheme();
  const location = useLocation();
  const isActive = (to: string) => location.pathname === to || location.pathname.startsWith(`${to}/`);
  const iconSx = { color: theme.palette.text.secondary, p: '6px', '&:hover': { color: theme.palette.text.primary } };

  return (
    <Box component="header" sx={{ maxWidth: 720, mx: 'auto', px: { xs: 2.5, sm: 3 }, pt: { xs: 2.5, sm: 4 } }}>
      <Box
        component="nav"
        aria-label="Main"
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 2, rowGap: 1 }}
      >
        <Typography
          component={Link}
          to="/"
          sx={{ fontWeight: 600, fontSize: '1rem', color: theme.palette.text.primary, textDecoration: 'none', whiteSpace: 'nowrap' }}
        >
          Yiğit Çelik
        </Typography>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 2.25, sm: 2.5 },
            order: { xs: 2, sm: 1 },
            width: { xs: '100%', sm: 'auto' },
            ml: { sm: 'auto' },
            mr: { sm: 1 },
          }}
        >
          {navItems.map(({ to, label }) => (
            <Typography
              key={to}
              component={Link}
              to={to}
              aria-current={isActive(to) ? 'page' : undefined}
              sx={{
                fontSize: '0.9375rem',
                color: isActive(to) ? theme.palette.text.primary : theme.palette.text.secondary,
                fontWeight: isActive(to) ? 500 : 400,
                textDecoration: 'none',
                '&:hover': { color: theme.palette.text.primary },
              }}
            >
              {label}
            </Typography>
          ))}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.25, sm: 0.5 }, order: { xs: 1, sm: 2 } }}>
          {profiles.map((p) => (
            <IconButton
              key={p.label}
              size="small"
              component="a"
              href={p.href}
              target={p.href.startsWith('mailto:') ? undefined : '_blank'}
              rel="noopener noreferrer"
              aria-label={p.label}
              title={p.label}
              sx={iconSx}
            >
              {p.icon}
            </IconButton>
          ))}
          <IconButton size="small" onClick={toggleTheme} aria-label={themeMode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title="Theme" sx={iconSx}>
            {themeMode === 'dark' ? <LightModeOutlinedIcon sx={{ fontSize: 18 }} /> : <DarkModeOutlinedIcon sx={{ fontSize: 18 }} />}
          </IconButton>
        </Box>
      </Box>
    </Box>
  );
};

export default NavBar;
