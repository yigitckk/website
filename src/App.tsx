// src/App.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';

import NavBar from './components/NavBar';
import HomePage from './pages/index';
import Experience from './components/Experience';
import Education from './components/Education';
import Certifications from './components/Certifications';
import Contact from './components/Contact';
import Blog from './components/Blog';
import MarkdownPage from './components/MarkdownPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectPage from './pages/ProjectPage';
import HighlightsPage from './pages/HighlightsPage';
import AboutPage from './pages/AboutPage';
import { ARCHIVED_POSTS, REDIRECTS } from './data/build';
import ScrollToTop from './components/ScrollToTop';
import SiteFooter from './components/SiteFooter';
import { HelmetProvider } from 'react-helmet-async';

import './styles/main.css';

const App: React.FC = () => {
  // Theme: follow the OS (prefers-color-scheme) until the visitor picks one with the toggle.
  // An explicit pick is stored under 'themeChoice'. (The old 'themeMode' key was written on
  // every visit, so it can't tell a real choice from the old dark default — it is ignored.)
  const systemMode = (): 'light' | 'dark' =>
    typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  const [choice, setChoice] = useState<'light' | 'dark' | null>(() => {
    const v = typeof window !== 'undefined' ? localStorage.getItem('themeChoice') : null;
    return v === 'light' || v === 'dark' ? v : null;
  });
  const [system, setSystem] = useState<'light' | 'dark'>(systemMode);
  const mode: 'light' | 'dark' = choice ?? system;

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = () => setSystem(mq.matches ? 'light' : 'dark');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode);
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', mode === 'dark' ? '#16181d' : '#f7f7f5'));
  }, [mode]);

  const toggleThemeMode = () => {
    const next = mode === 'light' ? 'dark' : 'light';
    localStorage.setItem('themeChoice', next);
    localStorage.removeItem('themeMode');
    setChoice(next);
  };

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: mode === 'dark' ? '#f5a524' : '#a8520a', // amber; light value darkened to pass 4.5:1 as link text
            contrastText: mode === 'dark' ? '#16181d' : '#ffffff',
          },
          secondary: {
            main: mode === 'dark' ? '#7cc4f0' : '#0b5cad',
          },
          background: {
            default: mode === 'dark' ? '#16181d' : '#f7f7f5', // lifted from #0d0f14; flat, no glow
            paper: mode === 'dark' ? '#1d2027' : '#ffffff',
          },
          text: {
            primary: mode === 'dark' ? '#e9ebee' : '#16181d', // 14.9:1 / 16.6:1 on background
            secondary: mode === 'dark' ? '#a9b0bb' : '#4b5563', // 8.1:1 / 7.1:1 on background
          },
          divider: mode === 'dark' ? 'rgba(255, 255, 255, 0.10)' : 'rgba(0, 0, 0, 0.10)',
        },
        typography: {
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        },
        shape: {
          borderRadius: 8,
        },
        components: {
          MuiCssBaseline: {
            styleOverrides: {
              html: { colorScheme: mode },
              body: {
                backgroundColor: mode === 'dark' ? '#16181d' : '#f7f7f5',
                backgroundImage: 'none',
                color: mode === 'dark' ? '#e9ebee' : '#16181d',
              },
            },
          },
          MuiButton: {
            styleOverrides: {
              root: {
                textTransform: 'none',
                borderRadius: 6,
                fontWeight: 600,
              },
            },
          },
        },
      }),
    [mode],
  );

  return (
    <HelmetProvider>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <ScrollToTop />
        <NavBar toggleTheme={toggleThemeMode} themeMode={mode} />
        <Box
          component="main"
          sx={{
            maxWidth: 720,
            mx: 'auto',
            px: { xs: 2.5, sm: 3 },
            pt: { xs: '72px', sm: '92px' },
            pb: 2,
            minHeight: '100vh',
            backgroundColor: 'transparent',
            color: 'text.primary',
          }}
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/education" element={<Education />} />
            <Route path="/certifications" element={<Certifications />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<MarkdownPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectPage />} />
            <Route path="/highlights" element={<HighlightsPage />} />
            <Route path="/about" element={<AboutPage />} />
            {/* Retired pages, removed work (2026-12-20 pruning) and unpublished posts: old links land somewhere useful
                instead of a 404. Same list as the postbuild meta-refresh stubs (src/data/redirects.json). */}
            {REDIRECTS.map((r) => (
              <Route key={r.from} path={r.from} element={<Navigate to={r.to} replace />} />
            ))}
            <Route path="/tools/*" element={<Navigate to="/projects" replace />} />
            {ARCHIVED_POSTS.map((s) => (
              <Route key={s} path={`/blog/${s}`} element={<Navigate to="/blog" replace />} />
            ))}
          </Routes>
        </Box>
        <SiteFooter />
      </Router>
    </ThemeProvider>
    </HelmetProvider>
  );
};

export default App;
