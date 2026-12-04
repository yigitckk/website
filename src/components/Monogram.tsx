// src/components/Monogram.tsx
// The site mark: a plain "YÇ" drawn as strokes (same geometry as public/favicon.svg).
import React from 'react';
import { Box } from '@mui/material';

interface MonogramProps {
  size?: number;
  color?: string;
  /** draw the dark rounded tile behind the letters (favicon style) */
  tile?: boolean;
}

const Monogram: React.FC<MonogramProps> = ({ size = 24, color = '#f5a524', tile = false }) => (
  <Box
    component="svg"
    width={size}
    height={size}
    viewBox="0 0 32 32"
    aria-hidden="true"
    sx={{ flexShrink: 0, display: 'block' }}
  >
    {tile && <rect width="32" height="32" rx="7" fill="#16181d" />}
    <g fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5.5 8.5 10 15l4.5-6.5M10 15v8.5" />
      <path d="M26.5 11.2a5.6 6.4 0 1 0 0 8.6" />
      <path d="M22 22.6v1.6l-1.6 1.6" />
    </g>
  </Box>
);

export default Monogram;
