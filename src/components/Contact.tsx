// src/components/Contact.tsx — "Get in touch": one row per channel, email first with a Copy button.
// X is not listed while the account is deactivated (Dec 2026); add it back here and in Seo/postbuild sameAs when it returns.
import React, { useState } from 'react';
import { Box, Typography, Link, ButtonBase } from '@mui/material';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import GitHubIcon from '@mui/icons-material/GitHub';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import NorthEastIcon from '@mui/icons-material/NorthEast';
import { useTheme } from '@mui/material/styles';

export const CONTACT_EMAIL = 'yigitcelik798@gmail.com';

const links = [
  { label: 'GitHub', href: 'https://github.com/yigitckk', icon: <GitHubIcon sx={{ fontSize: 16 }} />, handle: '@yigitckk' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/yigitck/', icon: <LinkedInIcon sx={{ fontSize: 17 }} />, handle: 'yigitck' },
  {
    label: 'CV (PDF)',
    href: 'https://github.com/yigitckk/aboutMe/blob/main/YiğitÇelikcv.pdf',
    icon: <DescriptionOutlinedIcon sx={{ fontSize: 17 }} />,
    handle: 'Curriculum vitae',
  },
];

const Contact: React.FC<{ title?: string }> = ({ title = 'Get in touch' }) => {
  const theme = useTheme();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${CONTACT_EMAIL}`;
    }
  };

  const iconBox = (icon: React.ReactNode) => (
    <Box
      sx={{
        width: 30,
        height: 30,
        borderRadius: '7px',
        border: `1px solid ${theme.palette.divider}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: theme.palette.text.secondary,
        flexShrink: 0,
      }}
    >
      {icon}
    </Box>
  );

  const rowSx = { display: 'flex', alignItems: 'center', gap: 1.5, py: 1.25 };
  const name = { fontSize: '0.95rem', color: theme.palette.text.primary, lineHeight: 1.3 };
  const sub = { fontSize: '0.78rem', color: theme.palette.text.secondary, lineHeight: 1.3 };

  return (
    <Box component="section" sx={{ width: '100%' }}>
      <Typography component="h2" sx={{ fontSize: '1rem', fontWeight: 500, mb: 1 }}>
        {title}
      </Typography>
      <Typography sx={{ color: theme.palette.text.secondary, mb: 2, lineHeight: 1.7, fontSize: '0.95rem', maxWidth: 560 }}>
        Email reaches me fastest: a project, a role, a question about something I wrote. For shop work, attach a DXF or the dimensions.
        Based in Manisa, Türkiye; in Lisbon from February 2027.
      </Typography>

      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {links.map(({ label, href, icon, handle }) => (
          <Box component="li" key={label}>
            <Link href={href} target="_blank" rel="noopener noreferrer" underline="none" sx={{ ...rowSx, '&:hover .arrow': { color: theme.palette.text.primary } }}>
              {iconBox(icon)}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={name}>{handle}</Typography>
                <Typography sx={sub}>{label}</Typography>
              </Box>
              <NorthEastIcon className="arrow" sx={{ fontSize: 14, color: theme.palette.text.secondary }} />
            </Link>
          </Box>
        ))}
        <Box component="li" sx={rowSx}>
          {iconBox(<MailOutlineIcon sx={{ fontSize: 17 }} />)}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Link href={`mailto:${CONTACT_EMAIL}`} underline="hover" sx={{ ...name, display: 'block', overflowWrap: 'anywhere' }}>
              {CONTACT_EMAIL}
            </Link>
            <Typography sx={sub}>Email</Typography>
          </Box>
          <ButtonBase
            onClick={copy}
            sx={{
              fontSize: '0.75rem',
              px: 1,
              py: 0.4,
              borderRadius: '6px',
              border: `1px solid ${theme.palette.divider}`,
              color: theme.palette.text.secondary,
              '&:hover': { color: theme.palette.text.primary },
            }}
          >
            {copied ? 'Copied' : 'Copy'}
          </ButtonBase>
        </Box>
      </Box>
      <Typography aria-live="polite" sx={{ position: 'absolute', left: -9999 }}>
        {copied ? 'Email address copied' : ''}
      </Typography>
    </Box>
  );
};

export default Contact;
