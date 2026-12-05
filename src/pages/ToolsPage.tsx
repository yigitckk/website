// src/pages/ToolsPage.tsx — /tools: the free static tools as product cards (template: docs/BRAND_STANDARD.md §7)
import React from 'react';
import { Box, Typography, Link as MuiLink, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import Seo from '../components/Seo';
import { CONTACT_EMAIL } from '../components/Contact';
import { SITE_URL } from '../data/projects';
import { tools, Tool } from '../data/tools';

const LEVELS = [
  { tag: 'Optimal', key: 'ok', text: 'Nothing can use less material. Stop looking.' },
  { tag: 'Within 1', key: 'near', text: 'At most one sheet or bar above the best possible; often already optimal.' },
  { tag: 'Heuristic', key: 'heur', text: 'A better plan may exist; the tool says what to try.' },
] as const;

const ToolCard: React.FC<{ tool: Tool }> = ({ tool }) => {
  const theme = useTheme();
  const mono = { fontFamily: 'monospace', fontSize: '0.8rem' };
  return (
    <Box
      component="article"
      sx={{
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 2,
        backgroundColor: theme.palette.background.paper,
        overflow: 'hidden',
        transition: 'border-color .15s ease',
        '&:hover': { borderColor: theme.palette.primary.main },
      }}
    >
      <Box component="a" href={tool.url} sx={{ display: 'block', aspectRatio: '16 / 9', backgroundColor: '#f7f7f5', borderBottom: `1px solid ${theme.palette.divider}` }}>
        <Box component="img" src={tool.cover} alt={tool.coverAlt} width={1600} height={900} loading="lazy" decoding="async" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </Box>
      <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, mb: 0.75 }}>
          <Typography component="h2" sx={{ fontWeight: 700, fontSize: '1.2rem' }}>
            <MuiLink href={tool.url} underline="hover" sx={{ color: theme.palette.text.primary }}>
              {tool.name}
            </MuiLink>
          </Typography>
          <Box component="span" sx={{ ...mono, fontSize: '0.7rem', px: 1, py: 0.25, borderRadius: 999, border: `1px solid ${theme.palette.primary.main}`, color: theme.palette.primary.main, whiteSpace: 'nowrap' }}>
            shipped · free
          </Box>
        </Box>
        <Typography sx={{ fontSize: '1rem', lineHeight: 1.55, mb: 1 }}>{tool.pitch}</Typography>
        <Typography variant="body2" sx={{ color: theme.palette.text.secondary, lineHeight: 1.65, mb: 1.5 }}>
          <Box component="b" sx={{ color: theme.palette.text.primary }}>For </Box>
          {tool.who.charAt(0).toLowerCase() + tool.who.slice(1)}
        </Typography>
        <Box component="dl" sx={{ m: 0, mb: 2, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '120px 1fr' }, columnGap: 2, rowGap: { xs: 0.25, sm: 1 } }}>
          {[
            ['Measured', tool.proof],
            ['You get', tool.gives.join(' · ')],
            ['Is it optimal?', tool.quality],
          ].map(([k, v]) => (
            <React.Fragment key={k}>
              <Typography component="dt" sx={{ ...mono, color: theme.palette.text.secondary, pt: { xs: 0.75, sm: 0.25 } }}>
                {k}
              </Typography>
              <Typography component="dd" variant="body2" sx={{ m: 0, lineHeight: 1.6 }}>
                {v}
              </Typography>
            </React.Fragment>
          ))}
        </Box>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="contained" href={tool.url} sx={{ minHeight: 40 }}>
            Open the tool
          </Button>
          <MuiLink component={RouterLink} to={tool.study.url} sx={{ ...mono, color: theme.palette.primary.main }}>
            {tool.study.label} →
          </MuiLink>
          <MuiLink component={RouterLink} to={`/projects/${tool.project}`} sx={{ ...mono, color: theme.palette.primary.main }}>
            Project page →
          </MuiLink>
          <MuiLink href={tool.repo} target="_blank" rel="noopener noreferrer" sx={{ ...mono, color: theme.palette.primary.main }}>
            Code on GitHub ↗
          </MuiLink>
        </Box>
      </Box>
    </Box>
  );
};

