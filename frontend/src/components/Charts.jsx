import React from 'react';

export function DonutBreakdown({ correct, incorrect, unattempted, size = 160 }) {
  const total = Math.max(1, correct + incorrect + unattempted);
  const r = 56;
  const c = 2 * Math.PI * r;
  const correctLen = (correct / total) * c;
  const incorrectLen = (incorrect / total) * c;
  const unattemptedLen = (unattempted / total) * c;
  const pct = Math.round((correct / total) * 100);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
      <svg width={size} height={size} viewBox="0 0 140 140" className="shrink-0 -rotate-90">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#e2e8f0" strokeWidth="18" />
        <circle
          cx="70"
          cy="70"
          r={r}
          fill="none"
          stroke="#16a34a"
          strokeWidth="18"
          strokeDasharray={`${correctLen} ${c}`}
          strokeDashoffset="0"
        />
        <circle
          cx="70"
          cy="70"
          r={r}
          fill="none"
          stroke="#dc2626"
          strokeWidth="18"
          strokeDasharray={`${incorrectLen} ${c}`}
          strokeDashoffset={-correctLen}
        />
        <circle
          cx="70"
          cy="70"
          r={r}
          fill="none"
          stroke="#94a3b8"
          strokeWidth="18"
          strokeDasharray={`${unattemptedLen} ${c}`}
          strokeDashoffset={-(correctLen + incorrectLen)}
        />
        <text
          x="70"
          y="70"
          textAnchor="middle"
          dominantBaseline="central"
          className="rotate-90 origin-center fill-navy-900 font-display text-xl font-bold"
          transform="rotate(90 70 70)"
        >
          {pct}%
        </text>
      </svg>
      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-green-600" />
          <span className="text-slate-600">Correct:</span>
          <span className="font-bold text-slate-900">{correct}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-600" />
          <span className="text-slate-600">Incorrect:</span>
          <span className="font-bold text-slate-900">{incorrect}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-slate-400" />
          <span className="text-slate-600">Unattempted:</span>
          <span className="font-bold text-slate-900">{unattempted}</span>
        </div>
      </div>
    </div>
  );
}

export function HorizontalBarList({ items, maxVal = 100, suffix = '%', barColor = 'bg-electric-500' }) {
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const val = Number(item.value) || 0;
        const width = Math.min(100, Math.max(0, (val / Math.max(1, maxVal)) * 100));
        return (
          <div key={item.label}>
            <div className="mb-1 flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-700 truncate pr-3">{item.label}</span>
              <span className="text-navy-900 shrink-0">
                {val}
                {suffix}
                {item.sub ? <span className="ml-1 font-normal text-slate-400">({item.sub})</span> : null}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${item.color || barColor}`}
                style={{ width: `${width}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function TrendLineChart({ points = [], height = 180 }) {
  if (!points.length) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-200 text-sm text-slate-400">
        Complete more mock tests to visualize score progression.
      </div>
    );
  }

  const width = 520;
  const padX = 36;
  const padY = 24;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const maxY = 150;

  const coords = points.map((p, idx) => {
    const x = points.length === 1 ? padX + plotW / 2 : padX + (idx / (points.length - 1)) * plotW;
    const y = padY + plotH - (Math.min(maxY, p.score) / maxY) * plotH;
    return { x, y, ...p };
  });

  const pathD = coords.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[320px]" role="img" aria-label="Score progression chart">
        {[0, 50, 90, 150].map((tick) => {
          const y = padY + plotH - (tick / maxY) * plotH;
          return (
            <g key={tick}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} stroke={tick === 50 ? '#fca5a5' : '#e2e8f0'} strokeDasharray={tick === 50 ? '4 4' : undefined} />
              <text x={padX - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                {tick}
              </text>
            </g>
          );
        })}
        {coords.length > 1 && <path d={pathD} fill="none" stroke="#0ea5e9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
        {coords.map((pt, idx) => (
          <g key={idx}>
            <circle cx={pt.x} cy={pt.y} r="5.5" fill="#0a192f" stroke="#38bdf8" strokeWidth="2.5" />
            <text x={pt.x} y={pt.y - 10} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0a192f">
              {pt.score}
            </text>
            <text x={pt.x} y={height - 6} textAnchor="middle" fontSize="9" fill="#64748b">
              #{pt.attemptIndex || idx + 1}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export const DonutChart = DonutBreakdown;
export const HorizontalBarChart = HorizontalBarList;
export const ScoreTrendChart = TrendLineChart;
