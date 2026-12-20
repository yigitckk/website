// src/pages/ProjectsPage.tsx — /projects, "Things I have built": the long list (the home page keeps a selection).
// Search box + filter pills (active one filled, empty filters hidden), the count on the right of the list label,
// then a 2-column card grid (1 on mobile). Filter and query live in the URL (?f=ai&q=rag) so a filtered view can be
// linked. Data: src/data/build.ts; card spec: docs/BRAND_STANDARD.md §6.
import React, { useEffect, useMemo, useRef } from 'react';
import { Box, Typography, InputBase, ButtonBase } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useSearchParams } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import Seo from '../components/Seo';
import { WorkGrid } from '../components/ListBits';
import { SITE_URL } from '../data/projects';
import { work, FILTERS, FilterKey } from '../data/build';

const DESCRIPTION =
  'Things Yiğit Çelik has built: AI engineering, ML and agent projects first, then optimisation studies, free tools, backend work and earlier CAD work. Each links to a write-up, the code, or both.';

const ProjectsPage: React.FC = () => {
  const theme = useTheme();
  const [params, setParams] = useSearchParams();
  const f = (params.get('f') || 'all') as FilterKey | 'all';
  const q = params.get('q') || '';

  const bar = useRef<HTMLDivElement>(null);
  const available = FILTERS.filter((x) => work.some((w) => w.cat === x.key));
  const active = f === 'all' || available.some((x) => x.key === f) ? f : 'all';

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return work.filter(
      (w) =>
        (active === 'all' || w.cat === active) &&
        (!needle || [w.title, w.line, w.repo || '', ...(w.tags || [])].join(' ').toLowerCase().includes(needle)),
    );
  }, [active, q]);

  // On narrow screens the pill row scrolls sideways: keep the active pill in view (e.g. on a shared ?f= link).
  useEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (el && bar.current) bar.current.scrollLeft = Math.max(0, el.offsetLeft - bar.current.offsetLeft - 16);
  }, [active]);

  const update = (key: 'f' | 'q', value: string) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Projects — Yiğit Çelik',
    url: `${SITE_URL}/projects`,
    hasPart: work.map((w) => ({ '@type': 'CreativeWork', name: w.title, url: w.url.startsWith('http') ? w.url : `${SITE_URL}${w.url}` })),
  };

  const pill = (selected: boolean) => ({
    px: 1.5,
    height: 32,
    borderRadius: 999,
    fontSize: '0.82rem',
    fontWeight: selected ? 600 : 500,
    whiteSpace: 'nowrap' as const,
    border: `1px solid ${selected ? theme.palette.text.primary : theme.palette.divider}`,
    backgroundColor: selected ? theme.palette.text.primary : 'transparent',
    color: selected ? theme.palette.background.default : theme.palette.text.secondary,
    transition: 'color .15s ease, border-color .15s ease',
    '&:hover': selected ? {} : { color: theme.palette.text.primary, borderColor: theme.palette.text.secondary },
    '&.Mui-focusVisible': { outline: `2px solid ${theme.palette.secondary.main}`, outlineOffset: 2 },
  });

  return (
    <Box sx={{ py: theme.spacing(4) }}>
      <Seo title="Projects — Yiğit Çelik" description={DESCRIPTION} image="/images/og/projects.png" path="/projects" jsonLd={jsonLd} />
      <Typography component="h1" sx={{ fontWeight: 600, fontSize: { xs: '1.6rem', sm: '2rem' }, letterSpacing: '-0.02em', mb: 0.75 }}>
        Things I have built
      </Typography>
      <Typography sx={{ color: theme.palette.text.secondary, fontSize: '0.95rem', lineHeight: 1.7, mb: 3 }}>
        The long list; the home page keeps only a selection.
      </Typography>

      {/* Search */}
      <Box
        component="label"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 1.5,
          height: 42,
          borderRadius: '10px',
          border: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.background.paper,
          mb: 1.5,
          '&:focus-within': { borderColor: theme.palette.text.secondary },
        }}
      >
        <SearchIcon sx={{ fontSize: 18, color: theme.palette.text.secondary }} />
        <InputBase
          value={q}
          onChange={(e) => update('q', e.target.value)}
          placeholder="Search projects"
          inputProps={{ 'aria-label': 'Search projects' }}
          sx={{ flex: 1, fontSize: '0.92rem' }}
        />
      </Box>

      {/* Filters */}
      <Box ref={bar} role="toolbar" aria-label="Filter projects" sx={{ display: 'flex', flexWrap: { xs: 'nowrap', sm: 'wrap' }, gap: 1, overflowX: 'auto', pb: 0.5, mb: 3.5, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
        <ButtonBase onClick={() => update('f', 'all')} aria-pressed={active === 'all'} sx={pill(active === 'all')}>
          All
        </ButtonBase>
        {available.map((x) => (
          <ButtonBase key={x.key} onClick={() => update('f', x.key)} aria-pressed={active === x.key} sx={pill(active === x.key)}>
            {x.label}
          </ButtonBase>
        ))}
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mb: 2.5 }}>
        <Typography component="h2" sx={{ fontSize: '1rem', fontWeight: 500 }}>
          {active === 'all' ? 'All projects' : FILTERS.find((x) => x.key === active)?.label}
        </Typography>
        <Typography component="span" aria-live="polite" sx={{ fontSize: '0.85rem', color: theme.palette.text.secondary, fontVariantNumeric: 'tabular-nums' }}>
          {visible.length}
        </Typography>
      </Box>

      {visible.length > 0 ? (
        <WorkGrid items={visible} />
      ) : (
        <Typography sx={{ color: theme.palette.text.secondary, fontSize: '0.9rem', py: 4 }}>Nothing matches “{q}”.</Typography>
      )}
    </Box>
  );
};

export default ProjectsPage;
