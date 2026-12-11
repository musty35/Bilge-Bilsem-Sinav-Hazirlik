import React from 'react';

export const AVATAR_OPTIONS = [
  { id: 0, label: 'Pusula', bg: '#1e3a8a', fg: '#fbbf24' },
  { id: 1, label: 'Baykuş', bg: '#0f766e', fg: '#fef08a' },
  { id: 2, label: 'Roket', bg: '#4338ca', fg: '#38bdf8' },
  { id: 3, label: 'Şahin', bg: '#b45309', fg: '#fef3c7' },
  { id: 4, label: 'Küp', bg: '#7c3aed', fg: '#ddd6fe' },
  { id: 5, label: 'Yıldız', bg: '#be123c', fg: '#fde047' },
] as const;

export const AvatarBadge: React.FC<{ avatarId: number; size?: number }> = ({ avatarId, size = 44 }) => {
  const opt = AVATAR_OPTIONS[avatarId % AVATAR_OPTIONS.length] ?? AVATAR_OPTIONS[0];
  return (
    <svg viewBox="0 0 64 64" style={{ width: size, height: size }} className="shrink-0 rounded-2xl shadow-sm" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill={opt.bg} />
      {opt.id === 0 && (
        <g>
          <circle cx="32" cy="32" r="20" fill="none" stroke="#ffffff" strokeWidth="2.5" opacity="0.35" />
          <polygon points="32,12 40,32 32,52 24,32" fill={opt.fg} />
          <circle cx="32" cy="32" r="4" fill="#ffffff" />
        </g>
      )}
      {opt.id === 1 && (
        <g>
          <ellipse cx="32" cy="35" rx="18" ry="19" fill="#14b8a6" />
          <circle cx="24" cy="29" r="6" fill="#ffffff" />
          <circle cx="40" cy="29" r="6" fill="#ffffff" />
          <circle cx="24" cy="29" r="3" fill="#0f172a" />
          <circle cx="40" cy="29" r="3" fill="#0f172a" />
          <polygon points="29,36 35,36 32,42" fill={opt.fg} />
        </g>
      )}
      {opt.id === 2 && (
        <g>
          <path d="M32,10 C42,20 43,36 40,46 L24,46 C21,36 22,20 32,10 Z" fill="#ffffff" />
          <polygon points="24,36 15,48 24,46" fill={opt.fg} />
          <polygon points="40,36 49,48 40,46" fill={opt.fg} />
          <circle cx="32" cy="28" r="5" fill={opt.fg} />
          <polygon points="27,46 37,46 32,56" fill="#f59e0b" />
        </g>
      )}
      {opt.id === 3 && (
        <g>
          <path d="M12,38 Q22,18 32,28 Q42,18 52,38 Q40,34 32,48 Q24,34 12,38 Z" fill={opt.fg} />
          <circle cx="32" cy="32" r="4" fill="#78350f" />
        </g>
      )}
      {opt.id === 4 && (
        <g>
          <polygon points="32,12 52,23 32,34 12,23" fill="#ffffff" />
          <polygon points="12,23 32,34 32,54 12,43" fill={opt.fg} />
          <polygon points="52,23 32,34 32,54 52,43" fill="#a78bfa" />
        </g>
      )}
      {opt.id === 5 && (
        <polygon points="32,11 38,25 53,27 42,37 45,52 32,44 19,52 22,37 11,27 26,25" fill={opt.fg} />
      )}
    </svg>
  );
};
