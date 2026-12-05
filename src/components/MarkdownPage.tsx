// src/components/MarkdownPage.tsx
import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Box, Typography, Link as MuiLink, Button } from '@mui/material';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { materialDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import frontMatter from 'front-matter';
import { useTheme } from '@mui/material/styles';
import BlogCoverBanner from './BlogCoverBanner';
import Seo from './Seo';
import { categoryLabel, normalizeTags, PostMeta } from '../blog/categories';

interface CodeProps {
  node?: any;
  inline?: boolean;
  className?: string;
  children?: React.ReactNode;
  [key: string]: any;
}

const MarkdownPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [content, setContent] = useState<string>('');
  const [metadata, setMetadata] = useState<{ title: string; uploadDate: string; category?: string; tags: string[]; summary?: string; cover?: string; coverAlt?: string; ogImage?: string }>({ title: '', uploadDate: '', tags: [] });
  const [error, setError] = useState<string | null>(null);
  const theme = useTheme();

  useEffect(() => {
    import(`../blog/${slug}.md`)
      .then((res) => {
        fetch(res.default)
          .then((response) => {
            if (!response.ok) throw new Error(response.statusText);
            return response.text();
          })
          .then((text) => {
            const { attributes, body } = frontMatter<PostMeta>(text);
            setMetadata({
              title: attributes.title || slug || '',
              uploadDate: attributes.uploadDate || '',
              category: attributes.category,
              tags: normalizeTags(attributes.tags),
              summary: attributes.summary,
              cover: attributes.cover,
              coverAlt: attributes.coverAlt,
              ogImage: attributes.ogImage,
            });
            // the header already renders the title as the page <h1>; drop a leading
            // "# Title" line in the body when it just repeats it
            const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '');
            const m = body.match(/^\s*#\s+(.+)\n/);
            setContent(m && attributes.title && norm(m[1]) === norm(attributes.title) ? body.slice(m[0].length) : body);
          })
          .catch(() => setError('Error loading content.'));
      })
      .catch(() => setError('Post not found.'));
  }, [slug]);

  if (error) {
    return (
      <Box sx={{ py: theme.spacing(8), textAlign: 'center' }}>
        <Typography sx={{ color: theme.palette.text.secondary }}>{error}</Typography>
        <Button component={RouterLink} to="/blog" sx={{ mt: 2 }} variant="outlined">
          ← Back to Writing
        </Button>
      </Box>
    );
  }

  const codeStyle = theme.palette.mode === 'dark' ? materialDark : oneLight;

  return (
    <Box sx={{ width: '100%', maxWidth: 720, py: theme.spacing(4) }}>
      <Button
        component={RouterLink}
        to={metadata.category ? `/blog?category=${metadata.category}` : '/blog'}
        size="small"
        sx={{
          mb: 3,
          color: theme.palette.text.secondary,
          fontFamily: 'monospace',
          fontSize: '0.8rem',
          textTransform: 'none',
          '&:hover': { color: theme.palette.primary.main },
        }}
      >
        ← Back to Writing
      </Button>

      {metadata.title && (
        <Seo
          title={`${metadata.title} — Yiğit Çelik`}
          description={metadata.summary || content.replace(/[#>*`_\[\]()!-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 155)}
          path={`/blog/${slug}`}
          type="article"
          image={metadata.ogImage || metadata.cover}
          jsonLd={{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: metadata.title, url: `https://yigitc.tech/blog/${slug}`, author: { '@type': 'Person', name: 'Yiğit Çelik', url: 'https://yigitc.tech' } }}
        />
      )}
      {metadata.title && (
        <BlogCoverBanner
          title={metadata.title}
          category={categoryLabel(metadata.category)}
          date={metadata.uploadDate ? new Date(metadata.uploadDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : undefined}
          summary={metadata.summary}
          tags={metadata.tags}
          cover={metadata.cover}
          coverAlt={metadata.coverAlt}
        />
      )}

      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          code: ({ inline, className, children, ...props }: CodeProps) => {
            const match = /language-(\w+)/.exec(className || '');
            return !inline && match ? (
              <Box sx={{ overflowX: 'auto', borderRadius: 2, mb: 3, border: `1px solid ${theme.palette.divider}` }}>
                <SyntaxHighlighter {...props} style={codeStyle} language={match[1]} PreTag="div">
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              </Box>
            ) : (
              <Typography
                component="code"
                sx={{
                  backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
                  color: theme.palette.mode === 'dark' ? theme.palette.primary.main : theme.palette.text.primary,
                  px: 0.8,
                  py: 0.25,
                  borderRadius: 1,
                  fontSize: '0.85em',
                  fontFamily: 'monospace',
                }}
                {...props}
              >
                {children}
              </Typography>
            );
          },
          // fenced code: the highlighter draws its own box; keep long lines scrolling inside it
          // instead of widening the page on phones
          pre: ({ children }) => <Box sx={{ maxWidth: '100%', minWidth: 0, overflowX: 'auto' }}>{children}</Box>,
          h1: ({ children }) => (
            <Typography variant="h5" sx={{ fontWeight: 700, mt: 4, mb: 1.5, color: theme.palette.text.primary }}>
              {children}
            </Typography>
          ),
          h2: ({ children }) => (
            <Typography variant="h6" sx={{ fontWeight: 600, mt: 3.5, mb: 1.2, color: theme.palette.text.primary, borderBottom: `1px solid ${theme.palette.divider}`, pb: 0.5 }}>
              {children}
            </Typography>
          ),
          h3: ({ children }) => (
            <Typography sx={{ fontWeight: 600, fontSize: '1rem', mt: 2.5, mb: 0.75, color: theme.palette.text.primary }}>
              {children}
            </Typography>
          ),
          p: ({ node, children }: { node?: any; children?: React.ReactNode }) => (
            <Typography
              variant="body2"
              // a paragraph holding an image becomes a <div>, so the <figure> isn't nested in a <p>
              component={node?.children?.some((c: any) => c.tagName === 'img') ? 'div' : 'p'}
              sx={{ fontSize: '0.96rem', lineHeight: 1.85, mb: 2, color: theme.palette.text.primary, overflowWrap: 'anywhere' }}
            >
              {children}
            </Typography>
          ),
          a: ({ href, children }) =>
            href && href.startsWith('/') && !href.startsWith('/demos/') && !href.startsWith('/tools/') && !/\.(pdf|png|jpe?g|webp|svg)$/i.test(href) ? (
              <MuiLink component={RouterLink} to={href} underline="hover" sx={{ color: theme.palette.primary.main, fontWeight: 500 }}>
                {children}
              </MuiLink>
            ) : (
              <MuiLink href={href} target="_blank" rel="noopener noreferrer" underline="hover" sx={{ color: theme.palette.primary.main, fontWeight: 500 }}>
                {children}
              </MuiLink>
            ),
          // Interactive demos: self-contained HTML under /demos/<slug>/, told the site theme via ?theme=
          iframe: ({ src, title, height }: { src?: string; title?: string; height?: string | number }) => {
            const sep = src && src.includes('?') ? '&' : '?';
            const themed = src && src.startsWith('/demos/') ? `${src}${sep}theme=${theme.palette.mode}` : src;
            return (
              <Box
                component="iframe"
                src={themed}
                title={title || 'Interactive demo'}
                loading="lazy"
                sx={{
                  width: '100%',
                  height: height ? Number(height) : 520,
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 2,
                  display: 'block',
                  mt: 3,
                  mb: 1,
                  backgroundColor: theme.palette.background.paper,
                }}
              />
            );
          },
          table: ({ children }) => (
            <Box sx={{ overflowX: 'auto', mb: 3 }}>
              <Box component="table" sx={{ borderCollapse: 'collapse', width: '100%', minWidth: { xs: 600, sm: 0 }, fontSize: '0.86rem', fontVariantNumeric: 'tabular-nums', color: theme.palette.text.primary }}>
                {children}
              </Box>
            </Box>
          ),
          th: ({ children, style }) => (
            <Box component="th" style={style} sx={{ borderBottom: `2px solid ${theme.palette.divider}`, px: 1.25, py: 0.75, textAlign: 'left', fontWeight: 600 }}>
              {children}
            </Box>
          ),
          td: ({ children, style }) => (
            <Box component="td" style={style} sx={{ borderBottom: `1px solid ${theme.palette.divider}`, px: 1.25, py: 0.6 }}>
              {children}
            </Box>
          ),
          // Images render as figures; the alt text doubles as the visible caption.
          img: ({ src, alt }) => (
            <Box component="figure" sx={{ my: 3.5, mx: 0 }}>
              <Box
                component="img"
                src={src}
                alt={alt}
                loading="lazy"
                sx={{
                  maxWidth: '100%',
                  maxHeight: 720,
                  width: 'auto',
                  height: 'auto',
                  mx: 'auto',
                  display: 'block',
                  borderRadius: 2,
                  border: `1px solid ${theme.palette.divider}`,
                  backgroundColor: '#fff',
                }}
              />
              {alt && (
                <Typography component="figcaption" sx={{ mt: 1, fontSize: '0.82rem', lineHeight: 1.5, textAlign: 'center', color: theme.palette.text.secondary }}>
                  {alt}
                </Typography>
              )}
            </Box>
          ),
          ul: ({ children }) => (
            <Box component="ul" sx={{ pl: 3, mb: 2, fontSize: '0.96rem', color: theme.palette.text.primary }}>
              {children}
            </Box>
          ),
          ol: ({ children }) => (
            <Box component="ol" sx={{ pl: 3, mb: 2, fontSize: '0.96rem', color: theme.palette.text.primary }}>
              {children}
            </Box>
          ),
          li: ({ children }) => (
            <Typography component="li" sx={{ fontSize: '0.96rem', lineHeight: 1.8, mb: 0.5, color: theme.palette.text.primary, overflowWrap: 'anywhere' }}>
              {children}
            </Typography>
          ),
          blockquote: ({ children }) => (
            <Box
              sx={{
                borderLeft: `3px solid ${theme.palette.primary.main}`,
                pl: 2.5,
                py: 1,
                my: 2.5,
                backgroundColor: theme.palette.mode === 'dark' ? 'rgba(245, 165, 36, 0.06)' : 'rgba(168, 82, 10, 0.05)',
                borderRadius: '0 8px 8px 0',
                color: theme.palette.text.secondary,
                fontStyle: 'italic',
              }}
            >
              {children}
            </Box>
          ),
        }}
      >
        {content}
      </ReactMarkdown>

      {/* Post footer: same links on every post (docs/BRAND_STANDARD.md, "every page links onward") */}
      <Box sx={{ mt: 6, pt: 3, borderTop: `1px solid ${theme.palette.divider}`, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="body2" sx={{ color: theme.palette.text.secondary, lineHeight: 1.7 }}>
          Questions, corrections or a similar problem on your own data?{' '}
          <MuiLink href="mailto:yigitcelik798@gmail.com" sx={{ color: theme.palette.primary.main }}>
            Email me
          </MuiLink>
          .
        </Typography>
        <Box sx={{ display: 'flex', gap: 2.5, flexWrap: 'wrap', fontFamily: 'monospace', fontSize: '0.8rem' }}>
          <MuiLink component={RouterLink} to="/blog" sx={{ color: theme.palette.primary.main }}>
            ← All writing
          </MuiLink>
          <MuiLink component={RouterLink} to="/projects" sx={{ color: theme.palette.primary.main }}>
            Projects
          </MuiLink>
          <MuiLink href="/tools/sheet-nesting/" sx={{ color: theme.palette.primary.main }}>
            Sheet nesting tool
          </MuiLink>
        </Box>
      </Box>
    </Box>
  );
};

export default MarkdownPage;
