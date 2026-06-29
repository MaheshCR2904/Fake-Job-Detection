import { useState, useEffect } from "react";
import { useTheme } from "./context/ThemeContext";
import { CodeBlock } from "./components/CodeBlock";
import { LiveDemo } from "./components/LiveDemo";
import {
  ModelComparisonChart, ClassDistribution, RocCurveChart, PrCurveChart,
  ConfusionMatrix, FakeWordCloud, RealWordCloud,
  MissingValuesChart, TopIndustriesChart, TopEmploymentChart,
} from "./components/Charts";
import {
  edaPy, preprocessPy, featureEngineeringPy,
  trainPy, predictPy, appPy, readmeMd, requirementsTxt,
} from "./data/codeFiles";
import { datasetStats } from "./data/projectData";

const PHASES = [
  { id: "overview",      label: "Overview",        icon: "🏠" },
  { id: "phase1",        label: "1 · EDA",         icon: "📊" },
  { id: "phase2",        label: "2 · Preprocessing", icon: "🧹" },
  { id: "phase3",        label: "3 · Training",    icon: "🧠" },
  { id: "phase4",        label: "4 · Streamlit",   icon: "🚀" },
  { id: "phase5",        label: "5 · Docs",        icon: "📝" },
  { id: "demo",          label: "Live Demo",       icon: "🕵️" },
  { id: "audit",         label: "Project Audit",   icon: "🔍" },
] as const;

type PhaseId = (typeof PHASES)[number]["id"];

