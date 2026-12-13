// src/components/NavBar.tsx — floating bar: wordmark with a blinking caret, page links, profile icons, theme toggle.
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Box, Typography, IconButton, Tooltip } from '@mui/material';
import GitHubIcon from '@mui/icons-material/GitHub';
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

const navItems: { to: string; label: string; hideXs?: boolean }[] = [
  { to: '/direction', label: 'Direction', hideXs: true },
  { to: '/blog', label: 'Writing' },
  { to: '/projects', label: 'Projects' },
  { to: '/tools', label: 'Tools' },
  { to: '/highlights', label: 'Highlights' },
  { to: '/now', label: 'Now', hideXs: true },
];

const profiles = [
  { label: 'GitHub', href: 'https://github.com/yigitckk', icon: <GitHubIcon sx={{ fontSize: 17 }} /> },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/yigitck/', icon: <LinkedInIcon sx={{ fontSize: 18 }} /> },
  { label: 'Email', href: `mailto:${CONTACT_EMAIL}`, icon: <MailOutlineIcon sx={{ fontSize: 18 }} /> },
];

const NavBar: React.FC<NavBarProps> = ({ toggleTheme, themeMode }) => {
  const theme = useTheme();
  const location = useLocation();
  const dark = theme.palette.mode === 'dark';
  const isActive = (to: string) => location.pathname === to || location.pathname.startsWith(`${to}/`);
  const sep = <Box aria-hidden sx={{ width: '1px', height: 18, backgroundColor: theme.palette.divider, mx: { xs: 0.25, sm: 1 } }} />;
  const iconSx = { color: theme.palette.text.secondary, '&:hover': { color: theme.palette.text.primary } };

  return (
    <Box
      component="header"
      sx={{ position: 'fixed', top: { xs: 8, sm: 14 }, left: 0, right: 0, px: { xs: 1, sm: 2 }, zIndex: theme.zIndex.appBar + 10, pointerEvents: 'none' }}
    >
      <Box
        component="nav"
        aria-label="Main"
        sx={{
          pointerEvents: 'auto',
          maxWidth: 800,
          mx: 'auto',
          height: { xs: 48, sm: 54 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: { xs: 1.5, sm: 2 },
          borderRadius: '12px',
          border: `1px solid ${theme.palette.divider}`,
          backgroundColor: dark ? 'rgba(22, 24, 29, 0.82)' : 'rgba(247, 247, 245, 0.86)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
        }}
      >
        <Box
          component={Link}
          to="/"
          aria-label="yigitc.tech home"
          sx={{
            display: 'flex',
            alignItems: 'center',
            textDecoration: 'none',
            color: theme.palette.text.primary,
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
            fontWeight: 600,
            fontSize: { xs: '1rem', sm: '1.15rem' },
            letterSpacing: '0.02em',
            flexShrink: 0,
          }}
        >
          yigitc
          <Box
            component="span"
            aria-hidden
            sx={{
              display: 'inline-block',
              width: '0.55em',
              height: '1.05em',
              ml: '2px',
              backgroundColor: theme.palette.primary.main,
              animation: 'navCaret 1.1s steps(1) infinite',
              '@keyframes navCaret': { '50%': { opacity: 0 } },
              '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
            }}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.25, sm: 2.25 } }}>
          {navItems.map(({ to, label, hideXs }) => (
            <Typography
              key={to}
              component={Link}
              to={to}
              aria-current={isActive(to) ? 'page' : undefined}
              sx={{
                display: hideXs ? { xs: 'none', sm: 'inline' } : 'inline',
                fontSize: { xs: '0.8rem', sm: '0.9rem' },
                color: isActive(to) ? theme.palette.text.primary : theme.palette.text.secondary,
                textDecoration: 'none',
                transition: 'color .15s ease',
                '&:hover': { color: theme.palette.text.primary },
              }}
            >
              {label}
            </Typography>
          ))}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}>
            {sep}
            {profiles.map((p) => (
              <Tooltip key={p.label} title={p.label}>
                <IconButton
                  size="small"
                  component="a"
                  href={p.href}
                  target={p.href.startsWith('mailto:') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  aria-label={p.label}
                  sx={iconSx}
                >
                  {p.icon}
                </IconButton>
              </Tooltip>
            ))}
          </Box>
          {sep}
          <IconButton size="small" onClick={toggleTheme} aria-label={themeMode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} sx={iconSx}>
            {themeMode === 'dark' ? <LightModeOutlinedIcon sx={{ fontSize: 18 }} /> : <DarkModeOutlinedIcon sx={{ fontSize: 18 }} />}
          </IconButton>
        </Box>
      </Box>
    </Box>
  );
};

export default NavBar;
