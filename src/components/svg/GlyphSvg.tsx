import React from 'react';
import { PALETTE } from '../../core/constants';
import type { ColorKey, FillStyle, GeoShape, GlyphSpec } from '../../types/bilsem';

let uidSeq = 0;

export function renderGeoPath(shape: GeoShape, fill: string, stroke: string, strokeW = 2.6): React.ReactNode {
  switch (shape) {
    case 'circle':
      return <circle cx="50" cy="50" r="34" fill={fill} stroke={stroke} strokeWidth={strokeW} />;
    case 'square':
      return <rect x="18" y="18" width="64" height="64" rx="6" fill={fill} stroke={stroke} strokeWidth={strokeW} />;
    case 'triangle':
      return <polygon points="50,14 86,82 14,82" fill={fill} stroke={stroke} strokeWidth={strokeW} strokeLinejoin="round" />;
    case 'diamond':
      return <polygon points="50,12 86,50 50,88 14,50" fill={fill} stroke={stroke} strokeWidth={strokeW} strokeLinejoin="round" />;
    case 'pentagon':
      return <polygon points="50,12 86,39 72,84 28,84 14,39" fill={fill} stroke={stroke} strokeWidth={strokeW} strokeLinejoin="round" />;
    case 'hexagon':
      return <polygon points="50,12 84,31 84,69 50,88 16,69 16,31" fill={fill} stroke={stroke} strokeWidth={strokeW} strokeLinejoin="round" />;
    case 'star':
      return (
        <polygon
          points="50,11 61,36 88,39 67,57 73,84 50,70 27,84 33,57 12,39 39,36"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeW}
          strokeLinejoin="round"
        />
      );
    case 'arrow':
      return (
        <polygon
          points="50,12 84,46 64,46 64,86 36,86 36,46 16,46"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeW}
          strokeLinejoin="round"
        />
      );
    case 'halfCircle':
      return (
        <path
          d="M16,66 A34,34 0 0,1 84,66 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeW}
          strokeLinejoin="round"
        />
      );
    case 'crescent':
      return (
        <path
          d="M64,18 A34,34 0 1,0 64,82 A25,25 0 1,1 64,18 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeW}
          strokeLinejoin="round"
        />
      );
    case 'cross':
      return (
        <polygon
          points="38,14 62,14 62,38 86,38 86,62 62,62 62,86 38,86 38,62 14,62 14,38 38,38"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeW}
          strokeLinejoin="round"
        />
      );
    case 'trapezoid':
      return (
        <polygon
          points="28,22 72,22 86,78 14,78"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeW}
          strokeLinejoin="round"
        />
      );
    case 'Lshape':
      return (
        <polygon
          points="20,16 46,16 46,58 82,58 82,84 20,84"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeW}
          strokeLinejoin="round"
        />
      );
    case 'flag':
      return (
        <path
          d="M24,14 L24,86 M24,18 L78,32 L24,52 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeW + 1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
  }
}

function getFillValue(color: ColorKey, fillStyle: FillStyle | undefined, patId: string): { fill: string; defs: React.ReactNode } {
  const c = PALETTE[color];
  if (fillStyle === 'outline') {
    return { fill: '#ffffff', defs: null };
  }
  if (fillStyle === 'striped') {
    return {
      fill: `url(#${patId})`,
      defs: (
        <pattern id={patId} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="10" height="10" fill={c.light} />
          <line x1="0" y1="0" x2="0" y2="10" stroke={c.fill} strokeWidth="5" />
        </pattern>
      ),
    };
  }
  if (fillStyle === 'dotted') {
    return {
      fill: `url(#${patId})`,
      defs: (
        <pattern id={patId} width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill={c.light} />
          <circle cx="6" cy="6" r="3" fill={c.fill} />
        </pattern>
      ),
    };
  }
  return { fill: c.fill, defs: null };
}

export const GlyphSvg: React.FC<{ glyph: GlyphSpec; className?: string }> = ({ glyph, className = 'w-full h-full' }) => {
  const patId = React.useMemo(() => `pat_${++uidSeq}`, []);
  const c = PALETTE[glyph.color];
  const { fill, defs } = getFillValue(glyph.color, glyph.fill, patId);
  const count = glyph.count ?? 1;
  const rot = glyph.rotation ?? 0;
  const sc = glyph.scale ?? 1;
  const mx = glyph.mirrorX ? -1 : 1;

  const positions: Array<[number, number, number]> =
    count === 1
      ? [[50, 50, 1]]
      : count === 2
      ? [[30, 50, 0.52], [70, 50, 0.52]]
      : count === 3
      ? [[50, 28, 0.46], [28, 70, 0.46], [72, 70, 0.46]]
      : [[29, 29, 0.44], [71, 29, 0.44], [29, 71, 0.44], [71, 71, 0.44]];

  const dotCoords: Record<0 | 1 | 2 | 3, [number, number]> = {
    0: [16, 16],
    1: [84, 16],
    2: [84, 84],
    3: [16, 84],
  };

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {defs && <defs>{defs}</defs>}
      {positions.map(([cx, cy, subScale], i) => {
        const s = sc * subScale;
        return (
          <g
            key={i}
            transform={`translate(${cx}, ${cy}) rotate(${rot}) scale(${s * mx}, ${s}) translate(-50, -50)`}
          >
            {renderGeoPath(glyph.shape, fill, c.stroke, glyph.fill === 'outline' ? 4.5 : 2.8)}
            {glyph.innerShape && (
              <g transform="translate(50, 50) scale(0.42) translate(-50, -50)">
                {renderGeoPath(
                  glyph.innerShape,
                  glyph.innerColor ? PALETTE[glyph.innerColor].fill : '#ffffff',
                  glyph.innerColor ? PALETTE[glyph.innerColor].stroke : c.stroke,
                  4
                )}
              </g>
            )}
          </g>
        );
      })}
      {glyph.dotCorner !== undefined && (
        <circle
          cx={dotCoords[glyph.dotCorner][0]}
          cy={dotCoords[glyph.dotCorner][1]}
          r="7"
          fill="#0f172a"
        />
      )}
    </svg>
  );
};
