// src/pages/index.tsx — home, one plain page: hero (headline, two lines, the pillars as one line) → things I build →
// writing → libraries → highlights → get in touch (docs/BRAND_STANDARD.md §1). Layout follows a cobanov.dev-style
// personal site: plain section labels, a muted "See all" on the right, rows of title + one line + date, no motion.
// Numbers repeated here must match their source post (BRAND_STANDARD §2).
import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import frontMatter from 'front-matter';

import { HERO, TAGLINE } from '../components/About';
import Contact from '../components/Contact';
import Seo, { personJsonLd } from '../components/Seo';
import { Section, Row, WorkGrid, fmtMonth } from '../components/ListBits';
import { selected, pillars, libraries } from '../data/build';
import { highlights } from '../data/highlights';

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

/* Writing: front matter of src/blog/*.md (archived posts live in src/blog/_archive/ and are not picked up). */
const usePosts = () => {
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

const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const HomePage: React.FC = () => {
  const theme = useTheme();
  const posts = usePosts();

  return (
    <Box>
      <Seo
        title="Yiğit Çelik — AI engineering, ML engineering and agentic development"
        description={`${TAGLINE} Write-ups and projects with evaluation sets, honest baselines and human labels: retrieval (RAG), LLM evaluation and agents.`}
        path="/"
        type="profile"
        image="/images/og/home.png"
        jsonLd={personJsonLd}
      />

      {/* Hero: one headline, two short lines, the three pillars as one muted line. */}
      <Box component="section" sx={{ pt: { xs: 4, sm: 7 }, pb: { xs: 5, sm: 6 }, maxWidth: 680 }}>
        <Typography component="h1" sx={{ fontSize: { xs: '1.625rem', sm: '2rem' }, fontWeight: 600, lineHeight: 1.25, letterSpacing: '-0.015em', color: theme.palette.text.primary, mb: 2 }}>
          {HERO.headline}
        </Typography>
        {HERO.lines.map((l) => (
          <Typography key={l.slice(0, 20)} sx={{ color: theme.palette.text.primary, fontSize: { xs: '1rem', sm: '1.0625rem' }, lineHeight: 1.6, mb: 1 }}>
            {l}
          </Typography>
        ))}
        <Typography sx={{ color: theme.palette.text.secondary, fontSize: '0.9375rem', lineHeight: 1.6, mt: 2 }}>{pillars.map((p) => p.name).join(' · ')}</Typography>
      </Box>

      <Section id="build" title="Things I build" link={{ to: '/projects', label: 'All projects' }}>
        <WorkGrid items={selected} />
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

      {libraries.length > 0 && (
        <Section id="libraries" title="Libraries">
          <Box component="ul" sx={{ p: 0, m: 0 }}>
            {libraries.map((r) => (
              <Row key={r.name} to={r.url} title={<Box component="span" sx={{ fontFamily: mono, fontSize: '0.9375rem' }}>{r.name}</Box>} sub={r.line} right={r.status} />
            ))}
          </Box>
        </Section>
      )}

      <Section id="highlights" title="Highlights" link={{ to: '/highlights', label: `See all ${highlights.length}` }}>
        <Box component="ul" sx={{ p: 0, m: 0 }}>
          {highlights.slice(0, 5).map((h) => (
            <Row key={h.title} to={h.url} title={h.title} sub={h.where} right={fmtMonth(h.date)} />
          ))}
        </Box>
      </Section>

      <Box id="contact" sx={{ py: { xs: 4, sm: 5 }, borderTop: `1px solid ${theme.palette.divider}`, scrollMarginTop: '24px' }}>
        <Contact />
      </Box>
    </Box>
  );
};

export default HomePage;
