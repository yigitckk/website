// src/components/ListBits.tsx — the calm list primitives shared by the home page, /projects and /about:
// SmartLink (SPA route, static page or external URL), Section (1 px divider + plain label + muted "See all"),
// Row (title + one muted line + right-aligned date/tag), WorkCard / WorkGrid (project cards) and Pillars.
// One sans (Inter) throughout; mono only for code names and numbers (BRAND_STANDARD §3).
import React from 'react';
import { Box, Typography, Link as MuiLink } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { WorkItem, STARS_CHECKED, filterLabel } from '../data/build';

export const isStatic = (url: string) => url.startsWith('/tools/') || url.startsWith('/demos/');
export const isExternal = (url: string) => url.startsWith('http');

/** One link component for SPA routes, static pages and external URLs. */
export const SmartLink: React.FC<{ to: string; sx?: object; children: React.ReactNode; underline?: 'none' | 'hover' | 'always'; ariaLabel?: string }> = ({
  to,
  sx,
  children,
  underline = 'none',
  ariaLabel,
}) =>
  isExternal(to) ? (
    <MuiLink href={to} target="_blank" rel="noopener noreferrer" underline={underline} sx={sx} aria-label={ariaLabel}>
      {children}
    </MuiLink>
  ) : isStatic(to) ? (
    <MuiLink href={to} underline={underline} sx={sx} aria-label={ariaLabel}>
      {children}
    </MuiLink>
  ) : (
    <MuiLink component={RouterLink} to={to} underline={underline} sx={sx} aria-label={ariaLabel}>
      {children}
    </MuiLink>
  );

export const fmtMonth = (d: string) => {
  if (/^\d{4}$/.test(d)) return d;
  const [y, m] = d.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, 1)).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
};

export const Section: React.FC<{ id: string; title: string; link?: { to: string; label: string }; children: React.ReactNode; first?: boolean }> = ({
  id,
  title,
  link,
  children,
  first,
}) => {
  const theme = useTheme();
  return (
    <Box component="section" id={id} sx={{ py: { xs: 4, sm: 5 }, borderTop: first ? 'none' : `1px solid ${theme.palette.divider}`, scrollMarginTop: '24px' }}>
      <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
        <Typography component="h2" sx={{ fontSize: '1rem', fontWeight: 600, color: theme.palette.text.primary }}>
          {title}
        </Typography>
        {link && (
          <SmartLink to={link.to} sx={{ fontSize: '0.875rem', color: theme.palette.text.secondary, whiteSpace: 'nowrap', '&:hover': { color: theme.palette.text.primary } }}>
            {link.label}
          </SmartLink>
        )}
      </Box>
      {children}
    </Box>
  );
};

/** A list row: title + one muted line on the left, a date or tag on the right. */
export const Row: React.FC<{ to: string; title: React.ReactNode; sub: React.ReactNode; right?: React.ReactNode }> = ({ to, title, sub, right }) => {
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
          py: 1.25,
          color: 'inherit',
          '&:hover .row-title': { color: theme.palette.primary.main },
        }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography className="row-title" sx={{ fontSize: '1rem', fontWeight: 500, color: theme.palette.text.primary, lineHeight: 1.5, transition: 'color .15s ease' }}>
            {title}
          </Typography>
          <Typography
            sx={{
              fontSize: '0.9375rem',
              color: theme.palette.text.secondary,
              lineHeight: 1.6,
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
          <Typography component="span" sx={{ fontSize: '0.875rem', color: theme.palette.text.secondary, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
            {right}
          </Typography>
        )}
      </SmartLink>
    </Box>
  );
};

const domainOf = (url: string) => (isExternal(url) ? new URL(url).hostname.replace(/^www\./, '') : 'yigitc.tech');

/** Project card (cobanov-style, no box): 16:9 rounded cover, title (+ stars when > 0), ≤ 2 muted lines,
 *  footer "year · category" left and the domain right; then "Project site →" when the item has a `site` (unset for
 *  now: per-project microsites are built separately). BRAND_STANDARD §6. */
