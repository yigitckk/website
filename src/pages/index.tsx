// src/pages/index.tsx — home: hero → problems I work on → things I build → measured results → writing → offer → open source → highlights → contact.
// Layout and rhythm follow a calm one-column personal site (see Obsidian "Rol_Model_Mert_Cobanov_*" for what we took and
// what we didn't). Numbers repeated here must match their source post (docs/BRAND_STANDARD.md §2).
import React, { useEffect, useState } from 'react';
import { Box, Typography, Link as MuiLink, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import frontMatter from 'front-matter';

import { HERO, TAGLINE } from '../components/About';
import Contact, { CONTACT_EMAIL } from '../components/Contact';
import Seo, { personJsonLd } from '../components/Seo';
import projectsData from '../data/projects.json';
import { highlights, openSource } from '../data/highlights';
import { families } from '../data/direction';

declare const require: {
  context(path: string, deep?: boolean, filter?: RegExp): { keys(): string[]; <T>(id: string): T };
};

const markdownFiles = require.context('../blog', false, /\.md$/);

interface Post {
  slug: string;
  title: string;
  summary: string;
  uploadDate: string;
}

const isStatic = (url: string) => url.startsWith('/tools/') || url.startsWith('/demos/');
const isExternal = (url: string) => url.startsWith('http');

/** One link component for SPA routes, static pages and external URLs. */
const SmartLink: React.FC<{ to: string; sx?: object; children: React.ReactNode; underline?: 'none' | 'hover' | 'always' }> = ({ to, sx, children, underline = 'none' }) =>
  isExternal(to) ? (
    <MuiLink href={to} target="_blank" rel="noopener noreferrer" underline={underline} sx={sx}>
      {children}
    </MuiLink>
  ) : isStatic(to) ? (
    <MuiLink href={to} underline={underline} sx={sx}>
      {children}
    </MuiLink>
  ) : (
    <MuiLink component={RouterLink} to={to} underline={underline} sx={sx}>
      {children}
    </MuiLink>
  );

const fmtMonth = (d: string) => {
  if (/^\d{4}$/.test(d)) return d;
  const [y, m] = d.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, 1)).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
};

const Section: React.FC<{ id: string; title: string; link?: { to: string; label: string }; children: React.ReactNode }> = ({ id, title, link, children }) => {
  const theme = useTheme();
  return (
    <Box component="section" id={id} sx={{ py: { xs: 4, sm: 5 }, borderTop: `1px solid ${theme.palette.divider}`, scrollMarginTop: '88px' }}>
      <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
        <Typography component="h2" sx={{ fontSize: '1rem', fontWeight: 500, color: theme.palette.text.primary }}>
          {title}
        </Typography>
        {link && (
          <SmartLink to={link.to} sx={{ fontSize: '0.85rem', color: theme.palette.text.secondary, whiteSpace: 'nowrap', '&:hover': { color: theme.palette.text.primary } }}>
            {link.label}
          </SmartLink>
        )}
      </Box>
      {children}
    </Box>
  );
};

