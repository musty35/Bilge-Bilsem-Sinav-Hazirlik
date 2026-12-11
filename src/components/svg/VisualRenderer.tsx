import React from 'react';
import { PALETTE } from '../../core/constants';
import type { ColorKey, GeoShape, MosaicSpec, PaperHoleSpec, VisualSpec } from '../../types/bilsem';
import { GlyphSvg, renderGeoPath } from './GlyphSvg';
import { SemanticIconSvg } from './SemanticIconSvg';

function MiniShape({ shape, color, size = 26 }: { shape: GeoShape; color: ColorKey; size?: number }) {
  const c = PALETTE[color];
  return (
    <svg viewBox="0 0 100 100" style={{ width: size, height: size }} className="shrink-0" aria-hidden="true">
      {renderGeoPath(shape, c.fill, c.stroke, 4)}
    </svg>
  );
}

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `rgb(${r},${g},${b})`;
}

const IsoCubesSvg: React.FC<{
  heights: number[][];
  color?: ColorKey;
  colored?: Array<{ r: number; c: number; z: number; color: ColorKey }>;
  arrow?: 'top' | 'front' | 'right';
}> = ({ heights, color = 'blue', colored, arrow }) => {
  const cubes: Array<{ r: number; c: number; z: number; hex: string }> = [];
  if (colored && colored.length > 0) {
    for (const v of colored) {
      cubes.push({ r: v.r, c: v.c, z: v.z, hex: PALETTE[v.color].fill });
    }
  } else {
    const baseHex = PALETTE[color].fill;
    for (let r = 0; r < heights.length; r++) {
      for (let c = 0; c < heights[r].length; c++) {
        for (let z = 0; z < heights[r][c]; z++) {
          cubes.push({ r, c, z, hex: baseHex });
        }
      }
    }
  }
  // Painter's algorithm: back-to-front, bottom-to-top
  cubes.sort((a, b) => a.r + a.c - (b.r + b.c) || a.z - b.z);

  const dx = 22;
  const dy = 12;
  const dz = 22;
  const pts = cubes.map((k) => {
    const x = (k.c - k.r) * dx;
    const y = (k.c + k.r) * dy - k.z * dz;
    return { ...k, x, y };
  });

  const minX = Math.min(...pts.map((p) => p.x - dx), -40) - 18;
  const maxX = Math.max(...pts.map((p) => p.x + dx), 40) + 18;
  const minY = Math.min(...pts.map((p) => p.y - dy), -40) - (arrow === 'top' ? 38 : 18);
  const maxY = Math.max(...pts.map((p) => p.y + dy + dz), 40) + 18;

  return (
    <svg viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`} className="w-full h-full max-h-56" aria-hidden="true">
      {arrow === 'top' && (
        <g transform={`translate(0, ${minY + 18})`}>
          <line x1="0" y1="-10" x2="0" y2="12" stroke="#e11d48" strokeWidth="4" strokeLinecap="round" />
          <polygon points="-8,6 8,6 0,16" fill="#e11d48" />
          <text x="14" y="5" fontSize="11" fontWeight="700" fill="#be123c">ÜSTTEN</text>
        </g>
      )}
      {arrow === 'right' && (
        <g transform={`translate(${maxX - 18}, ${(minY + maxY) / 2})`}>
          <line x1="12" y1="0" x2="-10" y2="0" stroke="#e11d48" strokeWidth="4" strokeLinecap="round" />
          <polygon points="-4,-7 -4,7 -14,0" fill="#e11d48" />
        </g>
      )}
      {arrow === 'front' && (
        <g transform={`translate(${minX + 26}, ${maxY - 14})`}>
          <line x1="-10" y1="10" x2="8" y2="-4" stroke="#e11d48" strokeWidth="4" strokeLinecap="round" />
          <polygon points="1,-8 12,-7 8,4" fill="#e11d48" />
        </g>
      )}
      {pts.map((p, idx) => {
        const topColor = shadeHex(p.hex, 1.18);
        const leftColor = shadeHex(p.hex, 0.92);
        const rightColor = shadeHex(p.hex, 0.68);
        const topPts = `${p.x},${p.y - dy} ${p.x + dx},${p.y} ${p.x},${p.y + dy} ${p.x - dx},${p.y}`;
        const leftPts = `${p.x - dx},${p.y} ${p.x},${p.y + dy} ${p.x},${p.y + dy + dz} ${p.x - dx},${p.y + dz}`;
        const rightPts = `${p.x + dx},${p.y} ${p.x},${p.y + dy} ${p.x},${p.y + dy + dz} ${p.x + dx},${p.y + dz}`;
        return (
          <g key={idx}>
            <polygon points={topPts} fill={topColor} stroke="#0f172a" strokeWidth="1.4" strokeLinejoin="round" />
            <polygon points={leftPts} fill={leftColor} stroke="#0f172a" strokeWidth="1.4" strokeLinejoin="round" />
            <polygon points={rightPts} fill={rightColor} stroke="#0f172a" strokeWidth="1.4" strokeLinejoin="round" />
          </g>
        );
      })}
    </svg>
  );
};

const MosaicTile: React.FC<{ spec: MosaicSpec; r: number; c: number }> = ({ spec, r, c }) => {
  const [c0, c1, c2] = spec.colors.map((k) => PALETTE[k].fill);
  const flip = spec.flipColors;
  const colA = flip ? c1 : c0;
  const colB = flip ? c0 : c1;
  const colC = c2;
  const s = 100;

  switch (spec.pattern) {
    case 'stripes': {
      const parity = (r + c) % 3;
      const bg = parity === 0 ? colA : parity === 1 ? colB : colC;
      const fg = parity === 0 ? colB : parity === 1 ? colC : colA;
      return (
        <g>
          <rect width={s} height={s} fill={bg} />
          <polygon points={`0,0 ${s},0 0,${s}`} fill={fg} opacity="0.85" />
          <circle cx="50" cy="50" r="16" fill="#ffffff" opacity="0.7" />
        </g>
      );
    }
    case 'checker': {
      const even = (r + c) % 2 === 0;
      return (
        <g>
          <rect width={s} height={s} fill={even ? colA : colB} />
          <polygon points={even ? '0,0 100,0 100,100' : '0,0 100,100 0,100'} fill={colC} opacity="0.55" />
          {even ? <circle cx="50" cy="50" r="18" fill="#fff" /> : <rect x="34" y="34" width="32" height="32" fill="#fff" />}
        </g>
      );
    }
    case 'rings': {
      const d = Math.abs(r - (spec.size - 1) / 2) + Math.abs(c - (spec.size - 1) / 2);
      const band = Math.floor(d) % 3;
      const bg = band === 0 ? colA : band === 1 ? colB : colC;
      return (
        <g>
          <rect width={s} height={s} fill={bg} />
          <path d={`M0,${band % 2 === 0 ? 50 : 0} L100,${band % 2 === 0 ? 50 : 100}`} stroke="#fff" strokeWidth="10" />
          <circle cx="50" cy="50" r="14" fill="#0f172a" opacity="0.28" />
        </g>
      );
    }
    case 'triangles': {
      const k = (r * 2 + c) % 4;
      const bg = k % 2 === 0 ? colA : colB;
      const triPts =
        k === 0 ? '0,0 100,0 50,100' :
        k === 1 ? '0,100 100,100 50,0' :
        k === 2 ? '0,0 0,100 100,50' :
                  '100,0 100,100 0,50';
      return (
        <g>
          <rect width={s} height={s} fill={bg} />
          <polygon points={triPts} fill={colC} />
        </g>
      );
    }
    case 'diamonds': {
      const m = (r + c) % 2 === 0;
      return (
        <g>
          <rect width={s} height={s} fill={m ? colA : colB} />
          <polygon points="50,8 92,50 50,92 8,50" fill={m ? colC : colA} stroke="#fff" strokeWidth="4" />
          <circle cx={m ? 50 : 22} cy={m ? 50 : 22} r="10" fill="#fff" />
        </g>
      );
    }
    case 'labyrinth': {
      const dir = (r + c) % 2 === 0;
      return (
        <g>
          <rect width={s} height={s} fill={PALETTE[spec.colors[0]].light} />
          <path
            d={dir ? 'M0,50 A50,50 0 0,1 50,0 M50,100 A50,50 0 0,1 100,50' : 'M0,50 A50,50 0 0,0 50,100 M50,0 A50,50 0 0,0 100,50'}
            fill="none"
            stroke={colA}
            strokeWidth="16"
          />
          <circle cx={dir ? 25 : 75} cy={dir ? 25 : 75} r="11" fill={colB} />
        </g>
      );
    }
  }
};

function renderHoleSvg(h: PaperHoleSpec, key: number) {
  const cx = 12 + h.x * 76;
  const cy = 12 + h.y * 76;
  if (h.shape === 'circle') return <circle key={key} cx={cx} cy={cy} r="6.5" fill="#1e293b" />;
  if (h.shape === 'square') return <rect key={key} x={cx - 6} y={cy - 6} width="12" height="12" fill="#1e293b" />;
  if (h.shape === 'diamond') return <polygon key={key} points={`${cx},${cy - 7} ${cx + 7},${cy} ${cx},${cy + 7} ${cx - 7},${cy}`} fill="#1e293b" />;
  return <polygon key={key} points={`${cx},${cy - 7} ${cx + 7},${cy + 6} ${cx - 7},${cy + 6}`} fill="#1e293b" />;
}

export const VisualRenderer: React.FC<{ spec: VisualSpec; compact?: boolean }> = ({ spec, compact = false }) => {
  switch (spec.kind) {
    case 'glyph':
      return (
        <div className={compact ? 'w-16 h-16 mx-auto' : 'w-24 h-24 mx-auto'}>
          <GlyphSvg glyph={spec.glyph} />
        </div>
      );

    case 'text':
      return (
        <div className="flex flex-col items-center justify-center py-2 px-3 text-center">
          <span
            className="font-extrabold tracking-tight"
            style={{
              fontSize: compact ? '1.35rem' : '1.75rem',
              color: spec.accent ? PALETTE[spec.accent].stroke : '#0f172a',
            }}
          >
            {spec.text}
          </span>
          {spec.subtext && <span className="text-xs text-slate-500 mt-1">{spec.subtext}</span>}
        </div>
      );

    case 'iconCard':
      return (
        <div className="flex flex-col items-center justify-center gap-1 py-1">
          <SemanticIconSvg icon={spec.icon} className={compact ? 'w-12 h-12' : 'w-16 h-16'} />
          <span className="text-sm font-bold text-slate-800">{spec.label}</span>
        </div>
      );

    case 'matrix':
      return (
        <div
          className="grid gap-1.5 bg-slate-200 p-2 rounded-xl border border-slate-300 mx-auto"
          style={{
            gridTemplateColumns: `repeat(${spec.size}, minmax(0, 1fr))`,
            width: spec.size === 3 ? '230px' : '180px',
          }}
        >
          {spec.cells.map((cell, i) => (
            <div
              key={i}
              className={`aspect-square rounded-lg flex items-center justify-center p-1.5 ${
                cell === null
                  ? 'bg-amber-50 border-2 border-dashed border-amber-500'
                  : 'bg-white border border-slate-200'
              }`}
            >
              {cell ? <GlyphSvg glyph={cell} /> : <span className="text-2xl font-black text-amber-600">?</span>}
            </div>
          ))}
        </div>
      );

    case 'gridMerge':
      return (
        <div className="flex flex-col gap-2 mx-auto w-fit bg-slate-100 p-2.5 rounded-xl border border-slate-300">
          {spec.rows.map((row, rIdx) => (
            <div key={rIdx} className="flex items-center gap-2">
              {row.map((g, cIdx) => (
                <React.Fragment key={cIdx}>
                  {cIdx === 1 && <span className="text-slate-400 font-black">+</span>}
                  {cIdx === 2 && <span className="text-slate-400 font-black">=</span>}
                  <div
                    className={`w-14 h-14 rounded-lg p-1 flex items-center justify-center ${
                      g === null ? 'bg-amber-50 border-2 border-dashed border-amber-500' : 'bg-white border border-slate-200'
                    }`}
                  >
                    {g === null ? (
                      <span className="text-xl font-black text-amber-600">?</span>
                    ) : (
                      <div className="grid grid-cols-3 gap-0.5 w-full h-full">
                        {g.flat().map((v, k) => (
                          <div
                            key={k}
                            className="rounded-[2px]"
                            style={{ backgroundColor: v ? PALETTE[spec.color].fill : '#e2e8f0' }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      );

    case 'visualAnalogy':
      return (
        <div className="flex flex-col items-center gap-2.5 mx-auto bg-slate-50 px-4 py-3 rounded-xl border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-20 h-20 bg-white rounded-xl border border-slate-200 p-2"><GlyphSvg glyph={spec.a} /></div>
            <span className="text-2xl font-black text-slate-400">→</span>
            <div className="w-20 h-20 bg-white rounded-xl border border-slate-200 p-2"><GlyphSvg glyph={spec.b} /></div>
          </div>
          <div className="w-full border-t border-dashed border-slate-300" />
          <div className="flex items-center gap-3">
            <div className="w-20 h-20 bg-white rounded-xl border border-slate-200 p-2"><GlyphSvg glyph={spec.c} /></div>
            <span className="text-2xl font-black text-slate-400">→</span>
            <div className="w-20 h-20 bg-amber-50 rounded-xl border-2 border-dashed border-amber-500 flex items-center justify-center">
              <span className="text-3xl font-black text-amber-600">?</span>
            </div>
          </div>
        </div>
      );

    case 'semanticAnalogy':
      return (
        <div className="flex flex-col items-center gap-2.5 mx-auto bg-slate-50 px-4 py-3 rounded-xl border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-24 h-24 bg-white rounded-xl border border-slate-200 flex flex-col items-center justify-center p-1.5">
              <SemanticIconSvg icon={spec.a.icon} className="w-14 h-14" />
              <span className="text-xs font-bold text-slate-700 mt-0.5">{spec.a.label}</span>
            </div>
            <span className="text-2xl font-black text-slate-400">→</span>
            <div className="w-24 h-24 bg-white rounded-xl border border-slate-200 flex flex-col items-center justify-center p-1.5">
              <SemanticIconSvg icon={spec.b.icon} className="w-14 h-14" />
              <span className="text-xs font-bold text-slate-700 mt-0.5">{spec.b.label}</span>
            </div>
          </div>
          <div className="w-full border-t border-dashed border-slate-300" />
          <div className="flex items-center gap-3">
            <div className="w-24 h-24 bg-white rounded-xl border border-slate-200 flex flex-col items-center justify-center p-1.5">
              <SemanticIconSvg icon={spec.c.icon} className="w-14 h-14" />
              <span className="text-xs font-bold text-slate-700 mt-0.5">{spec.c.label}</span>
            </div>
            <span className="text-2xl font-black text-slate-400">→</span>
            <div className="w-24 h-24 bg-amber-50 rounded-xl border-2 border-dashed border-amber-500 flex items-center justify-center">
              <span className="text-3xl font-black text-amber-600">?</span>
            </div>
          </div>
        </div>
      );

    case 'sequence':
      return (
        <div className="flex items-center justify-center flex-wrap gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
          {spec.items.map((item, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span className="text-slate-300 font-bold">›</span>}
              <div
                className={`w-16 h-16 sm:w-18 sm:h-18 rounded-xl p-1.5 flex items-center justify-center ${
                  item === null ? 'bg-amber-50 border-2 border-dashed border-amber-500' : 'bg-white border border-slate-200'
                }`}
              >
                {item ? <GlyphSvg glyph={item} /> : <span className="text-2xl font-black text-amber-600">?</span>}
              </div>
            </React.Fragment>
          ))}
        </div>
      );

    case 'numberSeq':
      return (
        <div className="flex items-center justify-center flex-wrap gap-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
          {spec.values.map((v, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span className="text-slate-400 font-black">→</span>}
              <div
                className={`w-14 h-14 rounded-xl flex items-center justify-center text-xl font-black ${
                  v === null
                    ? 'bg-amber-50 border-2 border-dashed border-amber-500 text-amber-600'
                    : 'bg-white border-2 border-indigo-200 text-indigo-950'
                }`}
              >
                {v === null ? '?' : v}
              </div>
            </React.Fragment>
          ))}
        </div>
      );

    case 'isoCubes':
      return (
        <div className="w-full flex items-center justify-center py-1">
          <IsoCubesSvg heights={spec.heights} color={spec.color} colored={spec.colored} arrow={spec.arrow} />
        </div>
      );

    case 'projGrid':
      return (
        <div
          className="grid gap-1 bg-slate-200 p-1.5 rounded-lg border border-slate-300 mx-auto"
          style={{
            gridTemplateColumns: `repeat(${spec.grid[0]?.length || 3}, minmax(0, 1fr))`,
            width: compact ? '78px' : '116px',
          }}
        >
          {spec.grid.flat().map((c, idx) => (
            <div
              key={idx}
              className="aspect-square rounded-[3px] border border-slate-300"
              style={{ backgroundColor: c ? PALETTE[c].fill : '#ffffff' }}
            />
          ))}
        </div>
      );

    case 'cubeNet': {
      const maxR = Math.max(...spec.cells.map((c) => c.r));
      const maxC = Math.max(...spec.cells.map((c) => c.c));
      const size = 46;
      return (
        <svg
          viewBox={`-6 -6 ${(maxC + 1) * size + 12} ${(maxR + 1) * size + 12}`}
          className="w-full max-w-[260px] max-h-48 mx-auto"
          aria-hidden="true"
        >
          {spec.cells.map((cell, i) => {
            const x = cell.c * size;
            const y = cell.r * size;
            const isHl = spec.highlightIdx === i;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y={y}
                  width={size - 2}
                  height={size - 2}
                  rx="4"
                  fill={isHl ? '#fef3c7' : '#ffffff'}
                  stroke={isHl ? '#d97706' : '#334155'}
                  strokeWidth={isHl ? '3' : '1.8'}
                />
                <g transform={`translate(${x + 5}, ${y + 5}) scale(0.35)`}>
                  {renderGeoPath(cell.symbol, PALETTE[cell.color].fill, PALETTE[cell.color].stroke, 5)}
                </g>
              </g>
            );
          })}
        </svg>
      );
    }

    case 'cube3d': {
      // Single large isometric cube with 3 visible faces: top, front (left-bottom), right (right-bottom)
      return (
        <svg viewBox="0 0 140 140" className={compact ? 'w-20 h-20 mx-auto' : 'w-32 h-32 mx-auto'} aria-hidden="true">
          <polygon points="70,14 122,42 70,70 18,42" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="18,42 70,70 70,126 18,98" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="122,42 70,70 70,126 122,98" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
          <g transform="translate(52, 23) scale(0.36)">
            {renderGeoPath(spec.top.shape, PALETTE[spec.top.color].fill, PALETTE[spec.top.color].stroke, 5)}
          </g>
          <g transform="translate(26, 66) scale(0.34)">
            {renderGeoPath(spec.front.shape, PALETTE[spec.front.color].fill, PALETTE[spec.front.color].stroke, 5)}
          </g>
          <g transform="translate(79, 66) scale(0.34)">
            {renderGeoPath(spec.right.shape, PALETTE[spec.right.color].fill, PALETTE[spec.right.color].stroke, 5)}
          </g>
        </svg>
      );
    }

    case 'symBoard': {
      const n = spec.size;
      const cell = 32;
      const w = n * cell;
      if (spec.axis === 'vertical') {
        return (
          <svg viewBox={`-6 -6 ${w * 2 + 28} ${w + 12}`} className="w-full max-w-[290px] max-h-44 mx-auto" aria-hidden="true">
            {spec.cells.map((row, r) =>
              row.map((col, c) => (
                <rect
                  key={`${r}-${c}`}
                  x={c * cell}
                  y={r * cell}
                  width={cell - 2}
                  height={cell - 2}
                  rx="4"
                  fill={col ? PALETTE[col].fill : '#f1f5f9'}
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                />
              ))
            )}
            <line x1={w + 8} y1="-4" x2={w + 8} y2={w + 4} stroke="#e11d48" strokeWidth="3.5" strokeDasharray="6 4" />
            <rect x={w + 18} y="0" width={w} height={w} rx="8" fill="#fffbeb" stroke="#f59e0b" strokeWidth="2" strokeDasharray="6 4" />
            <text x={w + 18 + w / 2} y={w / 2 + 10} textAnchor="middle" fontSize="28" fontWeight="900" fill="#d97706">?</text>
          </svg>
        );
      }
      return (
        <svg viewBox={`-6 -6 ${w + 12} ${w * 2 + 28}`} className="w-full max-w-[160px] max-h-52 mx-auto" aria-hidden="true">
          {spec.cells.map((row, r) =>
            row.map((col, c) => (
              <rect
                key={`${r}-${c}`}
                x={c * cell}
                y={r * cell}
                width={cell - 2}
                height={cell - 2}
                rx="4"
                fill={col ? PALETTE[col].fill : '#f1f5f9'}
                stroke="#94a3b8"
                strokeWidth="1.2"
              />
            ))
          )}
          <line x1="-4" y1={w + 8} x2={w + 4} y2={w + 8} stroke="#e11d48" strokeWidth="3.5" strokeDasharray="6 4" />
          <rect x="0" y={w + 18} width={w} height={w} rx="8" fill="#fffbeb" stroke="#f59e0b" strokeWidth="2" strokeDasharray="6 4" />
          <text x={w / 2} y={w + 18 + w / 2 + 10} textAnchor="middle" fontSize="28" fontWeight="900" fill="#d97706">?</text>
        </svg>
      );
    }

    case 'miniGrid':
      return (
        <div
          className="grid gap-1 bg-slate-200 p-1.5 rounded-lg border border-slate-300 mx-auto"
          style={{
            gridTemplateColumns: `repeat(${spec.size}, minmax(0, 1fr))`,
            width: compact ? '78px' : '116px',
          }}
        >
          {spec.cells.flat().map((c, idx) => (
            <div
              key={idx}
              className="aspect-square rounded-[3px] border border-slate-300"
              style={{ backgroundColor: c ? PALETTE[c].fill : '#ffffff' }}
            />
          ))}
        </div>
      );

    case 'paperFoldPrompt': {
      const twoFolds = spec.folds.length === 2;
      return (
        <div className="flex items-center justify-center gap-3 flex-wrap bg-slate-50 px-4 py-3 rounded-xl border border-slate-200">
          {/* Step 1: full paper with fold line(s) */}
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 100 100" className="w-20 h-20" aria-hidden="true">
              <rect x="10" y="10" width="80" height="80" rx="4" fill="#dbeafe" stroke="#1e3a8a" strokeWidth="2.5" />
              {spec.folds.includes('vertical') && (
                <line x1="50" y1="6" x2="50" y2="94" stroke="#e11d48" strokeWidth="2.5" strokeDasharray="5 4" />
              )}
              {spec.folds.includes('horizontal') && (
                <line x1="6" y1="50" x2="94" y2="50" stroke="#e11d48" strokeWidth="2.5" strokeDasharray="5 4" />
              )}
              <path
                d={spec.folds[0] === 'vertical' ? 'M76,34 Q64,22 54,34' : 'M34,76 Q22,64 34,54'}
                fill="none"
                stroke="#e11d48"
                strokeWidth="2.5"
                markerEnd="url(#arr)"
              />
            </svg>
            <span className="text-[11px] font-bold text-slate-600">{twoFolds ? '2 kez katla' : 'Ortadan katla'}</span>
          </div>
          <span className="text-xl font-black text-slate-400">→</span>
          {/* Step 2: folded paper with punched holes */}
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 100 100" className="w-20 h-20" aria-hidden="true">
              <rect x="10" y="10" width="80" height="80" rx="4" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4" />
              {twoFolds ? (
                <rect x="10" y="10" width="40" height="40" fill="#93c5fd" stroke="#1e3a8a" strokeWidth="2.5" />
              ) : spec.folds[0] === 'vertical' ? (
                <rect x="10" y="10" width="40" height="80" fill="#93c5fd" stroke="#1e3a8a" strokeWidth="2.5" />
              ) : (
                <rect x="10" y="10" width="80" height="40" fill="#93c5fd" stroke="#1e3a8a" strokeWidth="2.5" />
              )}
              {spec.holes.map((h, i) => renderHoleSvg(h, i))}
            </svg>
            <span className="text-[11px] font-bold text-slate-600">Delik aç</span>
          </div>
          <span className="text-xl font-black text-slate-400">→</span>
          <div className="w-20 h-20 rounded-xl bg-amber-50 border-2 border-dashed border-amber-500 flex items-center justify-center">
            <span className="text-3xl font-black text-amber-600">?</span>
          </div>
        </div>
      );
    }

    case 'paperUnfolded':
      return (
        <svg viewBox="0 0 100 100" className={compact ? 'w-20 h-20 mx-auto' : 'w-24 h-24 mx-auto'} aria-hidden="true">
          <rect x="10" y="10" width="80" height="80" rx="4" fill="#dbeafe" stroke="#1e3a8a" strokeWidth="2.5" />
          {spec.creaseX && <line x1="50" y1="10" x2="50" y2="90" stroke="#93c5fd" strokeWidth="1.5" strokeDasharray="4 3" />}
          {spec.creaseY && <line x1="10" y1="50" x2="90" y2="50" stroke="#93c5fd" strokeWidth="1.5" strokeDasharray="4 3" />}
          {spec.holes.map((h, i) => renderHoleSvg(h, i))}
        </svg>
      );

    case 'mosaicBoard': {
      const n = spec.spec.size;
      return (
        <svg viewBox={`0 0 ${n * 100} ${n * 100}`} className="w-48 h-48 mx-auto rounded-xl border-2 border-slate-700 overflow-hidden" aria-hidden="true">
          {Array.from({ length: n }).map((_, r) =>
            Array.from({ length: n }).map((__, c) => {
              const isMiss = r === spec.spec.missingRow && c === spec.spec.missingCol;
              return (
                <g key={`${r}-${c}`} transform={`translate(${c * 100}, ${r * 100})`}>
                  {isMiss ? (
                    <g>
                      <rect width="100" height="100" fill="#fffbeb" stroke="#d97706" strokeWidth="6" strokeDasharray="10 6" />
                      <text x="50" y="68" textAnchor="middle" fontSize="54" fontWeight="900" fill="#d97706">?</text>
                    </g>
                  ) : (
                    <MosaicTile spec={spec.spec} r={r} c={c} />
                  )}
                </g>
              );
            })
          )}
        </svg>
      );
    }

    case 'mosaicPatch': {
      const r = spec.spec.patchRow ?? spec.spec.missingRow ?? 0;
      const c = spec.spec.patchCol ?? spec.spec.missingCol ?? 0;
      const rot = spec.spec.patchRotation ?? 0;
      return (
        <svg viewBox="0 0 100 100" className={compact ? 'w-18 h-18 mx-auto rounded-lg border-2 border-slate-600' : 'w-24 h-24 mx-auto rounded-lg border-2 border-slate-600'} aria-hidden="true">
          <g transform={`rotate(${rot} 50 50)`}>
            <MosaicTile spec={spec.spec} r={r} c={c} />
          </g>
        </svg>
      );
    }

    case 'shadowScene':
      return (
        <svg viewBox="0 0 120 120" className={compact ? 'w-20 h-20 mx-auto' : 'w-36 h-36 mx-auto'} aria-hidden="true">
          <rect x="2" y="2" width="116" height="116" rx="12" fill={spec.silhouette ? '#f8fafc' : '#ffffff'} stroke="#cbd5e1" strokeWidth="2" />
          {spec.parts.map((pt, i) => {
            const fill = spec.silhouette ? '#0f172a' : PALETTE[pt.color ?? 'blue'].fill;
            const stroke = spec.silhouette ? '#0f172a' : PALETTE[pt.color ?? 'blue'].stroke;
            const sc = pt.size / 100;
            return (
              <g key={i} transform={`translate(${pt.x}, ${pt.y}) rotate(${pt.rotation}) scale(${sc}) translate(-50, -50)`}>
                {renderGeoPath(pt.shape, fill, stroke, spec.silhouette ? 2 : 3.5)}
              </g>
            );
          })}
        </svg>
      );

    case 'pieceSplit': {
      const rows = spec.target.length;
      const cols = spec.target[0]?.length ?? 4;
      return (
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <div
            className="grid gap-1 bg-slate-100 p-2 rounded-xl border-2 border-slate-300"
            style={{ gridTemplateColumns: `repeat(${cols}, 26px)` }}
          >
            {spec.target.flat().map((v, i) => (
              <div
                key={i}
                className="w-[26px] h-[26px] rounded-[4px]"
                style={{
                  backgroundColor: v === 1 ? PALETTE[spec.color].fill : v === 2 ? '#fef3c7' : 'transparent',
                  border: v === 1 ? `1.5px solid ${PALETTE[spec.color].stroke}` : v === 2 ? '2px dashed #d97706' : '1px solid #e2e8f0',
                }}
              />
            ))}
          </div>
        </div>
      );
    }

    case 'piecePair': {
      const renderMini = (mat: number[][], col: ColorKey) => (
        <div
          className="grid gap-0.5"
          style={{ gridTemplateColumns: `repeat(${mat[0]?.length ?? 3}, 14px)` }}
        >
          {mat.flat().map((v, i) => (
            <div
              key={i}
              className="w-[14px] h-[14px] rounded-[2px]"
              style={{
                backgroundColor: v ? PALETTE[col].fill : 'transparent',
                border: v ? `1px solid ${PALETTE[col].stroke}` : '1px solid transparent',
              }}
            />
          ))}
        </div>
      );
      return (
        <div className="flex items-center justify-center gap-2 py-1">
          {renderMini(spec.a, spec.colorA)}
          {spec.b.some((r) => r.some((x) => x > 0)) && (
            <>
              <span className="text-slate-400 font-black text-sm">+</span>
              {renderMini(spec.b, spec.colorB)}
            </>
          )}
        </div>
      );
    }

    case 'cipherBoard':
      return (
        <div className="flex flex-col gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200 mx-auto w-full max-w-sm">
          {spec.rows.map((row, idx) => (
            <div key={idx} className="flex items-center justify-between bg-white px-3 py-1.5 rounded-lg border border-slate-200">
              <div className="flex items-center gap-2">
                {row.glyphs.map((g, i) => (
                  <div key={i} className="w-9 h-9"><GlyphSvg glyph={g} /></div>
                ))}
              </div>
              <span className="text-slate-400 font-bold">=</span>
              <span className="font-mono text-xl font-black tracking-widest text-slate-900">{row.code}</span>
            </div>
          ))}
          <div className="flex items-center justify-between bg-amber-50 px-3 py-2 rounded-lg border-2 border-dashed border-amber-400">
            <div className="flex items-center gap-2">
              {spec.askGlyphs.map((g, i) => (
                <div key={i} className="w-9 h-9"><GlyphSvg glyph={g} /></div>
              ))}
            </div>
            <span className="text-amber-600 font-bold">=</span>
            <span className="font-mono text-xl font-black tracking-widest text-amber-700">? ? ?</span>
          </div>
        </div>
      );

    case 'balanceBoard':
      return (
        <div className="flex flex-col gap-3 w-full max-w-md mx-auto">
          {spec.scales.map((sc, idx) => (
            <div key={idx} className="bg-slate-50 rounded-xl border border-slate-200 px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex-1 flex items-center justify-center gap-1 bg-white rounded-lg py-1.5 border border-slate-200">
                  {sc.left.map((it, i) => <MiniShape key={i} shape={it.shape} color={it.color} size={26} />)}
                </div>
                <span className="font-black text-indigo-600 text-lg">=</span>
                <div className="flex-1 flex items-center justify-center gap-1 bg-white rounded-lg py-1.5 border border-slate-200">
                  {sc.right.map((it, i) => <MiniShape key={i} shape={it.shape} color={it.color} size={26} />)}
                </div>
              </div>
            </div>
          ))}
          <div className="bg-amber-50 rounded-xl border-2 border-dashed border-amber-400 px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1 flex items-center justify-center gap-1 bg-white rounded-lg py-1.5 border border-amber-200">
                {spec.askLeft.map((it, i) => <MiniShape key={i} shape={it.shape} color={it.color} size={26} />)}
              </div>
              <span className="font-black text-amber-600 text-lg">=</span>
              <div className="flex-1 flex items-center justify-center py-1.5 text-xl font-black text-amber-600">?</div>
            </div>
          </div>
        </div>
      );

    case 'equationBoard':
      return (
        <div className="flex flex-col gap-2 w-full max-w-sm mx-auto">
          {spec.rows.map((row, idx) => (
            <div key={idx} className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-slate-200">
              <div className="flex items-center gap-1.5">
                {row.terms.map((t, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <span className="font-black text-slate-400">+</span>}
                    <MiniShape shape={t.shape} color={t.color} size={28} />
                  </React.Fragment>
                ))}
              </div>
              <span className="font-black text-slate-400">=</span>
              <span className="text-xl font-black text-indigo-900 min-w-[2.5rem] text-right">{row.result}</span>
            </div>
          ))}
          <div className="flex items-center justify-between bg-amber-50 px-3 py-2 rounded-xl border-2 border-dashed border-amber-400">
            <div className="flex items-center gap-1.5">
              {spec.askTerms.map((t, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <span className="font-black text-amber-500">+</span>}
                  <MiniShape shape={t.shape} color={t.color} size={28} />
                </React.Fragment>
              ))}
            </div>
            <span className="font-black text-amber-600">=</span>
            <span className="text-xl font-black text-amber-700 min-w-[2.5rem] text-right">?</span>
          </div>
        </div>
      );

    case 'shapeGroup':
      return (
        <div className="flex items-center justify-center flex-wrap gap-1.5 py-1.5 px-2">
          {spec.items.map((it, i) => (
            <MiniShape key={i} shape={it.shape} color={it.color} size={compact ? 24 : 30} />
          ))}
        </div>
      );

    case 'memoryBoard':
      return (
        <div
          className="grid gap-1.5 bg-slate-200 p-2 rounded-xl border border-slate-300 mx-auto"
          style={{
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            width: compact ? '104px' : '210px',
          }}
        >
          {spec.cells.flat().map((cell, i) => (
            <div key={i} className="aspect-square bg-white rounded-lg border border-slate-200 p-1 flex items-center justify-center">
              {cell && <GlyphSvg glyph={cell} />}
            </div>
          ))}
        </div>
      );
  }
};
