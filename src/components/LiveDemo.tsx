import { useState } from "react";
import { predictFakeJob, EXAMPLES, type PredictionResult } from "../data/projectData";

const EMPTY = { title: "", companyProfile: "", description: "",
                requirements: "", benefits: "" };

export function LiveDemo() {
  const [form, setForm] = useState(EMPTY);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const handlePredict = () => {
    setError(null);
    const filled = Object.values(form).join("").trim();
    if (filled.length < 20) {
      setError("Please provide at least a job title and a short description (20+ characters total).");
      setResult(null);
      return;
    }
    setLoading(true);
    setTimeout(() => {
      try {
        setResult(predictFakeJob(form));
      } catch (e) {
        setError((e as Error).message);
      }
      setLoading(false);
    }, 450);
  };

  const handleReset = () => {
    setForm(EMPTY);
    setResult(null);
    setError(null);
  };

  const loadExample = (idx: number) => {
    setForm(EXAMPLES[idx].data);
    setResult(null);
    setError(null);
  };

  return (
    <div className="grid lg:grid-cols-5 gap-6">
      {/* ---------- Form ---------- */}
      <div className="lg:col-span-3 bg-slate-900/60 border border-slate-700/60 rounded-2xl p-6 backdrop-blur">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-100">Job Posting Input</h3>
          <div className="flex gap-2">
            {EXAMPLES.map((ex, i) => (
              <button key={i} onClick={() => loadExample(i)}
                      className="text-xs px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700">
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Field label="Job Title">
            <input type="text" value={form.title} onChange={update("title")}
                   placeholder="e.g. Senior Backend Engineer"
                   className="w-full bg-slate-950/60 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500" />
          </Field>

          <Field label="Company Profile">
            <textarea value={form.companyProfile} onChange={update("companyProfile")}
                      rows={2} placeholder="Brief description of the hiring company..."
                      className="w-full bg-slate-950/60 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none" />
          </Field>

          <Field label="Job Description">
            <textarea value={form.description} onChange={update("description")}
                      rows={4} placeholder="Day-to-day responsibilities, role overview..."
                      className="w-full bg-slate-950/60 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none" />
          </Field>

          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Requirements">
              <textarea value={form.requirements} onChange={update("requirements")}
                        rows={3} placeholder="Skills, experience, education..."
                        className="w-full bg-slate-950/60 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none" />
            </Field>
            <Field label="Benefits">
              <textarea value={form.benefits} onChange={update("benefits")}
                        rows={3} placeholder="Compensation, perks, PTO..."
                        className="w-full bg-slate-950/60 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none" />
            </Field>
          </div>

          {error && (
            <div className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
              ⚠️ {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button onClick={handlePredict} disabled={loading}
                    className="flex-1 py-2.5 rounded-lg bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white font-medium hover:shadow-lg hover:shadow-indigo-500/30 transition disabled:opacity-60">
              {loading ? "Analyzing…" : "🔍 Predict"}
            </button>
            <button onClick={handleReset}
                    className="px-5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 transition">
              ♻️ Reset
            </button>
          </div>
        </div>
      </div>

      {/* ---------- Result ---------- */}
      <div className="lg:col-span-2 bg-slate-900/60 border border-slate-700/60 rounded-2xl p-6 backdrop-blur flex flex-col">
        <h3 className="text-lg font-semibold text-slate-100 mb-4">Prediction</h3>

        {!result && !loading && (
          <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-500 py-12">
            <div className="text-5xl mb-3 opacity-60">🤖</div>
            <p className="text-sm max-w-xs">
              Fill in the form (or load an example) and click <strong>Predict</strong> to run the
              TF-IDF + Logistic Regression classifier in your browser.
            </p>
          </div>
        )}

        {loading && (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 py-12">
            <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm">Vectorizing text & running inference…</p>
          </div>
        )}

        {result && !loading && <ResultPanel result={result} />}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wider text-slate-400 mb-1 block">{label}</span>
      {children}
    </label>
  );
}

function ResultPanel({ result }: { result: PredictionResult }) {
  const pct = result.fakeProbability * 100;
  const isFake = result.isFake;
  return (
    <div className="space-y-5 flex-1">
      {/* Verdict */}
      <div className={`rounded-xl p-4 border ${
        isFake ? "bg-rose-500/15 border-rose-500/40" : "bg-emerald-500/15 border-emerald-500/40"
      }`}>
        <div className="flex items-center gap-3">
          <span className="text-3xl">{isFake ? "🚨" : "✅"}</span>
          <div>
            <div className={`text-xl font-bold ${isFake ? "text-rose-300" : "text-emerald-300"}`}>
              {result.label}
            </div>
            <div className="text-xs text-slate-400">
              Confidence: <span className="font-mono">{(result.confidence * 100).toFixed(1)}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Gauge */}
      <div>
        <div className="flex justify-between text-xs text-slate-400 mb-1.5">
          <span>Fraud probability</span>
          <span className="font-mono">{pct.toFixed(1)}%</span>
        </div>
        <div className="h-3 bg-slate-800 rounded-full overflow-hidden relative">
          <div className="absolute inset-y-0 left-0 transition-all duration-700"
               style={{
                 width: `${pct}%`,
                 background: isFake
                   ? "linear-gradient(90deg, #f59e0b, #ef4444)"
                   : "linear-gradient(90deg, #22c55e, #06b6d4)",
               }} />
          <div className="absolute top-0 bottom-0 w-px bg-slate-500"
               style={{ left: "50%" }} title="decision threshold = 0.5" />
        </div>
        <div className="flex justify-between text-[10px] text-slate-500 mt-1">
          <span>0% (Genuine)</span><span>50% threshold</span><span>100% (Fake)</span>
        </div>
      </div>

      {/* Signals */}
      <div className="grid grid-cols-2 gap-3 text-xs">
        <SignalList title="🚩 Fake signals"
                    items={result.triggeredFakeTerms}
                    empty="No suspicious patterns detected"
                    color="rose" />
        <SignalList title="✅ Legitimate signals"
                    items={result.triggeredRealTerms}
                    empty="No professional signals detected"
                    color="emerald" />
      </div>

      <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-800">
        💡 Decision made on a vector of <span className="font-mono text-slate-300">{result.cleanedLength}</span> cleaned characters.
        The deployed model is a tuned <strong className="text-slate-300">Logistic Regression</strong> over 10 000 TF-IDF features.
      </div>
    </div>
  );
}

function SignalList({ title, items, empty, color }: {
  title: string; items: string[]; empty: string;
  color: "rose" | "emerald";
}) {
  const bg = color === "rose" ? "bg-rose-500/10 border-rose-500/30" : "bg-emerald-500/10 border-emerald-500/30";
  const text = color === "rose" ? "text-rose-300" : "text-emerald-300";
  return (
    <div className={`${bg} border rounded-lg p-3`}>
      <div className={`font-medium mb-1.5 ${text}`}>{title}</div>
      {items.length === 0 ? (
        <div className="text-slate-500 italic text-[11px]">{empty}</div>
      ) : (
        <div className="flex flex-wrap gap-1">
          {items.slice(0, 8).map((t) => (
            <span key={t} className="px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-300 text-[10.5px] font-mono">
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