const ToolsPage: React.FC = () => {
  const theme = useTheme();
  const dark = theme.palette.mode === 'dark';
  // pass / info / warning-text tokens (docs/BRAND_STANDARD.md §4)
  const col = { ok: dark ? '#4ade80' : '#1b7f3b', near: theme.palette.secondary.main, heur: dark ? '#fbbf24' : '#b45309' };
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Free tools — Yiğit Çelik',
    url: `${SITE_URL}/tools`,
    hasPart: tools.map((t) => ({ '@type': 'WebApplication', name: t.name, url: `${SITE_URL}${t.url}`, applicationCategory: 'BusinessApplication', operatingSystem: 'Any (web browser)', offers: { '@type': 'Offer', price: '0' } })),
  };
  return (
    <Box sx={{ py: 4 }}>
      <Seo
        title="Free tools — Yiğit Çelik"
        description="Free browser tools for sign shops and fabricators: true-shape sheet nesting from DXF and a cut-list optimiser for bars and tubes. Files stay on your computer, and every result says how close it is to the best possible."
        path="/tools"
        image="/images/projects/sheet-nesting-tool/og.jpg"
        jsonLd={jsonLd}
      />
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700, fontSize: { xs: '1.6rem', sm: '2rem' }, mb: 1 }}>
        Free tools
      </Typography>
      <Typography variant="body1" sx={{ color: theme.palette.text.secondary, mb: 1.5, lineHeight: 1.7 }}>
        Small tools for one expensive question in a shop: how much material does this job really need? Each one runs the method from a
        published benchmark, in your browser, and tells you how close its answer is to the best possible.
      </Typography>
      <Typography variant="body2" sx={{ color: theme.palette.text.secondary, mb: 4 }}>
        No sign-up, no tracking. Files and lists never leave your computer.
      </Typography>

      <Box sx={{ display: 'grid', gap: 3, mb: 6 }}>
        {tools.map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </Box>

      <Box component="section" sx={{ mb: 6 }}>
        <Typography variant="overline" component="h2" sx={{ color: theme.palette.text.secondary, letterSpacing: 2, fontWeight: 700, display: 'block', mb: 1.5 }}>
          Every result carries one of three labels
        </Typography>
        <Box sx={{ border: `1px solid ${theme.palette.divider}`, borderRadius: 2, backgroundColor: theme.palette.background.paper, overflow: 'hidden' }}>
          {LEVELS.map((l, i) => (
            <Box key={l.key} sx={{ display: 'flex', gap: 2, alignItems: 'baseline', p: 2, borderTop: i ? `1px solid ${theme.palette.divider}` : 'none' }}>
              <Box component="span" sx={{ fontFamily: 'monospace', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', px: 1, py: 0.25, borderRadius: 999, border: '1px solid currentColor', color: col[l.key], whiteSpace: 'nowrap', minWidth: 92, textAlign: 'center' }}>
                {l.tag}
              </Box>
              <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                {l.text}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      <Box component="section" sx={{ border: `1px solid ${theme.palette.primary.main}`, borderRadius: 2, backgroundColor: theme.palette.background.paper, p: { xs: 2, sm: 2.5 } }}>
        <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>
          Want the numbers for your own shop?
        </Typography>
        <Typography variant="body2" sx={{ color: theme.palette.text.secondary, lineHeight: 1.7, mb: 2 }}>
          In a free measured material audit I run your last 4–8 weeks of cut files or cut lists and compare what you bought with what the
          same parts need, in money, on one page. Free for the first five shops, in exchange for an anonymised case study.{' '}
          <MuiLink component={RouterLink} to="/#audit" sx={{ color: theme.palette.primary.main }}>
            What the audit covers
          </MuiLink>
          .
        </Typography>
        <Button variant="contained" href={`mailto:${CONTACT_EMAIL}?subject=Free%20material%20audit`}>
          Ask for a free audit
        </Button>
      </Box>
    </Box>
  );
};

export default ToolsPage;
