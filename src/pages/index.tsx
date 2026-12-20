// src/pages/index.tsx — home, one calm page: hero → what I work on → things I build → writing → open source →
// highlights → get in touch (docs/BRAND_STANDARD.md §1). Layout follows a cobanov.dev-style personal site: plain
// section labels, a muted "See all" on the right, rows of title + one line + date, no cards, no motion.
// Numbers repeated here must match their source post (BRAND_STANDARD §2).
import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import frontMatter from 'front-matter';

import { HERO, TAGLINE } from '../components/About';
import Contact from '../components/Contact';
import Seo, { personJsonLd } from '../components/Seo';
import { Section, Row, WorkGrid, Pillars, fmtMonth } from '../components/ListBits';
import { work, selected, pillars, areas } from '../data/build';
import { highlights, openSource } from '../data/highlights';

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
        description={`${TAGLINE} Write-ups with evaluation sets and honest baselines: retrieval (RAG), forecasting, simulation, optimisation and agents.`}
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
        <Typography sx={{ color: theme.palette.text.secondary, fontSize: { xs: '0.98rem', sm: '1.02rem' }, lineHeight: 1.7, maxWidth: 600 }}>{HERO.intro}</Typography>
      </Box>

      <Section id="work" title="What I work on" link={{ to: '/about', label: 'About' }}>
        <Pillars pillars={pillars} areas={areas} />
      </Section>

      <Section id="build" title="Things I build" link={{ to: '/projects', label: `See all ${work.length}` }}>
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

      <Section id="code" title="Open source" link={{ to: 'https://github.com/yigitckk', label: 'GitHub' }}>
        <Box component="ul" sx={{ p: 0, m: 0 }}>
          {openSource.map((r) => (
            <Row key={r.name} to={r.url} title={<Box component="span" sx={{ fontFamily: mono, fontSize: '0.9rem' }}>{r.name}</Box>} sub={r.desc} right={r.lang} />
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
