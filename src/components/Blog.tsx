// src/components/Blog.tsx
import React, { useEffect, useState, useMemo } from 'react';
import { Box, Typography, Link as MuiLink, Card, CardContent, Chip } from '@mui/material';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import frontMatter from 'front-matter';
import { useTheme } from '@mui/material/styles';
import Seo from './Seo';
import { BLOG_CATEGORIES, categoryLabel, normalizeTags, PostMeta } from '../blog/categories';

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
const SLUGS: string[] = markdownFiles.keys().map((fileName: string) => fileName.replace('./', '').replace('.md', ''));

interface PostInfo {
  slug: string;
  title: string;
  uploadDate: string;
  category?: string;
  tags: string[];
  summary?: string;
}

const Blog: React.FC = () => {
  const theme = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();
  const active = searchParams.get('category') || 'all';
  const [metadata, setMetadata] = useState<Record<string, PostInfo>>({});

  useEffect(() => {
    SLUGS.forEach((slug) => {
      import(`../blog/${slug}.md`).then((res) => {
        fetch(res.default)
          .then((response) => response.text())
          .then((text) => {
            const { attributes } = frontMatter<PostMeta>(text);
            setMetadata((prev) => ({
              ...prev,
              [slug]: {
                slug,
                title: attributes.title || slug.replace(/[-_]/g, ' '),
                uploadDate: attributes.uploadDate || '',
                category: attributes.category,
                tags: normalizeTags(attributes.tags),
                summary: attributes.summary,
              },
            }));
          });
      });
    });
  }, []);

  const sortedPosts = useMemo(() => {
    const all: PostInfo[] = SLUGS.map((slug) => metadata[slug] || { slug, title: slug.replace(/[-_]/g, ' '), uploadDate: '', tags: [] });
    return all.sort((a, b) => {
      const dateA = a.uploadDate ? new Date(a.uploadDate).getTime() : 0;
      const dateB = b.uploadDate ? new Date(b.uploadDate).getTime() : 0;
      return dateB - dateA;
    });
  }, [metadata]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    sortedPosts.forEach((p) => {
      if (p.category) c[p.category] = (c[p.category] || 0) + 1;
    });
    return c;
  }, [sortedPosts]);

  const visible = active === 'all' ? sortedPosts : sortedPosts.filter((p) => p.category === active);
  const activeCat = BLOG_CATEGORIES.find((c) => c.key === active);

  const setCategory = (key: string) => {
    if (key === 'all') setSearchParams({});
    else setSearchParams({ category: key });
  };

  const filterChipSx = (selected: boolean) => ({
    fontFamily: 'monospace',
    fontSize: '0.75rem',
    fontWeight: selected ? 700 : 500,
    cursor: 'pointer',
    backgroundColor: selected
      ? theme.palette.mode === 'dark' ? 'rgba(56, 189, 248, 0.16)' : 'rgba(0, 123, 255, 0.10)'
      : 'transparent',
    color: selected ? theme.palette.primary.main : theme.palette.text.secondary,
    border: `1px solid ${selected ? theme.palette.primary.main : theme.palette.divider}`,
  });

  return (
    <Box sx={{ width: '100%', py: theme.spacing(4) }}>
      <Seo title="Writing — Yiğit Çelik" description="Engineering case studies, learning notes with simulations, and 3D & CAD work — every number from a run I executed." path="/blog" />
      <Box sx={{ mb: theme.spacing(3) }}>
        <Chip
          label="ENGINEERING LOGS & LEARNING NOTES"
          size="small"
          sx={{
            fontFamily: 'monospace',
            fontSize: '0.72rem',
            fontWeight: 600,
            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(56, 189, 248, 0.12)' : 'rgba(0, 123, 255, 0.08)',
            color: theme.palette.primary.main,
            border: `1px solid ${theme.palette.primary.main}33`,
            mb: 1.5,
          }}
        />
        <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.text.primary, mb: 1 }}>
          Writing & Case Studies
        </Typography>
        <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
          Make it, measure it, write it down: case studies, learning notes with simulations, and 3D & CAD work.
        </Typography>
      </Box>

      <Box role="toolbar" aria-label="Filter posts by category" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
        <Chip
          label={`All (${sortedPosts.length})`}
          size="small"
          clickable
          onClick={() => setCategory('all')}
          aria-pressed={active === 'all'}
          sx={filterChipSx(active === 'all')}
        />
        {BLOG_CATEGORIES.map((c) => (
          <Chip
            key={c.key}
            label={`${c.label} (${counts[c.key] || 0})`}
            size="small"
            clickable
            onClick={() => setCategory(c.key)}
            aria-pressed={active === c.key}
            sx={filterChipSx(active === c.key)}
          />
        ))}
      </Box>
      <Typography variant="caption" component="p" sx={{ color: theme.palette.text.secondary, mb: theme.spacing(3), minHeight: '1.5em' }}>
        {activeCat ? activeCat.description : '\u00a0'}
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: theme.spacing(2) }}>
        {visible.length === 0 && (
          <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
            No posts in this category yet.
          </Typography>
        )}
        {visible.map((post) => (
          <Card
            key={post.slug}
            elevation={0}
            sx={{
              border: `1px solid ${theme.palette.divider}`,
              backgroundColor: theme.palette.background.paper,
              borderRadius: 2,
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: theme.palette.primary.main,
                boxShadow: '0 4px 20px rgba(56, 189, 248, 0.1)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            <CardContent sx={{ p: theme.spacing(2.5), '&:last-child': { pb: theme.spacing(2.5) } }}>
              <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                <MuiLink
                  component={RouterLink}
                  to={`/blog/${post.slug}`}
                  underline="none"
                  sx={{
                    fontWeight: 700,
                    fontSize: '1.05rem',
                    color: theme.palette.text.primary,
                    '&:hover': { color: theme.palette.primary.main },
                  }}
                >
                  {post.title}
                </MuiLink>

                {post.uploadDate && (
                  <Chip
                    label={new Date(post.uploadDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    size="small"
                    sx={{
                      fontFamily: 'monospace',
                      fontSize: '0.72rem',
                      backgroundColor: 'transparent',
                      border: `1px solid ${theme.palette.divider}`,
                      color: theme.palette.text.secondary,
                    }}
                  />
                )}
              </Box>
              {post.summary && (
                <Typography variant="body2" sx={{ color: theme.palette.text.secondary, mt: 1, lineHeight: 1.6 }}>
                  {post.summary}
                </Typography>
              )}
              {(post.category || post.tags.length > 0) && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.25 }}>
                  {post.category && categoryLabel(post.category) && (
                    <Chip
                      label={categoryLabel(post.category)}
                      size="small"
                      clickable
                      onClick={() => setCategory(post.category as string)}
                      sx={{
                        fontFamily: 'monospace',
                        fontSize: '0.68rem',
                        height: 22,
                        color: theme.palette.primary.main,
                        backgroundColor: theme.palette.mode === 'dark' ? 'rgba(56, 189, 248, 0.10)' : 'rgba(0, 123, 255, 0.06)',
                      }}
                    />
                  )}
                  {post.tags.map((t) => (
                    <Chip
                      key={t}
                      label={t}
                      size="small"
                      variant="outlined"
                      sx={{ fontSize: '0.68rem', height: 22, color: theme.palette.text.secondary, borderColor: theme.palette.divider }}
                    />
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
};

export default Blog;
