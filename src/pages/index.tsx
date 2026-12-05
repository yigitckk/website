// src/pages/index.tsx
import React, { useEffect, useState } from 'react';
import { Box, Typography, Link as MuiLink, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import frontMatter from 'front-matter';

import About, { TAGLINE } from '../components/About';
import Projects from '../components/Projects';
import Contact, { CONTACT_EMAIL } from '../components/Contact';
import Seo, { personJsonLd } from '../components/Seo';
import { tools } from '../data/tools';

declare const require: {
  context(
    path: string,
    deep?: boolean,
    filter?: RegExp
  ): {
    keys(): string[];
    <T>(id: string): T;
  };
};

const markdownFiles = require.context('../blog', false, /\.md$/);

interface Post {
  slug: string;
  title: string;
  uploadDate: string;
}

const SectionHead: React.FC<{ title: string; link?: { to: string; label: string; external?: boolean } }> = ({ title, link }) => {
  const theme = useTheme();
  return (
    <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, mb: 2 }}>
      <Typography variant="overline" component="h2" sx={{ color: theme.palette.text.secondary, letterSpacing: 2, fontWeight: 700 }}>
        {title}
      </Typography>
      {link && (
        <MuiLink
          {...(link.external ? { href: link.to } : { component: RouterLink, to: link.to })}
          sx={{ fontSize: '0.8rem', color: theme.palette.primary.main, fontFamily: 'monospace', whiteSpace: 'nowrap' }}
        >
          {link.label} →
        </MuiLink>
      )}
    </Box>
  );
};

/* Curated evidence: every number here must match the linked post (see docs/BRAND_STANDARD.md, "every claim measured"). */
const evidence: { title: string; result: string; links: { label: string; url: string }[] }[] = [
  {
    title: 'Nesting letter parts onto stock sheets',
    result: '109 real letter faces: 4 sheets laid out by hand, 2 with a true-shape heuristic (£291 → £146 of acrylic). CP-SAT on bounding rectangles: 3.',
    links: [
      { label: 'Case study', url: '/blog/nesting-letter-parts-heuristic-vs-or-tools' },
      { label: 'Free tool', url: '/tools/sheet-nesting/' },
    ],
  },
  {
    title: 'Cutting bars to length',
    result: '75 public instances: first-fit decreasing reaches the optimum on 18, column generation on 28, ALNS on 32. Letter returns of five real sign jobs: 45 strips → 44, the lower bound.',
    links: [
      { label: 'Case study', url: '/blog/cutting-stock-ffd-vs-column-generation' },
      { label: 'Free tool', url: '/tools/cut-list/' },
    ],
  },
  {
    title: 'When does a second machine pay off?',
    result: 'A CNC router 85% busy ships 7.6% of jobs late. A leased second router pays once a late job costs more than about $270.',
    links: [{ label: 'Simulation study', url: '/blog/discrete-event-simulation-second-machine' }],
  },
  {
    title: 'Forecasting spare parts that rarely move',
    result: '2,674 real part series: choosing the method per part cuts error 16.6% against an ERP-style average. 95% → 99% fill rate costs ~5× the capital.',
    links: [{ label: 'Audit write-up', url: '/blog/forecasting-a-part-that-moves-twice-a-year' }],
  },
  {
    title: 'Choosing between options with TOPSIS',
    result: 'Ten niches, seven criteria, 20,000 random weightings: one option stays in the top 3 94% of the time; the #1 at my own weights wins only 50% of nearby weightings.',
    links: [
      { label: 'MCDM study', url: '/blog/choosing-a-freelance-niche-with-topsis' },
      { label: 'Weight demo', url: '/demos/topsis-niche/index.html' },
    ],
  },
  {
    title: 'Chunk size in retrieval (RAG)',
    result: 'At a fixed 512-word context, ~100-word paragraphs win; 512-word chunks drop dense retrieval from 87% to 48%.',
    links: [{ label: 'Ablation', url: '/blog/chunk-size-vs-retrieval-quality' }],
  },
  {
    title: 'Queueing: why 90% busy hurts',
    result: 'One machine, random jobs: going from 80% to 90% busy takes the average wait from 4 h to 9 h.',
    links: [{ label: 'Learning note', url: '/blog/queueing-intuition-90-percent-busy' }],
  },
  {
    title: 'Sign CAD → fabrication pipeline',
    result: 'One spec file drives CAD, cut DXF, a technical PDF and renders behind QA gates; the first runs on new job types found 9 and then 8 real bugs.',
    links: [{ label: 'Retrospective', url: '/blog/3d-sign-visualization-what-i-built-so-far' }],
  },
];