/** A list row: title + one muted line on the left, a date or tag on the right. */
const Row: React.FC<{ to: string; title: React.ReactNode; sub: React.ReactNode; right?: React.ReactNode }> = ({ to, title, sub, right }) => {
  const theme = useTheme();
  return (
    <Box component="li" sx={{ listStyle: 'none' }}>
      <SmartLink
        to={to}
        sx={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 2,
          py: 1.1,
          color: 'inherit',
          '&:hover .row-title': { color: theme.palette.primary.main },
        }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography className="row-title" sx={{ fontSize: '0.95rem', color: theme.palette.text.primary, lineHeight: 1.45, transition: 'color .15s ease' }}>
            {title}
          </Typography>
          <Typography
            sx={{
              fontSize: '0.85rem',
              color: theme.palette.text.secondary,
              lineHeight: 1.5,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: { xs: 2, sm: 1 },
              WebkitBoxOrient: 'vertical',
            }}
          >
            {sub}
          </Typography>
        </Box>
        {right && (
          <Typography component="span" sx={{ fontSize: '0.8rem', color: theme.palette.text.secondary, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
            {right}
          </Typography>
        )}
      </SmartLink>
    </Box>
  );
};

/* ---------------- Things I build: two slow marquee rows of real screenshots/renders ---------------- */

type Tile = { slug: string; title: string; url: string; cover: string; alt: string; w: number; h: number };
const tile = (slug: string, url: string, w = 1600, h = 900): Tile => {
  const p = projectsData.projects.find((x) => x.slug === slug)!;
  return { slug, title: p.title.split(' — ')[0], url, cover: p.cover, alt: p.coverAlt || p.title, w, h };
};
const rowA: Tile[] = [
  tile('sheet-nesting-tool', '/tools/sheet-nesting/'),
  tile('field-service-route-optimizer', '/projects/field-service-route-optimizer'),
  tile('cut-list-tool', '/tools/cut-list/'),
  tile('f1-strategy-lab', '/projects/f1-strategy-lab'),
  tile('vendor-selection-mcdm', '/projects/vendor-selection-mcdm'),
  tile('job-queue', '/projects/job-queue'),
];
const rowB: Tile[] = [
  tile('signage-cad-fabrication-pipeline', '/projects/signage-cad-fabrication-pipeline'),
  tile('halo-lit-channel-letter-sign', '/projects/halo-lit-channel-letter-sign', 1600, 899),
  tile('hexagon-metal-logo-sign-halo-lit', '/projects/hexagon-metal-logo-sign-halo-lit', 1400, 1000),
  tile('storefront-sign-etsy-listing-gallery', '/projects/storefront-sign-etsy-listing-gallery', 1800, 1350),
  tile('lobby-3d-logo-sign-metal-finishes', '/projects/lobby-3d-logo-sign-metal-finishes', 1600, 1143),
  tile('wallpaper-true-scale-room-renders', '/projects/wallpaper-true-scale-room-renders', 1800, 1200),
];

const MarqueeRow: React.FC<{ tiles: Tile[]; reverse?: boolean; seconds: number }> = ({ tiles, reverse, seconds }) => {
  const theme = useTheme();
  const H = { xs: 150, sm: 200 };
  const renderTile = (t: Tile, i: number, hidden: boolean) => (
    <Box
      key={`${t.slug}-${i}`}
      {...(isStatic(t.url) ? { component: 'a' as const, href: t.url } : { component: RouterLink, to: t.url })}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      aria-label={hidden ? undefined : t.title}
      sx={{
        position: 'relative',
        flex: 'none',
        height: H,
        aspectRatio: `${t.w} / ${t.h}`,
        borderRadius: '10px',
        overflow: 'hidden',
        border: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper,
        display: 'block',
        '&:hover .cap, &:focus-visible .cap': { opacity: 1 },
        '&:hover, &:focus-visible': { borderColor: theme.palette.primary.main },
      }}
    >
      <Box component="img" src={t.cover} alt={hidden ? '' : t.alt} loading="lazy" decoding="async" width={t.w} height={t.h} sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      <Box
        className="cap"
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          px: 1.25,
          py: 0.75,
          fontSize: '0.78rem',
          color: '#e9ebee',
          backgroundColor: 'rgba(22,24,29,0.82)',
          opacity: 0,
          transition: 'opacity .15s ease',
        }}
      >
        {t.title}
      </Box>
    </Box>
  );
  return (
    <Box
      sx={{
        overflow: 'hidden',
        '&:hover .track, &:focus-within .track': { animationPlayState: 'paused' },
        '@media (prefers-reduced-motion: reduce)': { overflowX: 'auto' },
      }}
    >
      <Box
        className="track"
        sx={{
          display: 'flex',
          gap: 1.5,
          width: 'max-content',
          animation: `${reverse ? 'marqueeR' : 'marqueeL'} ${seconds}s linear infinite`,
          '@keyframes marqueeL': { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(calc(-50% - 6px))' } },
          '@keyframes marqueeR': { from: { transform: 'translateX(calc(-50% - 6px))' }, to: { transform: 'translateX(0)' } },
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}
      >
        {tiles.map((t, i) => renderTile(t, i, false))}
        {tiles.map((t, i) => renderTile(t, i + tiles.length, true))}
      </Box>
    </Box>
  );
};

const ThingsIBuild: React.FC = () => (
  <Section id="build" title="Things I build" link={{ to: '/projects', label: `See all ${projectsData.projects.length}` }}>
    {/* Full-bleed inside the 720 px column, faded at both edges. */}
    <Box
      sx={{
        mx: { xs: -2.5, sm: -3 },
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        maskImage: 'linear-gradient(to right, transparent, #000 4%, #000 96%, transparent)',
        WebkitMaskImage: 'linear-gradient(to right, transparent, #000 4%, #000 96%, transparent)',
      }}
    >
      <MarqueeRow tiles={rowA} seconds={70} />
      <MarqueeRow tiles={rowB} seconds={80} reverse />
    </Box>
  </Section>
);

/* ---------------- Measured results ---------------- */

const results: { title: string; result: string; url: string; tag: string }[] = [
  {
    title: 'Nesting letter parts onto stock sheets',
    result: '109 real letter faces: 4 sheets by hand, 2 with a true-shape heuristic (£291 → £146 of acrylic).',
    url: '/blog/nesting-letter-parts-heuristic-vs-or-tools',
    tag: 'cutting',
  },
  {
    title: 'Forecasting spare parts that rarely move',
    result: '2,674 real part series: choosing the method per part cuts error 16.6% against an ERP-style average.',
    url: '/blog/forecasting-a-part-that-moves-twice-a-year',
    tag: 'stock',
  },
  {
    title: 'When does a second machine pay off?',
    result: 'A CNC router 85% busy ships 7.6% of jobs late; a second one pays once a late job costs more than about $270.',
    url: '/blog/discrete-event-simulation-second-machine',
    tag: 'capacity',
  },
  {
    title: 'Cutting bars to length',
    result: '75 public instances: first-fit decreasing reaches the optimum on 18, column generation on 28, ALNS on 32.',
    url: '/blog/cutting-stock-ffd-vs-column-generation',
    tag: 'cutting',
  },
  {
    title: 'Chunk size in retrieval (RAG)',
    result: 'At a fixed 512-word context, 512-word chunks drop dense retrieval from 87% to 48%.',
    url: '/blog/chunk-size-vs-retrieval-quality',
    tag: 'LLM',
  },
];

/* ---------------- Writing (front matter of src/blog/*.md) ---------------- */

const useposts = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  useEffect(() => {
    const slugs: string[] = markdownFiles.keys().map((f: string) => f.replace('./', '').replace('.md', ''));
    Promise.all(
      slugs.map((slug) =>
        import(`../blog/${slug}.md`).then((res) =>
          fetch(res.default)
            .then((r) => r.text())
            .then((text) => {
              const { attributes } = frontMatter<{ uploadDate?: string; title?: string; summary?: string }>(text);
              return { slug, title: attributes.title || slug.replace(/-/g, ' '), summary: attributes.summary || '', uploadDate: attributes.uploadDate || '' };
            }),
        ),
      ),
    ).then((r) => setPosts(r.filter((p) => p.uploadDate).sort((a, b) => b.uploadDate.localeCompare(a.uploadDate))));
  }, []);
  return posts;
};

/* ---------------- Page ---------------- */

const HomePage: React.FC = () => {
  const theme = useTheme();
  const posts = useposts();
  const muted = theme.palette.text.secondary;

  return (
    <Box>
      <Seo
        title="Yiğit Çelik — applied AI & ML, measured"
        description={`${TAGLINE} Industrial-engineering student: free sheet-nesting and cut-list tools, measured material & quote audits, case studies in forecasting, cutting, scheduling, simulation and RAG.`}
        path="/"
        type="profile"
        image="/images/og/home.png"
        jsonLd={personJsonLd}
      />

      {/* Hero */}
      <Box component="section" sx={{ pt: { xs: 3, sm: 5 }, pb: { xs: 4, sm: 5 } }}>
        <Typography component="h1" sx={{ fontSize: { xs: '1.15rem', sm: '1.2rem' }, fontWeight: 500, color: theme.palette.text.primary, mb: 1 }}>
          {HERO.headline}
        </Typography>
        <Typography sx={{ color: muted, fontSize: { xs: '0.98rem', sm: '1.02rem' }, lineHeight: 1.7, maxWidth: 600 }}>
          {HERO.intro} {HERO.more}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2.5, mt: 2 }}>
          {[
            { to: '/direction', label: 'Problems I work on' },
            { to: '/agenda', label: '2027 agenda' },
            { to: '/tools', label: 'Free tools' },
            { to: '/about', label: 'About' },
            { to: '/now', label: 'What I’m doing now' },
          ].map((l) => (
            <SmartLink key={l.to} to={l.to} sx={{ fontSize: '0.88rem', color: theme.palette.primary.main }}>
              {l.label} →
            </SmartLink>
          ))}
        </Box>
      </Box>

      <Section id="problems" title="Problems I work on" link={{ to: '/direction', label: 'Direction' }}>
        <Box component="ul" sx={{ p: 0, m: 0 }}>
          {families.map((f) => (
            <Row key={f.key} to={`/direction#${f.key}`} title={f.name} sub={f.question} right={`${f.evidence.filter((e) => e.status === 'shipped').length} shipped`} />
          ))}
        </Box>
      </Section>

      <ThingsIBuild />

      <Section id="results" title="Measured results" link={{ to: '/projects', label: 'All projects' }}>
        <Box component="ul" sx={{ p: 0, m: 0 }}>
          {results.map((r) => (
            <Row key={r.title} to={r.url} title={r.title} sub={r.result} right={r.tag} />
          ))}
        </Box>
      </Section>

      {posts.length > 0 && (
        <Section id="writing" title="Writing" link={{ to: '/blog', label: `See all ${posts.length}` }}>
          <Box component="ul" sx={{ p: 0, m: 0 }}>
            {posts.slice(0, 6).map((p) => (
              <Row key={p.slug} to={`/blog/${p.slug}`} title={p.title} sub={p.summary} right={fmtMonth(p.uploadDate)} />
            ))}
          </Box>
        </Section>
      )}

      <Section id="audit" title="Offer: measured material & quote audit">
        <Typography sx={{ fontSize: '0.95rem', color: theme.palette.text.primary, lineHeight: 1.7, mb: 1 }}>
          For sign and laser shops: send the cut files (DXF) from the last 4–8 weeks and the sheets you actually used. You get one page back:
          the sheets the same parts need when nested tightly, cutting time against your quoted time, and where the money leaks.
        </Typography>
        <Typography sx={{ fontSize: '0.88rem', color: muted, lineHeight: 1.7, mb: 2 }}>
          The first five shops get it free, in exchange for an anonymised case study (no shop or client names, no artwork).
        </Typography>
        <Button variant="outlined" size="small" href={`mailto:${CONTACT_EMAIL}?subject=Material%20%26%20quote%20audit`}>
          Ask for an audit
        </Button>
      </Section>

      <Section id="code" title="Open source" link={{ to: 'https://github.com/yigitckk', label: 'GitHub' }}>
        <Box component="ul" sx={{ p: 0, m: 0 }}>
          {openSource.map((r) => (
            <Row
              key={r.name}
              to={r.url}
              title={<Box component="span" sx={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace', fontSize: '0.9rem' }}>{r.name}</Box>}
              sub={r.desc}
              right={r.lang}
            />
          ))}
        </Box>
      </Section>

      <Section id="highlights" title="Highlights" link={{ to: '/highlights', label: `See all ${highlights.length}` }}>
        <Box component="ul" sx={{ p: 0, m: 0 }}>
          {highlights.slice(0, 5).map((h) => (
            <Row key={h.title} to={h.url} title={h.title} sub={h.where} right={fmtMonth(h.date)} />
          ))}
        </Box>
      </Section>

      <Box id="contact" sx={{ py: { xs: 4, sm: 5 }, borderTop: `1px solid ${theme.palette.divider}`, scrollMarginTop: '88px' }}>
        <Contact />
      </Box>
    </Box>
  );
};

export default HomePage;
