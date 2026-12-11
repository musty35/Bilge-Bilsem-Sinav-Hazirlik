import React from 'react';
import type { IconId } from '../../types/bilsem';

/**
 * Kavramsal İlişki (Semantik Analoji) soruları için %100 özgün, sade ve tutarlı vektör ikon kütüphanesi.
 * Emoji kullanmaz; her platformda (Android/Windows/iOS) birebir aynı netlikte çizilir.
 */
export const SemanticIconSvg: React.FC<{ icon: IconId; className?: string }> = ({ icon, className = 'w-14 h-14' }) => {
  const renderIcon = (): React.ReactNode => {
    switch (icon) {
      case 'chicken':
        return (
          <g>
            <ellipse cx="48" cy="58" rx="22" ry="18" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" />
            <circle cx="64" cy="36" r="11" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" />
            <polygon points="75,35 84,39 75,42" fill="#ef4444" stroke="#78350f" strokeWidth="1.5" />
            <path d="M59,25 Q63,17 68,24 Q72,18 73,26" fill="#ef4444" stroke="#78350f" strokeWidth="1.5" />
            <circle cx="67" cy="34" r="2" fill="#0f172a" />
            <path d="M40,76 L38,88 M56,76 L58,88" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'egg':
        return (
          <path d="M50,16 C68,16 74,48 74,62 C74,78 63,86 50,86 C37,86 26,78 26,62 C26,48 32,16 50,16 Z" fill="#fef3c7" stroke="#92400e" strokeWidth="3" />
        );
      case 'sheep':
        return (
          <g>
            <circle cx="38" cy="50" r="14" fill="#f8fafc" stroke="#334155" strokeWidth="2.5" />
            <circle cx="52" cy="44" r="15" fill="#f8fafc" stroke="#334155" strokeWidth="2.5" />
            <circle cx="62" cy="54" r="13" fill="#f8fafc" stroke="#334155" strokeWidth="2.5" />
            <circle cx="48" cy="58" r="14" fill="#f8fafc" stroke="#334155" strokeWidth="2.5" />
            <ellipse cx="26" cy="48" rx="9" ry="11" fill="#334155" />
            <circle cx="24" cy="46" r="2" fill="#fff" />
            <path d="M38,71 L38,85 M58,71 L58,85" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'wool':
        return (
          <g>
            <circle cx="50" cy="50" r="28" fill="#e0e7ff" stroke="#3730a3" strokeWidth="3" />
            <path d="M26,42 Q50,28 74,42 M24,54 Q50,40 76,54 M30,66 Q50,54 70,66" fill="none" stroke="#4f46e5" strokeWidth="2.5" />
            <path d="M72,68 Q86,74 82,86" fill="none" stroke="#3730a3" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'cow':
        return (
          <g>
            <rect x="24" y="42" width="52" height="30" rx="12" fill="#ffffff" stroke="#1e293b" strokeWidth="2.5" />
            <circle cx="44" cy="54" r="7" fill="#1e293b" />
            <circle cx="62" cy="60" r="5" fill="#1e293b" />
            <rect x="14" y="34" width="22" height="20" rx="7" fill="#ffffff" stroke="#1e293b" strokeWidth="2.5" />
            <rect x="14" y="45" width="22" height="9" rx="4" fill="#fda4af" stroke="#1e293b" strokeWidth="1.5" />
            <circle cx="20" cy="41" r="2" fill="#0f172a" />
            <path d="M32,72 L32,86 M68,72 L68,86" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'milk':
        return (
          <g>
            <path d="M36,24 L64,24 L68,38 L68,84 L32,84 L32,38 Z" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="3" strokeLinejoin="round" />
            <rect x="38" y="14" width="24" height="10" rx="3" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="2" />
            <rect x="38" y="48" width="24" height="20" rx="4" fill="#bfdbfe" />
          </g>
        );
      case 'bee':
        return (
          <g>
            <ellipse cx="44" cy="34" rx="10" ry="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
            <ellipse cx="58" cy="34" rx="10" ry="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
            <ellipse cx="50" cy="58" rx="24" ry="15" fill="#fbbf24" stroke="#0f172a" strokeWidth="2.5" />
            <line x1="42" y1="44" x2="42" y2="72" stroke="#0f172a" strokeWidth="5" />
            <line x1="56" y1="44" x2="56" y2="72" stroke="#0f172a" strokeWidth="5" />
            <circle cx="32" cy="56" r="2.2" fill="#0f172a" />
          </g>
        );
      case 'honey':
        return (
          <g>
            <rect x="28" y="34" width="44" height="48" rx="12" fill="#f59e0b" stroke="#78350f" strokeWidth="3" />
            <rect x="34" y="22" width="32" height="12" rx="4" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
            <polygon points="50,46 60,52 60,64 50,70 40,64 40,52" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
          </g>
        );
      case 'grass':
        return (
          <path d="M18,82 Q24,42 30,82 M34,82 Q44,24 50,82 M50,82 Q60,28 66,82 M68,82 Q78,44 84,82" fill="none" stroke="#059669" strokeWidth="6" strokeLinecap="round" />
        );
      case 'barn':
        return (
          <g>
            <polygon points="50,16 84,42 84,84 16,84 16,42" fill="#e11d48" stroke="#881337" strokeWidth="3" strokeLinejoin="round" />
            <rect x="38" y="54" width="24" height="30" fill="#fef2f2" stroke="#881337" strokeWidth="2.5" />
            <path d="M38,54 L62,84 M62,54 L38,84" stroke="#881337" strokeWidth="2" />
          </g>
        );
      case 'fish':
        return (
          <g>
            <polygon points="74,50 90,34 90,66" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2.5" strokeLinejoin="round" />
            <ellipse cx="46" cy="50" rx="30" ry="18" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2.5" />
            <circle cx="30" cy="46" r="3" fill="#0f172a" />
          </g>
        );
      case 'sea':
        return (
          <g>
            <rect x="12" y="34" width="76" height="50" rx="10" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
            <path d="M16,52 Q30,42 44,52 T72,52 T86,52" fill="none" stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M16,68 Q30,58 44,68 T72,68 T86,68" fill="none" stroke="#0369a1" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      case 'bird':
        return (
          <g>
            <ellipse cx="48" cy="54" rx="22" ry="16" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="2.5" />
            <circle cx="64" cy="38" r="10" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="2.5" />
            <polygon points="74,36 86,40 74,44" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
            <circle cx="66" cy="36" r="2" fill="#0f172a" />
          </g>
        );
      case 'nest':
        return (
          <g>
            <path d="M18,54 Q50,86 82,54 Z" fill="#b45309" stroke="#78350f" strokeWidth="3" />
            <ellipse cx="42" cy="50" rx="8" ry="10" fill="#bae6fd" stroke="#0369a1" strokeWidth="2" />
            <ellipse cx="58" cy="50" rx="8" ry="10" fill="#bae6fd" stroke="#0369a1" strokeWidth="2" />
          </g>
        );
      case 'camel':
        return (
          <g>
            <path d="M22,64 L22,52 Q34,26 46,48 Q58,26 70,52 L78,44 L84,48 L76,64 Z" fill="#d97706" stroke="#78350f" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M28,64 L28,86 M42,64 L42,86 M60,64 L60,86 M70,64 L70,86" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'desert':
        return (
          <g>
            <circle cx="72" cy="26" r="10" fill="#f59e0b" />
            <path d="M12,78 Q36,44 62,78 Z" fill="#fcd34d" stroke="#b45309" strokeWidth="2.5" />
            <path d="M40,78 Q66,50 88,78 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="2.5" />
          </g>
        );
      case 'penguin':
        return (
          <g>
            <ellipse cx="50" cy="54" rx="22" ry="30" fill="#1e293b" />
            <ellipse cx="50" cy="60" rx="14" ry="20" fill="#ffffff" />
            <polygon points="46,40 54,40 50,48" fill="#f59e0b" />
            <circle cx="43" cy="36" r="2.2" fill="#fff" />
            <circle cx="57" cy="36" r="2.2" fill="#fff" />
          </g>
        );
      case 'ice':
        return (
          <g>
            <polygon points="20,76 38,24 62,36 82,76" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="38,24 52,76 82,76 62,36" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'forest':
      case 'tree':
        return (
          <g>
            <rect x="44" y="60" width="12" height="26" rx="2" fill="#92400e" />
            <polygon points="50,14 78,52 22,52" fill="#10b981" stroke="#065f46" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="50,32 82,66 18,66" fill="#059669" stroke="#065f46" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'leaf':
        return (
          <g>
            <path d="M22,78 C22,36 52,18 82,18 C82,48 64,78 22,78 Z" fill="#10b981" stroke="#065f46" strokeWidth="3" />
            <line x1="22" y1="78" x2="72" y2="28" stroke="#065f46" strokeWidth="2.5" />
          </g>
        );
      case 'apple':
        return (
          <g>
            <path d="M50,32 C34,24 20,38 24,58 C28,78 42,86 50,80 C58,86 72,78 76,58 C80,38 66,24 50,32 Z" fill="#e11d48" stroke="#881337" strokeWidth="2.5" />
            <path d="M50,32 L52,18" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="62" cy="22" rx="9" ry="5" fill="#10b981" stroke="#065f46" strokeWidth="2" />
          </g>
        );
      case 'seed':
        return (
          <g>
            <path d="M50,24 C66,44 68,72 50,84 C32,72 34,44 50,24 Z" fill="#b45309" stroke="#78350f" strokeWidth="3" />
            <line x1="50" y1="34" x2="50" y2="74" stroke="#fef3c7" strokeWidth="2.5" />
          </g>
        );
      case 'flower':
        return (
          <g>
            <line x1="50" y1="54" x2="50" y2="88" stroke="#059669" strokeWidth="4" />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <ellipse key={a} cx="50" cy="26" rx="8" ry="13" fill="#f43f5e" stroke="#9f1239" strokeWidth="2" transform={`rotate(${a} 50 42)`} />
            ))}
            <circle cx="50" cy="42" r="10" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
          </g>
        );
      case 'sun':
        return (
          <g>
            <circle cx="50" cy="50" r="18" fill="#fbbf24" stroke="#b45309" strokeWidth="3" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <line key={a} x1="50" y1="14" x2="50" y2="24" stroke="#d97706" strokeWidth="4" strokeLinecap="round" transform={`rotate(${a} 50 50)`} />
            ))}
          </g>
        );
      case 'moon':
        return <path d="M62,18 A32,32 0 1,0 62,82 A23,23 0 1,1 62,18 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="3" />;
      case 'rain':
        return (
          <g>
            <path d="M26,52 A14,14 0 0,1 38,28 A18,18 0 0,1 72,34 A12,12 0 0,1 74,52 Z" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" />
            <line x1="34" y1="62" x2="30" y2="80" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
            <line x1="50" y1="62" x2="46" y2="80" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
            <line x1="66" y1="62" x2="62" y2="80" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'umbrella':
        return (
          <g>
            <path d="M16,52 A34,34 0 0,1 84,52 Z" fill="#7c3aed" stroke="#4c1d95" strokeWidth="3" />
            <path d="M50,52 L50,78 A6,6 0 0,1 38,78" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'snow':
        return (
          <g stroke="#0284c7" strokeWidth="4" strokeLinecap="round">
            <line x1="50" y1="16" x2="50" y2="84" />
            <line x1="16" y1="50" x2="84" y2="50" />
            <line x1="26" y1="26" x2="74" y2="74" />
            <line x1="74" y1="26" x2="26" y2="74" />
          </g>
        );
      case 'coat':
        return (
          <path d="M36,18 L64,18 L84,38 L74,48 L66,42 L66,84 L34,84 L34,42 L26,48 L16,38 Z" fill="#2563eb" stroke="#1e3a8a" strokeWidth="3" strokeLinejoin="round" />
        );
      case 'pencil':
        return (
          <g transform="rotate(-35 50 50)">
            <rect x="42" y="22" width="16" height="50" fill="#fbbf24" stroke="#78350f" strokeWidth="2.5" />
            <polygon points="42,72 58,72 50,88" fill="#fde68a" stroke="#78350f" strokeWidth="2.5" />
            <rect x="42" y="14" width="16" height="10" rx="2" fill="#f43f5e" stroke="#78350f" strokeWidth="2" />
          </g>
        );
      case 'notebook':
      case 'book':
        return (
          <g>
            <rect x="22" y="16" width="56" height="68" rx="6" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="3" />
            <rect x="30" y="26" width="40" height="48" rx="2" fill="#ffffff" />
            <line x1="36" y1="38" x2="64" y2="38" stroke="#94a3b8" strokeWidth="3" />
            <line x1="36" y1="50" x2="64" y2="50" stroke="#94a3b8" strokeWidth="3" />
            <line x1="36" y1="62" x2="54" y2="62" stroke="#94a3b8" strokeWidth="3" />
          </g>
        );
      case 'brush':
        return (
          <g transform="rotate(-35 50 50)">
            <rect x="45" y="16" width="10" height="44" rx="4" fill="#b45309" stroke="#78350f" strokeWidth="2" />
            <path d="M40,60 L60,60 L56,84 Q50,90 44,84 Z" fill="#e11d48" stroke="#881337" strokeWidth="2" />
          </g>
        );
      case 'palette':
        return (
          <g>
            <path d="M50,16 C72,16 86,32 84,52 C82,66 70,66 64,62 C58,58 54,68 58,76 C60,82 52,86 44,84 C24,80 14,62 16,42 C18,24 34,16 50,16 Z" fill="#fde68a" stroke="#92400e" strokeWidth="3" />
            <circle cx="34" cy="38" r="5" fill="#e11d48" />
            <circle cx="52" cy="30" r="5" fill="#2563eb" />
            <circle cx="68" cy="40" r="5" fill="#059669" />
            <circle cx="32" cy="56" r="5" fill="#7c3aed" />
          </g>
        );
      case 'scissors':
        return (
          <g stroke="#334155" strokeWidth="3.5" fill="none">
            <circle cx="30" cy="72" r="10" fill="#dbeafe" />
            <circle cx="70" cy="72" r="10" fill="#dbeafe" />
            <line x1="36" y1="64" x2="72" y2="20" strokeLinecap="round" />
            <line x1="64" y1="64" x2="28" y2="20" strokeLinecap="round" />
          </g>
        );
      case 'paper':
        return (
          <g>
            <polygon points="24,14 64,14 76,26 76,86 24,86" fill="#ffffff" stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
            <polyline points="64,14 64,26 76,26" fill="none" stroke="#334155" strokeWidth="2.5" />
          </g>
        );
      case 'key':
        return (
          <g>
            <circle cx="32" cy="50" r="14" fill="#fbbf24" stroke="#92400e" strokeWidth="3" />
            <circle cx="32" cy="50" r="5" fill="#fff" />
            <path d="M46,50 L84,50 M72,50 L72,62 M82,50 L82,60" stroke="#92400e" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );
      case 'lock':
        return (
          <g>
            <path d="M34,44 L34,32 A16,16 0 0,1 66,32 L66,44" fill="none" stroke="#475569" strokeWidth="5" />
            <rect x="24" y="44" width="52" height="40" rx="8" fill="#fbbf24" stroke="#92400e" strokeWidth="3" />
            <circle cx="50" cy="62" r="5" fill="#78350f" />
          </g>
        );
      case 'hammer':
        return (
          <g>
            <rect x="45" y="34" width="10" height="52" rx="3" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
            <rect x="22" y="18" width="56" height="18" rx="4" fill="#64748b" stroke="#1e293b" strokeWidth="2.5" />
          </g>
        );
      case 'nail':
        return (
          <g>
            <rect x="34" y="16" width="32" height="8" rx="2" fill="#475569" />
            <polygon points="46,24 54,24 50,86" fill="#94a3b8" stroke="#1e293b" strokeWidth="2.5" />
          </g>
        );
      case 'car':
        return (
          <g>
            <path d="M16,64 L22,42 L40,34 L64,34 L78,44 L84,64 Z" fill="#e11d48" stroke="#881337" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="32" cy="68" r="10" fill="#1e293b" />
            <circle cx="68" cy="68" r="10" fill="#1e293b" />
            <circle cx="32" cy="68" r="4" fill="#cbd5e1" />
            <circle cx="68" cy="68" r="4" fill="#cbd5e1" />
          </g>
        );
      case 'wheel':
        return (
          <g>
            <circle cx="50" cy="50" r="32" fill="#1e293b" />
            <circle cx="50" cy="50" r="18" fill="#cbd5e1" />
            <circle cx="50" cy="50" r="6" fill="#475569" />
          </g>
        );
      case 'ship':
        return (
          <g>
            <polygon points="16,58 84,58 72,80 28,80" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.5" />
            <rect x="36" y="38" width="28" height="20" fill="#ffffff" stroke="#1e3a8a" strokeWidth="2.5" />
            <rect x="46" y="24" width="8" height="14" fill="#e11d48" />
          </g>
        );
      case 'anchor':
        return (
          <g stroke="#1e3a8a" strokeWidth="4.5" fill="none" strokeLinecap="round">
            <circle cx="50" cy="24" r="7" />
            <line x1="50" y1="31" x2="50" y2="80" />
            <line x1="34" y1="42" x2="66" y2="42" />
            <path d="M24,62 A26,26 0 0,0 76,62" />
          </g>
        );
      case 'plane':
        return (
          <polygon points="50,12 58,42 88,54 88,62 58,56 56,76 68,84 68,88 50,84 32,88 32,84 44,76 42,56 12,62 12,54 42,42" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2.5" strokeLinejoin="round" />
        );
      case 'wing':
        return <path d="M16,74 C24,34 52,18 86,20 C76,42 64,58 46,66 L80,58 C66,74 44,82 16,74 Z" fill="#bae6fd" stroke="#0369a1" strokeWidth="3" />;
      case 'train':
        return (
          <g>
            <rect x="18" y="34" width="64" height="34" rx="6" fill="#059669" stroke="#064e3b" strokeWidth="2.5" />
            <rect x="26" y="20" width="12" height="14" fill="#1e293b" />
            <circle cx="32" cy="74" r="8" fill="#1e293b" />
            <circle cx="52" cy="74" r="8" fill="#1e293b" />
            <circle cx="70" cy="74" r="8" fill="#1e293b" />
          </g>
        );
      case 'rail':
        return (
          <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
            <line x1="30" y1="14" x2="20" y2="86" />
            <line x1="70" y1="14" x2="80" y2="86" />
            <line x1="26" y1="28" x2="74" y2="28" />
            <line x1="24" y1="48" x2="76" y2="48" />
            <line x1="22" y1="68" x2="78" y2="68" />
          </g>
        );
      case 'bike':
        return (
          <g stroke="#2563eb" strokeWidth="3.5" fill="none">
            <circle cx="26" cy="68" r="14" stroke="#1e293b" />
            <circle cx="74" cy="68" r="14" stroke="#1e293b" />
            <polyline points="26,68 46,44 66,44 74,68 46,68 26,68" />
          </g>
        );
      case 'helmet':
        return <path d="M18,62 A32,32 0 0,1 82,62 L82,70 L18,70 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="3" />;
      case 'glasses':
        return (
          <g stroke="#1e293b" strokeWidth="3.5" fill="#dbeafe">
            <circle cx="30" cy="52" r="15" />
            <circle cx="70" cy="52" r="15" />
            <line x1="45" y1="52" x2="55" y2="52" />
          </g>
        );
      case 'clock':
        return (
          <g>
            <circle cx="50" cy="50" r="32" fill="#ffffff" stroke="#1e3a8a" strokeWidth="4" />
            <line x1="50" y1="50" x2="50" y2="28" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <line x1="50" y1="50" x2="68" y2="54" stroke="#e11d48" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      case 'thermometer':
        return (
          <g>
            <rect x="44" y="14" width="12" height="54" rx="6" fill="#ffffff" stroke="#334155" strokeWidth="3" />
            <circle cx="50" cy="74" r="12" fill="#e11d48" stroke="#881337" strokeWidth="3" />
            <rect x="47" y="34" width="6" height="36" fill="#e11d48" />
          </g>
        );
      case 'compass':
        return (
          <g>
            <circle cx="50" cy="50" r="32" fill="#f8fafc" stroke="#1e293b" strokeWidth="3.5" />
            <polygon points="50,22 58,50 50,78 42,50" fill="#e11d48" />
            <polygon points="50,50 58,50 50,78 42,50" fill="#2563eb" />
          </g>
        );
      case 'magnet':
        return (
          <g>
            <path d="M26,22 L26,56 A24,24 0 0,0 74,56 L74,22 L60,22 L60,56 A10,10 0 0,1 40,56 L40,22 Z" fill="#e11d48" stroke="#881337" strokeWidth="2.5" />
            <rect x="26" y="22" width="14" height="12" fill="#cbd5e1" />
            <rect x="60" y="22" width="14" height="12" fill="#cbd5e1" />
          </g>
        );
      case 'bulb':
        return (
          <g>
            <path d="M32,44 A18,18 0 1,1 68,44 C68,54 60,58 60,68 L40,68 C40,58 32,54 32,44 Z" fill="#fde047" stroke="#a16207" strokeWidth="3" />
            <rect x="40" y="70" width="20" height="12" rx="3" fill="#64748b" />
          </g>
        );
      case 'battery':
        return (
          <g>
            <rect x="30" y="24" width="40" height="60" rx="6" fill="#10b981" stroke="#065f46" strokeWidth="3" />
            <rect x="42" y="16" width="16" height="8" rx="2" fill="#475569" />
            <polygon points="52,36 42,56 50,56 48,72 60,50 52,50" fill="#fef08a" />
          </g>
        );
      case 'doctor':
        return (
          <g>
            <circle cx="50" cy="30" r="14" fill="#fed7aa" stroke="#9a3412" strokeWidth="2.5" />
            <path d="M24,84 C24,58 34,48 50,48 C66,48 76,58 76,84 Z" fill="#ffffff" stroke="#1e3a8a" strokeWidth="3" />
            <path d="M46,60 L54,60 M50,56 L50,64" stroke="#e11d48" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'stethoscope':
        return (
          <g stroke="#1e293b" strokeWidth="4" fill="none">
            <path d="M28,22 L28,44 A22,22 0 0,0 72,44 L72,22" />
            <path d="M50,66 L50,80 L74,80" />
            <circle cx="78" cy="80" r="7" fill="#38bdf8" />
          </g>
        );
      case 'chef':
        return (
          <g>
            <path d="M28,44 A12,12 0 0,1 38,24 A14,14 0 0,1 62,24 A12,12 0 0,1 72,44 Z" fill="#ffffff" stroke="#334155" strokeWidth="2.5" />
            <rect x="30" y="44" width="40" height="12" fill="#f8fafc" stroke="#334155" strokeWidth="2.5" />
            <circle cx="50" cy="70" r="14" fill="#fed7aa" stroke="#9a3412" strokeWidth="2.5" />
          </g>
        );
      case 'pot':
        return (
          <g>
            <rect x="24" y="42" width="52" height="38" rx="6" fill="#64748b" stroke="#1e293b" strokeWidth="3" />
            <rect x="20" y="34" width="60" height="8" rx="3" fill="#94a3b8" stroke="#1e293b" strokeWidth="2.5" />
            <path d="M44,28 L56,28" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'firefighter':
        return (
          <g>
            <path d="M24,42 A26,22 0 0,1 76,42 L82,48 L18,48 Z" fill="#e11d48" stroke="#881337" strokeWidth="2.5" />
            <circle cx="50" cy="64" r="16" fill="#fed7aa" stroke="#9a3412" strokeWidth="2.5" />
          </g>
        );
      case 'truck':
        return (
          <g>
            <rect x="14" y="38" width="48" height="30" rx="4" fill="#e11d48" stroke="#881337" strokeWidth="2.5" />
            <path d="M62,46 L80,46 L86,68 L62,68 Z" fill="#f43f5e" stroke="#881337" strokeWidth="2.5" />
            <circle cx="30" cy="72" r="9" fill="#1e293b" />
            <circle cx="72" cy="72" r="9" fill="#1e293b" />
          </g>
        );
      case 'astronaut':
        return (
          <g>
            <circle cx="50" cy="40" r="22" fill="#ffffff" stroke="#334155" strokeWidth="3" />
            <ellipse cx="50" cy="40" rx="14" ry="11" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="2" />
            <rect x="30" y="62" width="40" height="24" rx="8" fill="#e2e8f0" stroke="#334155" strokeWidth="2.5" />
          </g>
        );
      case 'rocket':
        return (
          <g>
            <path d="M50,12 C64,26 66,52 62,72 L38,72 C34,52 36,26 50,12 Z" fill="#f8fafc" stroke="#1e3a8a" strokeWidth="2.5" />
            <polygon points="38,56 24,74 38,72" fill="#e11d48" />
            <polygon points="62,56 76,74 62,72" fill="#e11d48" />
            <circle cx="50" cy="40" r="7" fill="#38bdf8" stroke="#1e3a8a" strokeWidth="2" />
            <polygon points="44,72 56,72 50,88" fill="#f59e0b" />
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {renderIcon()}
    </svg>
  );
};
