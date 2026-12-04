// src/components/Contact.tsx
import React from 'react';
import { Box, Typography, Link } from '@mui/material';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import GitHubIcon from '@mui/icons-material/GitHub';
import TwitterIcon from '@mui/icons-material/Twitter';
import EmailIcon from '@mui/icons-material/Email';
import DescriptionIcon from '@mui/icons-material/Description';
import { useTheme } from '@mui/material/styles';

export const CONTACT_EMAIL = 'yigitcelik798@gmail.com';

const links = [
  { label: 'Email', href: `mailto:${CONTACT_EMAIL}`, icon: <EmailIcon fontSize="small" />, handle: CONTACT_EMAIL },
  { label: 'GitHub', href: 'https://github.com/yigitckk', icon: <GitHubIcon fontSize="small" />, handle: 'github.com/yigitckk' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/yigitck/', icon: <LinkedInIcon fontSize="small" />, handle: 'linkedin.com/in/yigitck' },
  { label: 'X / Twitter', href: 'https://x.com/yigitopt', icon: <TwitterIcon fontSize="small" />, handle: '@yigitopt' },
  {
    label: 'CV (PDF)',
    href: 'https://github.com/yigitckk/aboutMe/blob/main/YiğitÇelikcv.pdf',
    icon: <DescriptionIcon fontSize="small" />,
    handle: 'github.com/yigitckk/aboutMe',
  },
  { label: 'University email', href: 'mailto:ycelik221@posta.pau.edu.tr', icon: <EmailIcon fontSize="small" />, handle: 'ycelik221@posta.pau.edu.tr' },
];

const Contact: React.FC = () => {
  const theme = useTheme();

  return (
    <Box component="section" sx={{ width: '100%', py: theme.spacing(4) }}>
      <Typography variant="overline" component="h2" sx={{ color: theme.palette.text.secondary, letterSpacing: 2, fontWeight: 700, display: 'block', mb: 1 }}>
        Contact
      </Typography>
      <Typography variant="body2" sx={{ color: theme.palette.text.secondary, mb: 2.5, lineHeight: 1.7 }}>
        Email is fastest. For sign or nesting work, attach a DXF, a photo or the dimensions. For research or roles in optimisation and
        applied AI, a line about the problem is enough.
      </Typography>

      <Box
        component="ul"
        sx={{
          listStyle: 'none',
          p: 0,
          m: 0,
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: 2,
          backgroundColor: theme.palette.background.paper,
          overflow: 'hidden',
        }}
      >
        {links.map(({ label, href, icon, handle }, i) => (
          <Box component="li" key={label} sx={{ borderTop: i === 0 ? 'none' : `1px solid ${theme.palette.divider}` }}>
            <Link
              href={href}
              target={href.startsWith('mailto:') ? undefined : '_blank'}
              rel="noopener noreferrer"
              underline="none"
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                px: 2,
                py: 1.5,
                color: theme.palette.text.primary,
                '&:hover': { color: theme.palette.primary.main },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ color: theme.palette.primary.main, display: 'flex', alignItems: 'center' }}>{icon}</Box>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'inherit' }}>
                  {label}
                </Typography>
              </Box>
              <Typography
                variant="caption"
                sx={{ color: theme.palette.text.secondary, fontFamily: 'monospace', overflowWrap: 'anywhere', textAlign: 'right' }}
              >
                {handle}
              </Typography>
            </Link>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default Contact;
