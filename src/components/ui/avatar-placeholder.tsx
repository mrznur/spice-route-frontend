'use client';

import { Users, User, Building2 } from 'lucide-react';

const AVATAR_COLORS = [
  'var(--ds-accent)',
  'var(--ds-orange)',
  'var(--ds-green)',
  'var(--ds-violet)',
  'var(--ds-amber)',
  'var(--ds-red)',
];

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

export function getAvatarColor(name: string): string {
  const index = hashString(name) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

interface AvatarPlaceholderProps {
  name: string;
  size?: number;
  className?: string;
  icon?: 'user' | 'users' | 'building';
}

export function AvatarPlaceholder({ name, size = 40, className = '', icon = 'user' }: AvatarPlaceholderProps) {
  const color = getAvatarColor(name);
  const Icon = icon === 'users' ? Users : icon === 'building' ? Building2 : User;

  return (
    <div
      className={`flex items-center justify-center rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        background: color,
        color: '#fff',
        fontSize: size * 0.35,
        fontWeight: 600,
      }}
    >
      <Icon className="h-5 w-5" style={{ width: size * 0.5, height: size * 0.5 }} />
    </div>
  );
}

export function generatePlaceholderAvatar(name: string, size = 100): string {
  const color = getAvatarColor(name);
  const initials = getInitials(name);
  const svg = `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <circle cx="${size/2}" cy="${size/2}" r="${size/2}" fill="${color.replace('var(--ds-', '').replace(')', '')}" />
      <text x="${size/2}" y="${size/2 + size*0.12}" text-anchor="middle" fill="white" font-size="${size*0.35}" font-weight="600" font-family="system-ui, sans-serif">
        ${initials}
      </text>
    </svg>
  `;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}