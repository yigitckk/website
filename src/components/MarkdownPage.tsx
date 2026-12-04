// src/components/MarkdownPage.tsx
import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Box, Typography, Link as MuiLink, Button, Chip } from '@mui/material';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { materialDark, materialLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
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
  const [metadata, setMetadata] = useState<{ title: string; uploadDate: string; category?: string; tags: string[]; summary?: string }>({ title: '', uploadDate: '', tags: [] });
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
            });
            setContent(body);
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

  const codeStyle = theme.palette.mode === 'dark' ? materialDark : materialLight;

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
          jsonLd={{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: metadata.title, url: `https://yigitc.tech/blog/${slug}`, author: { '@type': 'Person', name: 'Yiğit Çelik', url: 'https://yigitc.tech' } }}
        />
      )}
      {/* Cinematic 35mm & Tamga Cover Banner */}
      <BlogCoverBanner title={metadata.title} category={categoryLabel(metadata.category) || 'Engineering Log'} />

      {metadata.uploadDate && (
        <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${theme.palette.divider}`, pb: 2 }}>
          <Typography variant="caption" sx={{ color: theme.palette.text.secondary, fontFamily: 'monospace' }}>
            PUBLISHED: {new Date(metadata.uploadDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </Typography>
          <Typography variant="caption" sx={{ color: theme.palette.primary.main, fontFamily: 'monospace' }}>
            yigitc.tech // LOG
          </Typography>
        </Box>
      )}

      {metadata.tags.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: -2, mb: 4 }}>
          {metadata.tags.map((t) => (
            <Chip key={t} label={t} size="small" variant="outlined" sx={{ fontSize: '0.7rem', height: 22, color: theme.palette.text.secondary, borderColor: theme.palette.divider }} />
          ))}
        </Box>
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
                  backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                  color: theme.palette.primary.main,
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
          p: ({ children }) => (
            <Typography variant="body2" sx={{ fontSize: '0.96rem', lineHeight: 1.85, mb: 2, color: theme.palette.text.primary }}>
              {children}
            </Typography>
          ),
          a: ({ href, children }) =>
            href && href.startsWith('/') && !href.startsWith('/demos/') && !/\.(pdf|png|jpe?g|webp|svg)$/i.test(href) ? (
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
              <Box component="table" sx={{ borderCollapse: 'collapse', width: '100%', fontSize: '0.86rem', fontVariantNumeric: 'tabular-nums', color: theme.palette.text.primary }}>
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
          img: ({ src, alt }) => (
            <Box
              component="img"
              src={src}
              alt={alt}
              sx={{
                maxWidth: '100%',
                maxHeight: 640,
                width: 'auto',
                height: 'auto',
                my: 3,
                mx: 'auto',
                display: 'block',
                borderRadius: 2,
                border: `1px solid ${theme.palette.divider}`,
              }}
            />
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
            <Typography component="li" sx={{ fontSize: '0.96rem', lineHeight: 1.8, mb: 0.5, color: theme.palette.text.primary }}>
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
                backgroundColor: theme.palette.mode === 'dark' ? 'rgba(245, 158, 11, 0.05)' : 'rgba(0, 123, 255, 0.03)',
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
    </Box>
  );
};

export default MarkdownPage;