const EvidenceSection: React.FC = () => {
  const theme = useTheme();
  return (
    <Box component="section" id="work" sx={{ mb: 8, scrollMarginTop: '88px' }}>
      <SectionHead title="Selected work" link={{ to: '/projects', label: 'All projects' }} />
      <Box sx={{ border: `1px solid ${theme.palette.divider}`, borderRadius: 2, backgroundColor: theme.palette.background.paper, overflow: 'hidden' }}>
        {evidence.map((e, i) => (
          <Box key={e.title} sx={{ p: 2, borderTop: i === 0 ? 'none' : `1px solid ${theme.palette.divider}` }}>
            <Typography component="h3" sx={{ fontWeight: 700, fontSize: '0.95rem', mb: 0.5 }}>
              {e.title}
            </Typography>
            <Typography variant="body2" sx={{ color: theme.palette.text.secondary, lineHeight: 1.65, mb: 0.75 }}>
              {e.result}
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {e.links.map((l) =>
                l.url.startsWith('/tools/') || l.url.startsWith('/demos/') ? (
                  <MuiLink key={l.url} href={l.url} sx={{ fontSize: '0.8rem', fontFamily: 'monospace', color: theme.palette.primary.main }}>
                    {l.label} →
                  </MuiLink>
                ) : (
                  <MuiLink key={l.url} component={RouterLink} to={l.url} sx={{ fontSize: '0.8rem', fontFamily: 'monospace', color: theme.palette.primary.main }}>
                    {l.label} →
                  </MuiLink>
                ),
              )}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

/* Product cards for the free static tools (plain <a>: they are not SPA routes). */
const ToolsStrip: React.FC = () => {
  const theme = useTheme();
  return (
    <Box component="section" id="tools" sx={{ mb: 8, scrollMarginTop: '88px' }}>
      <SectionHead title="Free tools" link={{ to: '/tools', label: 'All tools' }} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        {tools.map((t) => (
          <Box
            key={t.slug}
            component="a"
            href={t.url}
            sx={{
              display: 'block',
              textDecoration: 'none',
              color: 'inherit',
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 2,
              overflow: 'hidden',
              backgroundColor: theme.palette.background.paper,
              transition: 'border-color .15s ease',
              '&:hover': { borderColor: theme.palette.primary.main },
            }}
          >
            <Box component="img" src={t.cover} alt={t.coverAlt} width={1600} height={900} loading="lazy" decoding="async" sx={{ width: '100%', height: 'auto', aspectRatio: '16 / 9', display: 'block', borderBottom: `1px solid ${theme.palette.divider}` }} />
            <Box sx={{ p: 2 }}>
              <Typography component="h3" sx={{ fontWeight: 700, fontSize: '0.95rem', mb: 0.5 }}>
                {t.name}
              </Typography>
              <Typography variant="body2" sx={{ color: theme.palette.text.secondary, lineHeight: 1.6, mb: 0.75 }}>
                {t.proof}
              </Typography>
              <Typography component="span" sx={{ fontSize: '0.8rem', fontFamily: 'monospace', color: theme.palette.primary.main }}>
                Open the tool →
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

const AuditOffer: React.FC = () => {
  const theme = useTheme();
  return (
    <Box component="section" id="audit" sx={{ mb: 8, scrollMarginTop: '88px' }}>
      <SectionHead title="Offer: measured material & quote audit" />
      <Box sx={{ border: `1px solid ${theme.palette.primary.main}`, borderRadius: 2, backgroundColor: theme.palette.background.paper, p: { xs: 2, sm: 2.5 } }}>
        <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>
          For sign and laser shops: find out what your nesting and your quotes are costing you, on your own files.
        </Typography>
        <Typography variant="body2" sx={{ color: theme.palette.text.secondary, lineHeight: 1.7, mb: 1 }}>
          Send the cut files (DXF) from the last 4–8 weeks of jobs and how many sheets you actually used. You get back a one-page
          finding:
        </Typography>
        <Box component="ol" sx={{ pl: 2.5, m: 0, mb: 1.5, color: theme.palette.text.secondary }}>
          {[
            'how many sheets the same parts need when nested tightly, and the difference in money;',
            'cutting time estimated from cut length and pierce count, next to the times you quoted;',
            'where the money leaks, in one page you can act on.',
          ].map((li) => (
            <Typography key={li} component="li" variant="body2" sx={{ lineHeight: 1.7 }}>
              {li}
            </Typography>
          ))}
        </Box>
        <Typography variant="body2" sx={{ color: theme.palette.text.primary, lineHeight: 1.7, mb: 2 }}>
          The first five shops get it free, in exchange for permission to publish an anonymised case study (no shop or client names,
          no artwork).
        </Typography>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="contained" href={`mailto:${CONTACT_EMAIL}?subject=Material%20%26%20quote%20audit`}>
            Ask for an audit
          </Button>
          <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
            Rather do it yourself? The{' '}
            <MuiLink href="/tools/sheet-nesting/" sx={{ color: theme.palette.primary.main }}>
              nesting
            </MuiLink>{' '}
            and{' '}
            <MuiLink href="/tools/cut-list/" sx={{ color: theme.palette.primary.main }}>
              cut-list
            </MuiLink>{' '}
            tools are free and run in your browser.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

const RecentWritingSection: React.FC = () => {
  const theme = useTheme();
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    const slugs: string[] = markdownFiles.keys().map((f: string) => f.replace('./', '').replace('.md', ''));

    Promise.all(
      slugs.map((slug) =>
        import(`../blog/${slug}.md`).then((res) =>
          fetch(res.default)
            .then((r) => r.text())
            .then((text) => {
              const { attributes } = frontMatter<{ uploadDate?: string; title?: string }>(text);
              return {
                slug,
                title: attributes.title || slug.replace(/-/g, ' '),
                uploadDate: attributes.uploadDate || '',
              };
            }),
        ),
      ),
    ).then((results) => {
      const sorted = results
        .filter((p) => p.uploadDate)
        .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());
      setPosts(sorted);
    });
  }, []);

  if (posts.length === 0) return null;

  return (
    <Box component="section" id="writing" sx={{ mb: 8 }}>
      <SectionHead title="Latest writing" link={{ to: '/blog', label: `All posts (${posts.length})` }} />
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {posts.slice(0, 5).map((post) => (
          <Box
            component="li"
            key={post.slug}
            sx={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: 2,
              py: 1.25,
              borderBottom: `1px solid ${theme.palette.divider}`,
            }}
          >
            <MuiLink
              component={RouterLink}
              to={`/blog/${post.slug}`}
              underline="none"
              sx={{ fontWeight: 600, fontSize: '0.95rem', color: theme.palette.text.primary, '&:hover': { color: theme.palette.primary.main } }}
            >
              {post.title}
            </MuiLink>
            <Typography variant="caption" sx={{ color: theme.palette.text.secondary, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
              {new Date(post.uploadDate).toLocaleDateString('en-GB', { year: 'numeric', month: 'short' })}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

const HomePage: React.FC = () => {
  const theme = useTheme();

  return (
    <Box>
      <Seo
        title="Yiğit Çelik — optimisation & applied AI for small manufacturers"
        description={`${TAGLINE} Industrial-engineering student: free sheet-nesting and cut-list tools, measured material & quote audits, case studies in OR, simulation, forecasting and RAG.`}
        path="/"
        type="profile"
        image="/images/og/home.png"
        jsonLd={personJsonLd}
      />
      <About />
      <Box sx={{ mt: 4 }} />
      <EvidenceSection />
      <ToolsStrip />
      <AuditOffer />
      <RecentWritingSection />
      <Box id="projects" sx={{ mb: theme.spacing(8) }}>
        <Projects compact />
      </Box>
      <Box id="contact" sx={{ scrollMarginTop: '88px' }}>
        <Contact />
      </Box>
    </Box>
  );
};

export default HomePage;
