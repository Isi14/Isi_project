import React from 'react';
import { cn } from '@/lib/utils';

const PALETTE = [
  'bg-[#0F2A47] text-white',
  'bg-[#1F3A56] text-white',
  'bg-[#3B5067] text-white',
  'bg-[#C2A355] text-[#0F2A47]',
  'bg-slate-700 text-white',
  'bg-slate-500 text-white',
];

const initialsOf = (name = '') => {
  const cleaned = String(name).trim();
  if (!cleaned) return '?';
  const parts = cleaned.split(/[\s/_-]+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const colorFor = (seed = '') => {
  let hash = 0;
  const s = String(seed);
  for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
  return PALETTE[hash % PALETTE.length];
};

const resolveSrc = (src) => {
  if (!src) return null;
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  if (src.startsWith('/media/')) return `http://localhost:8000${src}`;
  return src;
};

/**
 * Drop-in replacement for the dicebear avatars.
 * - When `src` is provided we render the actual image.
 * - Otherwise we render initials on a deterministic-color block.
 *
 * Sizing comes entirely from parent classes (e.g. `w-12 h-12`),
 * so this matches whatever surrounding container existed before.
 */
const Avatar = ({ src, name = '', size = 'md', className, rounded = 'rounded-xl' }) => {
  const resolved = resolveSrc(src);
  if (resolved) {
    return (
      <img
        src={resolved}
        alt={name || 'Avatar'}
        className={cn('object-cover w-full h-full', rounded, className)}
      />
    );
  }
  const sizeClass = {
    xs: 'text-[10px]',
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-xl',
    xl: 'text-3xl',
  }[size] || 'text-sm';
  return (
    <div className={cn('flex items-center justify-center font-black tracking-tight w-full h-full select-none antialiased', rounded, colorFor(name), sizeClass, className)}>
      {initialsOf(name)}
    </div>
  );
};

export default Avatar;