export const WorkCard: React.FC<{ item: WorkItem }> = ({ item }) => {
  const theme = useTheme();
  const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  return (
    <>
      <SmartLink
        to={item.url}
        sx={{
          display: 'block',
          color: 'inherit',
          '&:hover .cover, &:focus-visible .cover': { borderColor: theme.palette.text.secondary },
          '&:hover .w-title': { color: theme.palette.primary.main },
        }}
      >
        <Box
          className="cover"
          sx={{
            aspectRatio: '16 / 9',
            borderRadius: '10px',
            overflow: 'hidden',
            border: `1px solid ${theme.palette.divider}`,
            backgroundColor: '#0d0f14',
            transition: 'border-color .15s ease',
            mb: 1.5,
          }}
        >
          <Box
            component="img"
            src={item.cover}
            alt=""
            loading="lazy"
            decoding="async"
            width={1200}
            height={675}
            sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1.5 }}>
          <Typography className="w-title" component="h3" sx={{ fontSize: '1rem', fontWeight: 600, lineHeight: 1.45, color: theme.palette.text.primary, transition: 'color .15s ease' }}>
            {item.title}
          </Typography>
          {item.stars ? (
            <Typography component="span" title={`GitHub stars, checked ${STARS_CHECKED}`} sx={{ fontFamily: mono, fontSize: '0.8rem', color: theme.palette.text.secondary, whiteSpace: 'nowrap' }}>
              ★ {item.stars}
            </Typography>
          ) : null}
        </Box>
        <Typography
          sx={{
            fontSize: '0.9375rem',
            color: theme.palette.text.secondary,
            lineHeight: 1.6,
            mt: 0.5,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            minHeight: '3rem',
          }}
        >
          {item.line}
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mt: 1, fontSize: '0.8125rem', color: theme.palette.text.secondary, fontVariantNumeric: 'tabular-nums' }}>
          <span>
            {item.year} · {filterLabel(item.cat)}
          </span>
          <span>{domainOf(item.url)}</span>
        </Box>
      </SmartLink>
      {/* Placeholder: per-project microsite link, shown once `site` is set in build.ts / projects.json. */}
      {item.site && (
        <SmartLink to={item.site} sx={{ display: 'inline-block', mt: 0.75, fontSize: '0.875rem', color: theme.palette.primary.main }} underline="hover">
          Project site →
        </SmartLink>
      )}
    </>
  );
};

/** Two columns ≥ 600 px, one on mobile. */
export const WorkGrid: React.FC<{ items: WorkItem[] }> = ({ items }) => (
  <Box component="ul" sx={{ p: 0, m: 0, listStyle: 'none', display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, columnGap: 3, rowGap: { xs: 4, sm: 5 } }}>
    {items.map((w) => (
      <Box component="li" key={w.key} sx={{ minWidth: 0 }}>
        <WorkCard item={w} />
      </Box>
    ))}
  </Box>
);

/** The three pillars with one line each (/about). The home page shows only the names, as one line under the hero. */
export const Pillars: React.FC<{ pillars: { name: string; line: string }[] }> = ({ pillars }) => {
  const theme = useTheme();
  return (
    <Box component="ul" sx={{ p: 0, m: 0, listStyle: 'none', display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: { xs: 1.5, sm: 3 } }}>
      {pillars.map((p) => (
        <Box component="li" key={p.name}>
          <Typography component="h3" sx={{ fontSize: '1rem', fontWeight: 600, color: theme.palette.text.primary, mb: 0.25 }}>
            {p.name}
          </Typography>
          <Typography sx={{ fontSize: '0.9375rem', color: theme.palette.text.secondary, lineHeight: 1.6 }}>{p.line}</Typography>
        </Box>
      ))}
    </Box>
  );
};
