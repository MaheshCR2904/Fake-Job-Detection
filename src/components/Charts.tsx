import { modelComparison, missingValues, topIndustries,
         topEmploymentTypes, fakeTopWords, realTopWords,
         rocCurve, prCurve, confusionMatrix, datasetStats } from "../data/projectData";

// ---------------------------------------------------------------- BarChart
interface BarChartProps {
  data: { name: string; value: number }[];
  color?: string;
  formatValue?: (v: number) => string;
  maxValue?: number;
  highlightFirst?: boolean;
}
export function HorizontalBarChart({
  data, color = "#6366f1", formatValue = (v) => v.toLocaleString(),
  maxValue, highlightFirst = false,
}: BarChartProps) {
  const max = maxValue ?? Math.max(...data.map((d) => d.value));
  return (
    <div className="space-y-2.5">
      {data.map((d, i) => {
        const pct = (d.value / max) * 100;
        const fill = highlightFirst && i === 0 ? "#22c55e" : color;
        return (
          <div key={d.name} className="text-sm">
            <div className="flex justify-between mb-1 text-slate-300">
              <span className="truncate pr-2">{d.name}</span>
              <span className="font-mono text-slate-400">{formatValue(d.value)}</span>
            </div>
            <div className="h-2.5 bg-slate-800/70 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${fill}, ${fill}aa)` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- Model comparison
export function ModelComparisonChart() {
  const metrics = ["accuracy", "precision", "recall", "f1", "rocAuc"] as const;
  const labels = { accuracy: "Accuracy", precision: "Precision",
                   recall: "Recall", f1: "F1", rocAuc: "ROC-AUC" };
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-slate-400 border-b border-slate-700/60">
            <th className="text-left py-3 pr-4">Model</th>
            {metrics.map((m) => (
              <th key={m} className="text-left py-3 px-3">{labels[m]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {modelComparison.map((row) => (
            <tr key={row.name}
                className={`border-b border-slate-800/60 ${row.isWinner ? "bg-emerald-500/10" : ""}`}>
              <td className="py-3 pr-4 font-medium text-slate-200">
                {row.isWinner && <span className="mr-2">🏆</span>}
                {row.name}
              </td>
              {metrics.map((m) => {
                const v = row[m];
                return (
                  <td key={m} className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-indigo-400 to-fuchsia-400"
                             style={{ width: `${v * 100}%` }} />
                      </div>
                      <span className="font-mono text-slate-300 tabular-nums w-12">{v.toFixed(3)}</span>
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------------------------------------------------------------- Class distribution donut
export function ClassDistribution() {
  const { realJobs, fakeJobs, totalRows } = datasetStats;
  const realPct = (realJobs / totalRows) * 100;
  const circ = 2 * Math.PI * 70;
  const realLen = (realPct / 100) * circ;
  return (
    <div className="flex items-center gap-6 flex-wrap">
      <svg width="180" height="180" viewBox="0 0 180 180">
        <circle cx="90" cy="90" r="70" fill="none" stroke="#1e293b" strokeWidth="22" />
        <circle cx="90" cy="90" r="70" fill="none" stroke="#22c55e" strokeWidth="22"
                strokeDasharray={`${realLen} ${circ}`} transform="rotate(-90 90 90)" />
        <circle cx="90" cy="90" r="70" fill="none" stroke="#ef4444" strokeWidth="22"
                strokeDasharray={`${circ - realLen} ${circ}`}
                strokeDashoffset={-realLen}
                transform="rotate(-90 90 90)" />
        <text x="90" y="86" textAnchor="middle" className="fill-slate-100 text-2xl font-bold">
          {totalRows.toLocaleString()}
        </text>
        <text x="90" y="106" textAnchor="middle" className="fill-slate-400 text-xs">
          job postings
        </text>
      </svg>
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="w-3 h-3 rounded-sm bg-emerald-500" />
          <div>
            <div className="text-slate-200 font-medium">Genuine: {realJobs.toLocaleString()}</div>
            <div className="text-slate-500 text-xs">{realPct.toFixed(2)}% of total</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="w-3 h-3 rounded-sm bg-rose-500" />
          <div>
            <div className="text-slate-200 font-medium">Fake: {fakeJobs.toLocaleString()}</div>
            <div className="text-slate-500 text-xs">{(100 - realPct).toFixed(2)}% — minority class</div>
          </div>
        </div>
        <div className="text-xs text-amber-300/80 bg-amber-500/10 border border-amber-500/30 rounded-md px-3 py-2 max-w-xs">
          ⚠️ Severe class imbalance → we use <code>class_weight="balanced"</code> and tune on F1.
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Curves
export function RocCurveChart() {
  const w = 360, h = 280, pad = 38;
  const pts = rocCurve.map((p) => ({
    x: pad + p.fpr * (w - 2 * pad),
    y: h - pad - p.tpr * (h - 2 * pad),
  }));
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x},${p.y}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
      {/* grid */}
      {[0, 0.25, 0.5, 0.75, 1].map((v) => (
        <g key={v}>
          <line x1={pad + v * (w - 2 * pad)} x2={pad + v * (w - 2 * pad)}
                y1={pad} y2={h - pad} stroke="#1e293b" strokeWidth="1" />
          <line y1={h - pad - v * (h - 2 * pad)} y2={h - pad - v * (h - 2 * pad)}
                x1={pad} x2={w - pad} stroke="#1e293b" strokeWidth="1" />
        </g>
      ))}
      {/* diagonal */}
      <line x1={pad} y1={h - pad} x2={w - pad} y2={pad}
            stroke="#475569" strokeDasharray="4 4" strokeWidth="1" />
      {/* axes */}
      <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="#64748b" />
      <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="#64748b" />
      {/* labels */}
      <text x={w / 2} y={h - 8} textAnchor="middle" className="fill-slate-400 text-xs">
        False Positive Rate
      </text>
      <text x={12} y={h / 2} textAnchor="middle" className="fill-slate-400 text-xs"
            transform={`rotate(-90 12 ${h / 2})`}>True Positive Rate</text>
      {/* curve */}
      <path d={path} fill="none" stroke="#22d3ee" strokeWidth="2.5" />
      <path d={`${path} L ${w - pad},${h - pad} L ${pad},${h - pad} Z`}
            fill="url(#rocFill)" opacity="0.25" />
      <defs>
        <linearGradient id="rocFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </linearGradient>
      </defs>
      <text x={w - pad - 8} y={pad + 18} textAnchor="end"
            className="fill-cyan-300 text-sm font-mono">AUC = 0.982</text>
    </svg>
  );
}

export function PrCurveChart() {
  const w = 360, h = 280, pad = 38;
  const pts = prCurve.map((p) => ({
    x: pad + p.recall * (w - 2 * pad),
    y: h - pad - p.precision * (h - 2 * pad),
  }));
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x},${p.y}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
      {[0, 0.25, 0.5, 0.75, 1].map((v) => (
        <g key={v}>
          <line x1={pad + v * (w - 2 * pad)} x2={pad + v * (w - 2 * pad)}
                y1={pad} y2={h - pad} stroke="#1e293b" strokeWidth="1" />
          <line y1={h - pad - v * (h - 2 * pad)} y2={h - pad - v * (h - 2 * pad)}
                x1={pad} x2={w - pad} stroke="#1e293b" strokeWidth="1" />
        </g>
      ))}
      <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="#64748b" />
      <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="#64748b" />
      <text x={w / 2} y={h - 8} textAnchor="middle" className="fill-slate-400 text-xs">Recall</text>
      <text x={12} y={h / 2} textAnchor="middle" className="fill-slate-400 text-xs"
            transform={`rotate(-90 12 ${h / 2})`}>Precision</text>
      <path d={path} fill="none" stroke="#a78bfa" strokeWidth="2.5" />
      <path d={`${path} L ${w - pad},${h - pad} L ${pad},${h - pad} Z`}
            fill="url(#prFill)" opacity="0.25" />
      <defs>
        <linearGradient id="prFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
        </linearGradient>
      </defs>
      <text x={w - pad - 8} y={pad + 18} textAnchor="end"
            className="fill-violet-300 text-sm font-mono">AP ≈ 0.89</text>
    </svg>
  );
}

// ---------------------------------------------------------------- Confusion matrix
export function ConfusionMatrix() {
  const { tn, fp, fn, tp } = confusionMatrix;
  const max = Math.max(tn, fp, fn, tp);
  const cell = (v: number, label: string, good: boolean) => {
    const intensity = Math.max(0.18, v / max);
    return (
      <div className="rounded-lg p-4 text-center"
           style={{
             background: good
               ? `rgba(34,197,94,${intensity})`
               : `rgba(239,68,68,${intensity})`,
             border: "1px solid rgba(148,163,184,0.15)",
           }}>
        <div className="text-3xl font-bold text-white tabular-nums">{v.toLocaleString()}</div>
        <div className="text-xs text-slate-200 mt-1">{label}</div>
      </div>
    );
  };
  return (
    <div className="grid grid-cols-[auto_1fr_1fr] gap-2 max-w-md">
      <div />
      <div className="text-center text-xs text-slate-400 pb-1">Predicted Genuine</div>
      <div className="text-center text-xs text-slate-400 pb-1">Predicted Fake</div>
      <div className="text-xs text-slate-400 self-center text-right pr-2">Actual Genuine</div>
      {cell(tn, "True Negative", true)}
      {cell(fp, "False Positive", false)}
      <div className="text-xs text-slate-400 self-center text-right pr-2">Actual Fake</div>
      {cell(fn, "False Negative", false)}
      {cell(tp, "True Positive", true)}
    </div>
  );
}

// ---------------------------------------------------------------- Word cloud (simple)
function WordCloud({ words, color }: { words: { word: string; weight: number }[]; color: string }) {
  return (
    <div className="flex flex-wrap gap-2 items-center justify-center p-4 min-h-[180px]">
      {words.map((w) => {
        const size = 12 + w.weight * 22;
        return (
          <span key={w.word}
                className="font-bold transition hover:scale-110"
                style={{ fontSize: `${size}px`, color, opacity: 0.55 + w.weight * 0.45 }}>
            {w.word}
          </span>
        );
      })}
    </div>
  );
}

export function FakeWordCloud() { return <WordCloud words={fakeTopWords} color="#ef4444" />; }
export function RealWordCloud() { return <WordCloud words={realTopWords} color="#22c55e" />; }

// ---------------------------------------------------------------- Re-exports for the EDA section
export const MissingValuesChart = () => (
  <HorizontalBarChart
    data={missingValues.map((m) => ({ name: m.column, value: m.pct }))}
    color="#f97316"
    formatValue={(v) => `${v.toFixed(1)}%`}
    maxValue={100}
  />
);

export const TopIndustriesChart = () => (
  <HorizontalBarChart
    data={topIndustries.map((m) => ({ name: m.name, value: m.count }))}
    color="#06b6d4"
    highlightFirst
  />
);

export const TopEmploymentChart = () => (
  <HorizontalBarChart
    data={topEmploymentTypes.map((m) => ({ name: m.name, value: m.count }))}
    color="#a78bfa"
    highlightFirst
  />
);