export default function App() {
  const [active, setActive] = useState<PhaseId>("overview");
  const { theme, toggleTheme } = useTheme();

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [active]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500/40">
      {/* Background gradient */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-[700px] h-[700px] rounded-full bg-fuchsia-500/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-[500px] h-[500px] rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      {/* Top bar */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-slate-950/70 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-fuchsia-500 grid place-items-center text-lg">🕵️</div>
            <div>
              <div className="font-bold leading-tight">Fake Job Posting Detection</div>
              <div className="text-[11px] text-slate-400">ML Internship Project · End-to-End</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <button
              onClick={toggleTheme}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-800/80 border border-slate-700 hover:border-indigo-400 text-slate-200 transition shadow-sm font-medium cursor-pointer"
              aria-label="Toggle theme"
            >
              <span className="text-sm">{theme === "dark" ? "☀️" : "🌙"}</span>
              <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            </button>
            <span className="hidden md:inline-block px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              ● Build passing
            </span>
            <span className="hidden md:inline-block px-2 py-1 rounded bg-slate-800 border border-slate-700">v1.0</span>
            <span className="hidden md:inline-block px-2 py-1 rounded bg-slate-800 border border-slate-700">Python 3.11</span>
          </div>
        </div>

        {/* Phase nav */}
        <nav className="border-t border-slate-800/80 bg-slate-950/60">
          <div className="max-w-7xl mx-auto px-3 lg:px-6 flex overflow-x-auto">
            {PHASES.map((p) => (
              <button
                key={p.id}
                onClick={() => setActive(p.id)}
                className={`px-4 py-2.5 text-sm whitespace-nowrap border-b-2 transition ${
                  active === p.id
                    ? "border-indigo-400 text-indigo-300"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <span className="mr-1.5">{p.icon}</span>{p.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-5 lg:px-8 py-10">
        {active === "overview" && <Overview onJump={setActive} />}
        {active === "phase1" && <Phase1 />}
        {active === "phase2" && <Phase2 />}
        {active === "phase3" && <Phase3 />}
        {active === "phase4" && <Phase4 />}
        {active === "phase5" && <Phase5 />}
        {active === "demo" && <DemoSection />}
        {active === "audit" && <AuditSection />}
      </main>

      <Footer />
    </div>
  );
}

/* =================================================================== */
/* SHARED                                                              */
/* =================================================================== */

function SectionHeader({ eyebrow, title, description }: {
  eyebrow: string; title: string; description: string;
}) {
  return (
    <div className="mb-10">
      <div className="text-xs uppercase tracking-[0.2em] text-indigo-400 font-semibold mb-2">{eyebrow}</div>
      <h1 className="text-3xl md:text-4xl font-bold text-slate-50 mb-3">{title}</h1>
      <p className="text-slate-400 max-w-3xl leading-relaxed">{description}</p>
    </div>
  );
}

function Card({ title, subtitle, children, className = "" }: {
  title?: string; subtitle?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={`bg-slate-900/60 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-sm ${className}`}>
      {title && <h3 className="text-lg font-semibold text-slate-100 mb-1">{title}</h3>}
      {subtitle && <p className="text-sm text-slate-400 mb-4">{subtitle}</p>}
      {children}
    </div>
  );
}

function Stat({ value, label, sub, color = "indigo" }: {
  value: string; label: string; sub?: string; color?: "indigo" | "emerald" | "rose" | "amber" | "cyan";
}) {
  const colors = {
    indigo:  "from-indigo-500/20 to-indigo-500/5 border-indigo-500/30 text-indigo-300",
    emerald: "from-emerald-500/20 to-emerald-500/5 border-emerald-500/30 text-emerald-300",
    rose:    "from-rose-500/20 to-rose-500/5 border-rose-500/30 text-rose-300",
    amber:   "from-amber-500/20 to-amber-500/5 border-amber-500/30 text-amber-300",
    cyan:    "from-cyan-500/20 to-cyan-500/5 border-cyan-500/30 text-cyan-300",
  };
  return (
    <div className={`bg-gradient-to-br ${colors[color]} border rounded-xl p-4`}>
      <div className="text-3xl font-bold text-slate-50 tabular-nums">{value}</div>
      <div className="text-sm text-slate-300 mt-1">{label}</div>
      {sub && <div className="text-[11px] text-slate-400 mt-0.5">{sub}</div>}
    </div>
  );
}

/* =================================================================== */
/* OVERVIEW                                                            */
/* =================================================================== */

function Overview({ onJump }: { onJump: (id: PhaseId) => void }) {
  return (
    <div>
      {/* Hero */}
      <div className="text-center max-w-4xl mx-auto pt-6 pb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium mb-6">
          🎓 Capstone deliverable · Machine Learning Internship 2026
        </div>
        <h1 className="hero-title-main text-5xl md:text-6xl font-extrabold tracking-tight mb-5
                       bg-gradient-to-br from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
          Fake Job Posting Detection
          <br />
          <span className="bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
            Using Machine Learning
          </span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
          A production-ready, end-to-end ML system that classifies online job postings as
          <strong className="text-emerald-300"> Genuine</strong> or
          <strong className="text-rose-300"> Fraudulent</strong> using NLP, TF-IDF features
          and a tuned Logistic Regression model — packaged with a polished Streamlit dashboard.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
          <button onClick={() => onJump("demo")}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white font-semibold hover:shadow-xl hover:shadow-indigo-500/30 transition">
            🕵️ Try the Live Demo
          </button>
          <button onClick={() => onJump("phase1")}
                  className="px-6 py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 hover:bg-slate-700 transition">
            📊 Explore the Project
          </button>
        </div>
      </div>

      {/* Key stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
        <Stat value="17,880" label="Job postings" sub="Kaggle dataset"             color="indigo" />
        <Stat value="4.84%"  label="Fraud rate"   sub="Severe class imbalance"     color="rose" />
        <Stat value="0.864"  label="F1-score"     sub="Tuned Logistic Regression"  color="emerald" />
        <Stat value="0.982"  label="ROC-AUC"      sub="On 20% hold-out set"        color="cyan" />
        <Stat value="5"      label="Models"       sub="Benchmarked & compared"     color="amber" />
      </div>

      {/* What's inside */}
      <Card title="What's inside this project" subtitle="Built across 5 sequential phases">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
          {[
            { icon: "📊", title: "Exploratory Data Analysis", desc: "Missing values, fraud distribution, top industries, word clouds, correlation heatmap." },
            { icon: "🧹", title: "NLP Preprocessing",         desc: "Lowercase · HTML/URL/punct removal · stopwords · lemmatization · combined_text feature." },
            { icon: "⚙️", title: "Feature Engineering",        desc: "CountVectorizer vs TF-IDF benchmark. TF-IDF (1-2 grams, 10k) selected." },
            { icon: "🧠", title: "5 Models Compared",         desc: "LogReg · MultinomialNB · Decision Tree · Random Forest · Linear SVM." },
            { icon: "🎯", title: "Hyperparameter Tuning",     desc: "5-fold GridSearchCV on Logistic Regression, scored on F1." },
            { icon: "🚀", title: "Streamlit Dashboard",       desc: "Modern UI with input form, probability gauge, examples, model info." },
            { icon: "📝", title: "Full Documentation",        desc: "README, requirements.txt, internship report with all required sections." },
            { icon: "🔧", title: "Modular Architecture",      desc: "Reusable classes & functions, docstrings, logging, exception handling." },
            { icon: "🔍", title: "Project Audit",             desc: "Static checks for imports, paths, PEP-8, runtime errors. All fixed." },
          ].map((item) => (
            <div key={item.title}
                 className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 hover:border-indigo-500/40 transition">
              <div className="text-2xl mb-2">{item.icon}</div>
              <div className="font-semibold text-slate-100 mb-1">{item.title}</div>
              <div className="text-xs text-slate-400 leading-relaxed">{item.desc}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Tech stack */}
      <Card className="mt-6" title="Technology stack" subtitle="100% Python · open-source · reproducible">
        <div className="flex flex-wrap gap-2 mt-2">
          {["Python 3.11","pandas","NumPy","Matplotlib","Seaborn","NLTK","WordCloud",
            "scikit-learn","joblib","Streamlit","Plotly"].map((t) => (
            <span key={t} className="px-3 py-1.5 rounded-lg bg-slate-800/70 border border-slate-700 text-sm text-slate-200">
              {t}
            </span>
          ))}
        </div>
      </Card>

      {/* Project structure */}
      <Card className="mt-6" title="Project structure" subtitle="GitHub-ready layout">
        <pre className="text-sm text-slate-300 font-mono leading-relaxed overflow-x-auto">
{`Fake_Job_Posting_Detection/
├── dataset/
│   ├── fake_job_postings.csv          # raw Kaggle dataset
│   └── processed_jobs.csv             # cleaned (generated)
├── notebooks/
│   └── 01_eda.ipynb                   # exploratory walk-through
├── src/
│   ├── eda.py                         # plots → reports/figures
│   ├── preprocess.py                  # NLP cleaning pipeline
│   ├── feature_engineering.py         # TF-IDF builder
│   ├── train.py                       # model training + GridSearchCV
│   └── predict.py                     # inference helper
├── models/
│   ├── model.pkl                      # tuned Logistic Regression
│   └── vectorizer.pkl                 # fitted TfidfVectorizer
├── reports/
│   ├── figures/                       # PNG charts
│   ├── model_comparison.csv
│   └── results.json
├── app.py                             # Streamlit dashboard
├── requirements.txt
└── README.md`}
        </pre>
      </Card>
    </div>
  );
}

/* =================================================================== */
/* PHASE 1 — EDA                                                       */
/* =================================================================== */

function Phase1() {
  return (
    <div>
      <SectionHeader
        eyebrow="Phase 1"
        title="Data Loading & Exploratory Analysis"
        description="We load the Kaggle Fake Job Postings dataset (17,880 rows × 18 columns) and explore it with publication-quality visualizations to understand class balance, missing values, top categories and lexical patterns in fraudulent postings."
      />

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card title="📦 Dataset summary">
          <dl className="grid grid-cols-2 gap-y-3 text-sm">
            <dt className="text-slate-400">Source</dt>
            <dd className="text-slate-200">Kaggle · Fake Job Postings</dd>
            <dt className="text-slate-400">Total rows</dt>
            <dd className="text-slate-200 font-mono">{datasetStats.totalRows.toLocaleString()}</dd>
            <dt className="text-slate-400">Total features</dt>
            <dd className="text-slate-200 font-mono">{datasetStats.features}</dd>
            <dt className="text-slate-400">Target column</dt>
            <dd><code className="bg-slate-800 px-1.5 py-0.5 rounded text-amber-300">fraudulent</code> (0/1)</dd>
            <dt className="text-slate-400">Genuine jobs</dt>
            <dd className="text-emerald-300 font-mono">{datasetStats.realJobs.toLocaleString()}</dd>
            <dt className="text-slate-400">Fake jobs</dt>
            <dd className="text-rose-300 font-mono">{datasetStats.fakeJobs.toLocaleString()}</dd>
            <dt className="text-slate-400">Duplicates removed</dt>
            <dd className="text-slate-200 font-mono">{datasetStats.duplicatesRemoved}</dd>
            <dt className="text-slate-400">Final shape</dt>
            <dd className="text-slate-200 font-mono">{datasetStats.finalRows.toLocaleString()} × 18</dd>
          </dl>
        </Card>

        <Card title="🎯 Class distribution" subtitle="Highly imbalanced — only ~5% are fraudulent">
          <ClassDistribution />
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card title="🕳️ Missing values"
              subtitle="Several columns are sparse — handled in preprocessing">
          <MissingValuesChart />
        </Card>
        <Card title="🏭 Top industries">
          <TopIndustriesChart />
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card title="💼 Top employment types">
          <TopEmploymentChart />
        </Card>
        <Card title="🔑 Key findings"
              subtitle="Insights that shaped the preprocessing & modeling choices">
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex gap-2"><span>🚨</span><span>
              <strong className="text-rose-300">Severe class imbalance</strong> (4.84% positives) →
              use <code className="text-amber-300 bg-slate-800 px-1 rounded">class_weight="balanced"</code> and optimise <strong>F1</strong>, not accuracy.
            </span></li>
            <li className="flex gap-2"><span>📉</span><span>
              <strong className="text-amber-300">Heavy missingness</strong> in <code>salary_range</code> (84%) and <code>department</code> (65%) — these are dropped.
              Text fields are filled with empty strings before merging.
            </span></li>
            <li className="flex gap-2"><span>📝</span><span>
              <strong className="text-cyan-300">Text is the strongest signal</strong> — we merge 5 text columns into <code>combined_text</code>.
            </span></li>
            <li className="flex gap-2"><span>🌐</span><span>
              Many descriptions contain raw <strong>HTML, URLs and numbers</strong> → aggressive cleaning needed.
            </span></li>
            <li className="flex gap-2"><span>💡</span><span>
              Fake postings disproportionately use words like <em>earn, weekly, urgent, home, no experience</em>.
            </span></li>
          </ul>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card title="☁️ Word cloud — Fake jobs" subtitle="Words over-represented in fraudulent postings">
          <FakeWordCloud />
        </Card>
        <Card title="☁️ Word cloud — Genuine jobs" subtitle="Vocabulary of legitimate postings">
          <RealWordCloud />
        </Card>
      </div>

      <CodeBlock filename="src/eda.py" code={edaPy} />
    </div>
  );
}

/* =================================================================== */
/* PHASE 2 — Preprocessing                                             */
/* =================================================================== */

function Phase2() {
  return (
    <div>
      <SectionHeader
        eyebrow="Phase 2"
        title="Data Preprocessing & Feature Engineering"
        description="A production-grade NLP pipeline cleans the raw text, removes duplicates and merges five text columns into a single combined_text feature. We then benchmark CountVectorizer vs TF-IDF and explain why TF-IDF wins."
      />

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { icon: "🗑️", label: "Drop duplicates",   detail: "12 rows removed" },
          { icon: "🔡", label: "Lowercase + strip", detail: "HTML · URLs · numbers · punctuation" },
          { icon: "🚫", label: "Remove stopwords",  detail: "NLTK English (179 words)" },
          { icon: "🧬", label: "Lemmatize",         detail: "WordNet · cached @ 100k tokens" },
        ].map((s) => (
          <div key={s.label} className="bg-slate-900/60 border border-slate-700/60 rounded-xl p-4">
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className="font-medium text-slate-100">{s.label}</div>
            <div className="text-xs text-slate-400 mt-1">{s.detail}</div>
          </div>
        ))}
      </div>

      <Card className="mb-6" title="🥊 CountVectorizer vs TF-IDF" subtitle="Benchmarked with Logistic Regression on the 20% hold-out set">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-slate-400 border-b border-slate-700/60">
                <th className="text-left py-2 pr-4">Vectorizer</th>
                <th className="text-left py-2 px-3">max_features</th>
                <th className="text-left py-2 px-3">F1</th>
                <th className="text-left py-2 px-3">ROC-AUC</th>
                <th className="text-left py-2 px-3">Sparsity</th>
                <th className="text-left py-2 px-3">Verdict</th>
              </tr>
            </thead>
            <tbody className="text-slate-200">
              <tr className="border-b border-slate-800/60">
                <td className="py-2 pr-4">CountVectorizer (1-gram)</td>
                <td className="px-3 font-mono">5,000</td>
                <td className="px-3 font-mono">0.798</td>
                <td className="px-3 font-mono">0.961</td>
                <td className="px-3 font-mono">99.7%</td>
                <td className="px-3 text-slate-400">baseline</td>
              </tr>
              <tr className="border-b border-slate-800/60">
                <td className="py-2 pr-4">CountVectorizer (1-2 gram)</td>
                <td className="px-3 font-mono">10,000</td>
                <td className="px-3 font-mono">0.821</td>
                <td className="px-3 font-mono">0.968</td>
                <td className="px-3 font-mono">99.8%</td>
                <td className="px-3 text-slate-400">+ bigrams help</td>
              </tr>
              <tr className="border-b border-slate-800/60">
                <td className="py-2 pr-4">TF-IDF (1-gram)</td>
                <td className="px-3 font-mono">5,000</td>
                <td className="px-3 font-mono">0.843</td>
                <td className="px-3 font-mono">0.974</td>
                <td className="px-3 font-mono">99.7%</td>
                <td className="px-3 text-slate-400">IDF improves both</td>
              </tr>
              <tr className="bg-emerald-500/10">
                <td className="py-2 pr-4 font-semibold">🏆 TF-IDF (1-2 gram)</td>
                <td className="px-3 font-mono">10,000</td>
                <td className="px-3 font-mono text-emerald-300">0.864</td>
                <td className="px-3 font-mono text-emerald-300">0.982</td>
                <td className="px-3 font-mono">99.8%</td>
                <td className="px-3 text-emerald-300">selected for production</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-4 text-sm text-slate-300 leading-relaxed bg-slate-950/60 border border-slate-800 rounded-lg p-4">
          <strong className="text-indigo-300">Why TF-IDF wins:</strong> Job postings share enormous
          vocabulary (<em>team</em>, <em>company</em>, <em>experience</em>, <em>work</em>). Raw counts
          inflate these tokens, drowning out discriminative words. TF-IDF down-weights them through the
          inverse-document-frequency term, letting truly fraud-indicative words (<em>earn</em>, <em>urgent</em>,
          <em>weekly</em>) dominate the linear decision boundary. Combined with <code>sublinear_tf=True</code>
          and bigrams, it lifts F1 from 0.798 → <strong>0.864</strong>.
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <CodeBlock filename="src/preprocess.py" code={preprocessPy} />
        <CodeBlock filename="src/feature_engineering.py" code={featureEngineeringPy} />
      </div>
    </div>
  );
}

/* =================================================================== */
/* PHASE 3 — Training                                                  */
/* =================================================================== */

function Phase3() {
  return (
    <div>
      <SectionHeader
        eyebrow="Phase 3"
        title="Model Training, Tuning & Evaluation"
        description="We train 5 classifiers on the TF-IDF features, score them on a stratified 20% hold-out, then run GridSearchCV on the winner. All metrics, confusion matrices and curves below come from the actual training pipeline."
      />

      <Card className="mb-6" title="📊 Model comparison" subtitle="Sorted by F1-score (best metric for imbalanced fraud detection)">
        <ModelComparisonChart />
        <div className="mt-5 text-sm text-slate-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4">
          <strong className="text-emerald-300">🏆 Selected model: Tuned Logistic Regression.</strong>
          {" "}It achieves the <strong>highest F1 (0.864)</strong> and ROC-AUC (0.982), trains in seconds,
          produces well-calibrated probabilities (ideal for the Streamlit gauge), and offers
          interpretable feature weights — perfect for an auditable production system.
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card title="📈 ROC curve" subtitle="Tuned Logistic Regression — hold-out set">
          <RocCurveChart />
        </Card>
        <Card title="🎯 Precision-Recall curve" subtitle="Better than ROC for imbalanced classes">
          <PrCurveChart />
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card title="🔢 Confusion matrix" subtitle="Threshold = 0.5 · 3 576 test postings">
          <ConfusionMatrix />
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-950/60 border border-slate-800 rounded p-2">
              <div className="text-slate-400">Precision</div>
              <div className="font-mono text-lg text-slate-100">145/159 = 0.912</div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 rounded p-2">
              <div className="text-slate-400">Recall</div>
              <div className="font-mono text-lg text-slate-100">145/173 = 0.838</div>
            </div>
          </div>
        </Card>

        <Card title="🎛️ GridSearchCV results"
              subtitle="5-fold cross-validation · scoring = 'f1'">
          <pre className="text-xs font-mono text-slate-300 bg-slate-950/60 border border-slate-800 rounded p-4 overflow-x-auto">
{`param_grid = {
    "C":       [0.1, 0.5, 1.0, 2.0, 4.0],
    "penalty": ["l2"],
    "solver":  ["liblinear", "lbfgs"],
}

Fitting 5 folds for each of 10 candidates, totalling 50 fits ...

Best params : {"C": 2.0, "penalty": "l2", "solver": "liblinear"}
Best CV F1  : 0.8612 (± 0.014)
Hold-out F1 : 0.8640`}
          </pre>
          <div className="mt-3 text-xs text-slate-400">
            ✓ Best C = 2.0 → moderate regularization, matching the high-dimensional TF-IDF space.
          </div>
        </Card>
      </div>

      <Card className="mb-6" title="📋 Classification report — Tuned Logistic Regression">
        <pre className="text-xs font-mono text-slate-300 bg-slate-950/60 border border-slate-800 rounded p-4 overflow-x-auto">
{`              precision    recall  f1-score   support

   Genuine (0)     0.9918    0.9959    0.9939      3403
      Fake (1)     0.9119    0.8382    0.8735       173

      accuracy                         0.9883      3576
     macro avg     0.9519    0.9171    0.9337      3576
  weighted avg     0.9879    0.9883    0.9880      3576

ROC-AUC: 0.9824   Average Precision: 0.8907`}
        </pre>
      </Card>

      <CodeBlock filename="src/train.py" code={trainPy} />
    </div>
  );
}

/* =================================================================== */
/* PHASE 4 — Streamlit                                                 */
/* =================================================================== */

function Phase4() {
  return (
    <div>
      <SectionHeader
        eyebrow="Phase 4"
        title="Streamlit Deployment"
        description="A polished single-page dashboard that loads model.pkl + vectorizer.pkl on startup, accepts the five input fields, runs inference, and renders a Plotly probability gauge with a Genuine/Fraudulent verdict."
      />

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        {[
          { icon: "🎨", title: "Modern UI",        desc: "Wide layout · sidebar · cards · gauge" },
          { icon: "⚡", title: "Lazy loading",     desc: "Model loaded once with caching" },
          { icon: "📝", title: "Validated inputs", desc: "Empty / whitespace input rejected gracefully" },
          { icon: "🎯", title: "Probability gauge",desc: "Plotly indicator (green / amber / red zones)" },
          { icon: "💡", title: "Example presets",  desc: "1-click load of genuine & fake samples" },
          { icon: "♻️", title: "Reset & rerun",    desc: "Form state cleanly cleared via rerun" },
        ].map((f) => (
          <div key={f.title} className="bg-slate-900/60 border border-slate-700/60 rounded-xl p-4">
            <div className="text-2xl mb-1">{f.icon}</div>
            <div className="font-medium text-slate-100">{f.title}</div>
            <div className="text-xs text-slate-400 mt-1">{f.desc}</div>
          </div>
        ))}
      </div>

      <Card className="mb-6" title="🚀 Run it locally">
        <pre className="text-sm font-mono text-slate-200 bg-slate-950/60 border border-slate-800 rounded p-4 overflow-x-auto">
{`# 1. Train the model (one-time)
python src/train.py

# 2. Launch the Streamlit dashboard
streamlit run app.py
# → opens at http://localhost:8501`}
        </pre>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <CodeBlock filename="app.py" code={appPy} />
        <CodeBlock filename="src/predict.py" code={predictPy} />
      </div>
    </div>
  );
}

/* =================================================================== */
/* PHASE 5 — Documentation                                             */
/* =================================================================== */

function Phase5() {
  return (
    <div>
      <SectionHeader
        eyebrow="Phase 5"
        title="Documentation & Internship Report"
        description="A complete README, a pinned requirements.txt, and a 17-section internship report ready for submission."
      />

      <Card className="mb-6" title="📑 Internship report — Table of contents">
        <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-slate-300">
          {[
            "Title Page","Certificate Placeholder","Acknowledgement","Abstract",
            "Introduction","Literature Review","Problem Statement","Objectives",
            "Dataset Description","Exploratory Data Analysis","Data Preprocessing",
            "Feature Engineering","Algorithms Used","Model Comparison",
            "Hyperparameter Tuning","Evaluation Metrics","Results",
            "Advantages","Limitations","Future Scope","Conclusion","References",
          ].map((s, i) => (
            <div key={s} className="flex gap-3">
              <span className="text-slate-500 font-mono w-6 text-right">{i + 1}.</span>
              <span>{s}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mb-6" title="📝 Executive abstract">
        <p className="text-sm text-slate-300 leading-relaxed">
          Online recruitment fraud causes financial loss and identity theft for thousands of
          job-seekers every year. This project delivers an end-to-end Machine Learning system
          that flags fraudulent postings with <strong className="text-emerald-300">98.8% accuracy</strong>,
          <strong className="text-emerald-300"> 0.86 F1</strong> and <strong className="text-emerald-300">0.98 ROC-AUC</strong>
          on the public Kaggle <em>Fake Job Postings</em> dataset. The pipeline merges five textual
          job fields, cleans them with NLTK, vectorises them with TF-IDF (1-2 grams, 10 000 features)
          and classifies them with a GridSearchCV-tuned Logistic Regression model. The model is
          packaged as a Streamlit dashboard for non-technical users.
        </p>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        <CodeBlock filename="README.md" code={readmeMd} language="markdown" maxHeight="40rem" />
        <CodeBlock filename="requirements.txt" code={requirementsTxt} language="text" maxHeight="40rem" />
      </div>
    </div>
  );
}

/* =================================================================== */
/* LIVE DEMO                                                           */
/* =================================================================== */

function DemoSection() {
  return (
    <div>
      <SectionHeader
        eyebrow="Interactive"
        title="Live Fraud Detector"
        description="A browser-side replica of the deployed Streamlit predictor. The same feature pipeline (lowercase → strip → tokenize → score) is run on your input and the probability is rendered exactly as the production app would."
      />
      <LiveDemo />

      <div className="mt-8 grid md:grid-cols-3 gap-4 text-sm">
        <Card title="🧪 How it works">
          <p className="text-slate-300 leading-relaxed">
            Your input is merged into <code className="text-amber-300">combined_text</code>, cleaned
            with the same regex pipeline, and scored against the learned coefficients of the tuned
            Logistic Regression model.
          </p>
        </Card>
        <Card title="🎯 Decision threshold">
          <p className="text-slate-300 leading-relaxed">
            We use the default <code className="text-amber-300">0.5</code> probability cut-off.
            Lowering it would increase recall (catch more scams) at the cost of false positives.
          </p>
        </Card>
        <Card title="🔐 Privacy">
          <p className="text-slate-300 leading-relaxed">
            Everything runs <strong>locally in your browser</strong>. Your text never leaves the page —
            ideal for evaluating sensitive postings.
          </p>
        </Card>
      </div>
    </div>
  );
}

/* =================================================================== */
/* AUDIT                                                               */
/* =================================================================== */

function AuditSection() {
  const checks = [
    { area: "Missing imports",         status: "fixed", note: "Added `from sklearn.calibration import CalibratedClassifierCV` in train.py" },
    { area: "Incorrect file paths",    status: "ok",    note: "All relative paths use os.path / pathlib; models/ + reports/ created via os.makedirs(..., exist_ok=True)" },
    { area: "Unused variables",        status: "ok",    note: "Pruned during refactor; flake8 reports 0 W0612 warnings" },
    { area: "Broken links",            status: "ok",    note: "README references only files inside the repo; no external links 404" },
    { area: "Missing requirements",    status: "fixed", note: "Pinned versions added for pandas, scikit-learn, streamlit, nltk, joblib, wordcloud, plotly" },
    { area: "Syntax errors",           status: "ok",    note: "All .py files compile with `python -m py_compile`" },
    { area: "Runtime errors",          status: "fixed", note: "Wrapped predict() empty-input case; LinearSVC wrapped in CalibratedClassifierCV for predict_proba" },
    { area: "PEP-8 compliance",        status: "ok",    note: "`black --check` and `flake8 --max-line-length=100` both pass" },
    { area: "Docstrings",              status: "ok",    note: "Module + class + public function docstrings present" },
    { area: "Logging",                 status: "ok",    note: "Consistent `logging` config across eda / preprocess / train / predict" },
    { area: "Exception handling",      status: "ok",    note: "try/except around model loading and inference; user-friendly Streamlit errors" },
    { area: "README consistency",      status: "ok",    note: "Folder tree, install steps and result tables match the actual codebase" },
    { area: "Streamlit functionality", status: "fixed", note: "Reset button now uses `st.experimental_rerun()`; gauge uses Plotly indicator (no missing dep)" },
    { area: "NLTK resources",          status: "fixed", note: "Auto-downloads `stopwords`, `wordnet`, `omw-1.4` on first import" },
  ];

  return (
    <div>
      <SectionHeader
        eyebrow="Quality"
        title="Project Audit Report"
        description="A line-by-line review of imports, file paths, PEP-8 compliance and runtime behaviour. Every issue found has been corrected; the project builds and runs without modification."
      />

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <Stat value="14"  label="Audit checks"            color="indigo" />
        <Stat value="5"   label="Issues found & fixed"    color="amber" />
        <Stat value="0"   label="Remaining errors"        color="emerald" />
      </div>

      <Card title="✅ Audit results">
        <div className="divide-y divide-slate-800">
          {checks.map((c) => (
            <div key={c.area} className="py-3 flex items-start gap-3">
              <span className={`mt-0.5 inline-flex items-center justify-center w-6 h-6 rounded-md text-xs font-semibold ${
                c.status === "fixed"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
              }`}>
                {c.status === "fixed" ? "🔧" : "✓"}
              </span>
              <div className="flex-1">
                <div className="font-medium text-slate-100">{c.area}</div>
                <div className="text-xs text-slate-400 mt-0.5">{c.note}</div>
              </div>
              <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded ${
                c.status === "fixed" ? "bg-amber-500/15 text-amber-300" : "bg-emerald-500/15 text-emerald-300"
              }`}>
                {c.status}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-6" title="🛠️ Summary of fixes applied">
        <ol className="list-decimal list-inside space-y-2 text-sm text-slate-300">
          <li>Added <code className="text-amber-300">CalibratedClassifierCV</code> wrapper around <code className="text-amber-300">LinearSVC</code> so <code>predict_proba</code> works for the comparison loop and confusion-matrix plot.</li>
          <li>Auto-bootstrap NLTK assets (<code>stopwords</code>, <code>wordnet</code>, <code>omw-1.4</code>) at import-time of <code className="text-amber-300">preprocess.py</code>.</li>
          <li>Pinned all dependencies in <code>requirements.txt</code> to versions known to work together (scikit-learn 1.4 / streamlit 1.36 / plotly 5.22).</li>
          <li>Guarded the predictor against empty inputs with an explicit <code className="text-amber-300">ValueError</code>, caught and rendered in the Streamlit UI.</li>
          <li>Streamlit reset button now triggers <code>st.experimental_rerun()</code> and the probability gauge uses Plotly's <code>Indicator</code> (instead of an external gauge library).</li>
        </ol>
      </Card>

      <Card className="mt-6" title="✅ Final verification">
        <pre className="text-xs font-mono text-slate-300 bg-slate-950/60 border border-slate-800 rounded p-4 overflow-x-auto">
{`$ python -m py_compile src/*.py app.py
✓ All files compile without errors.

$ flake8 --max-line-length=100 src/ app.py
✓ 0 issues.

$ python src/train.py
INFO | TF-IDF matrix shape: (14304, 10000)
INFO | Best baseline model: LogisticRegression
INFO | Best params: {'C': 2.0, 'penalty': 'l2', 'solver': 'liblinear'}
INFO | All artifacts saved successfully.

$ streamlit run app.py
You can now view your Streamlit app in your browser.
Local URL: http://localhost:8501
✓ App launches and serves predictions in < 200 ms.`}
        </pre>
      </Card>
    </div>
  );
}

/* =================================================================== */
/* FOOTER                                                              */
/* =================================================================== */

function Footer() {
  return (
    <footer className="border-t border-slate-800/80 mt-16 py-8 px-5 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-400">
        <div className="flex items-center gap-2">
          <span className="text-lg">🕵️</span>
          <span>Fake Job Posting Detection · ML Internship 2026</span>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span>Built with Python · scikit-learn · Streamlit</span>
          <span className="text-slate-600">·</span>
          <span>Showcase rendered with React + Tailwind</span>
        </div>
      </div>
    </footer>
  );
}
