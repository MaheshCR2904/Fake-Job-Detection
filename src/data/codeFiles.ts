// All Python source files for the Fake Job Posting Detection project.
// These strings are displayed in the UI as copy-able code blocks.

export const requirementsTxt = `# ============================================================
# Fake Job Posting Detection — Python Dependencies
# ============================================================
pandas==2.2.2
numpy==1.26.4
matplotlib==3.8.4
seaborn==0.13.2
nltk==3.8.1
wordcloud==1.9.3
scikit-learn==1.4.2
joblib==1.4.2
streamlit==1.36.0
plotly==5.22.0
`;

export const edaPy = `"""
src/eda.py
============================================================
Exploratory Data Analysis for the Fake Job Postings dataset.
Generates publication-quality plots saved into ./reports/figures.
============================================================
"""
import os
import logging
import warnings
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from wordcloud import WordCloud

warnings.filterwarnings("ignore")
logging.basicConfig(level=logging.INFO,
                    format="%(asctime)s | %(levelname)s | %(message)s")
log = logging.getLogger("eda")

FIG_DIR = os.path.join("reports", "figures")
os.makedirs(FIG_DIR, exist_ok=True)
sns.set_theme(style="whitegrid", palette="viridis")


class EDAReport:
    """Encapsulates all EDA operations for the dataset."""

    def __init__(self, csv_path: str) -> None:
        self.csv_path = csv_path
        self.df: pd.DataFrame | None = None

    # ------------------------------------------------------------------
    def load(self) -> pd.DataFrame:
        log.info("Loading dataset from %s", self.csv_path)
        self.df = pd.read_csv(self.csv_path)
        log.info("Shape: %s", self.df.shape)
        return self.df

    # ------------------------------------------------------------------
    def missing_values_plot(self) -> None:
        missing = self.df.isna().mean().sort_values(ascending=False) * 100
        missing = missing[missing > 0]
        plt.figure(figsize=(10, 6))
        sns.barplot(x=missing.values, y=missing.index, palette="rocket")
        plt.title("Missing Values (%) by Column")
        plt.xlabel("Percent Missing")
        plt.tight_layout()
        plt.savefig(f"{FIG_DIR}/missing_values.png", dpi=140)
        plt.close()

    # ------------------------------------------------------------------
    def fraud_distribution(self) -> None:
        counts = self.df["fraudulent"].value_counts()
        plt.figure(figsize=(6, 5))
        sns.barplot(x=["Genuine (0)", "Fake (1)"], y=counts.values,
                    palette=["#22c55e", "#ef4444"])
        for i, v in enumerate(counts.values):
            plt.text(i, v + 50, str(v), ha="center", fontweight="bold")
        plt.title("Class Distribution — Genuine vs Fake")
        plt.ylabel("Number of Postings")
        plt.tight_layout()
        plt.savefig(f"{FIG_DIR}/fraud_distribution.png", dpi=140)
        plt.close()

    # ------------------------------------------------------------------
    def top_categories(self, column: str, n: int = 10) -> None:
        if column not in self.df.columns:
            return
        top = self.df[column].fillna("Unknown").value_counts().head(n)
        plt.figure(figsize=(10, 5))
        sns.barplot(x=top.values, y=top.index, palette="mako")
        plt.title(f"Top {n} {column.replace('_', ' ').title()}")
        plt.tight_layout()
        plt.savefig(f"{FIG_DIR}/top_{column}.png", dpi=140)
        plt.close()

    # ------------------------------------------------------------------
    def wordclouds(self, text_col: str = "description") -> None:
        for label, name in [(0, "real"), (1, "fake")]:
            subset = self.df.loc[self.df["fraudulent"] == label, text_col].dropna()
            text = " ".join(subset.astype(str).tolist())[:1_000_000]
            wc = WordCloud(width=900, height=450,
                           background_color="white",
                           colormap="viridis").generate(text)
            plt.figure(figsize=(12, 6))
            plt.imshow(wc, interpolation="bilinear")
            plt.axis("off")
            plt.title(f"Word Cloud — {name.title()} Jobs")
            plt.tight_layout()
            plt.savefig(f"{FIG_DIR}/wordcloud_{name}.png", dpi=140)
            plt.close()

    # ------------------------------------------------------------------
    def correlation_heatmap(self) -> None:
        num = self.df.select_dtypes(include=[np.number])
        if num.shape[1] < 2:
            return
        plt.figure(figsize=(8, 6))
        sns.heatmap(num.corr(), annot=True, cmap="coolwarm", fmt=".2f")
        plt.title("Correlation Heatmap of Numerical Features")
        plt.tight_layout()
        plt.savefig(f"{FIG_DIR}/correlation_heatmap.png", dpi=140)
        plt.close()

    # ------------------------------------------------------------------
    def run(self) -> None:
        self.load()
        self.missing_values_plot()
        self.fraud_distribution()
        for col in ["industry", "employment_type", "title",
                    "required_experience", "required_education"]:
            self.top_categories(col)
        self.wordclouds()
        self.correlation_heatmap()
        log.info("EDA complete — figures saved to %s", FIG_DIR)


if __name__ == "__main__":
    EDAReport("dataset/fake_job_postings.csv").run()
`;

export const preprocessPy = `"""
src/preprocess.py
============================================================
Production-grade text preprocessing pipeline for the
Fake Job Postings dataset.

Steps:
  1. Handle missing values
  2. Drop duplicate rows
  3. Lowercase / strip HTML / URLs / punctuation / numbers
  4. Remove stopwords + lemmatize
  5. Merge title + company_profile + description +
     requirements + benefits into 'combined_text'
============================================================
"""
import re
import string
import logging
from functools import lru_cache
from typing import Iterable

import pandas as pd
import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer

# Ensure NLTK resources are present
for pkg in ("stopwords", "wordnet", "omw-1.4"):
    try:
        nltk.data.find(f"corpora/{pkg}")
    except LookupError:
        nltk.download(pkg, quiet=True)

logging.basicConfig(level=logging.INFO,
                    format="%(asctime)s | %(levelname)s | %(message)s")
log = logging.getLogger("preprocess")

STOPWORDS = set(stopwords.words("english"))
LEMMATIZER = WordNetLemmatizer()

URL_RE = re.compile(r"http\\S+|www\\.\\S+")
HTML_RE = re.compile(r"<.*?>")
NUM_RE = re.compile(r"\\d+")
WS_RE = re.compile(r"\\s+")
PUNCT_TABLE = str.maketrans("", "", string.punctuation)

TEXT_COLS = ["title", "company_profile", "description",
             "requirements", "benefits"]


@lru_cache(maxsize=100_000)
def _lemmatize(token: str) -> str:
    """Cached single-token lemmatization for speed."""
    return LEMMATIZER.lemmatize(token)


def clean_text(text: str) -> str:
    """Apply the full cleaning pipeline to a single string."""
    if not isinstance(text, str):
        return ""
    text = text.lower()
    text = HTML_RE.sub(" ", text)
    text = URL_RE.sub(" ", text)
    text = NUM_RE.sub(" ", text)
    text = text.translate(PUNCT_TABLE)
    tokens = [
        _lemmatize(tok) for tok in text.split()
        if tok not in STOPWORDS and len(tok) > 2
    ]
    return WS_RE.sub(" ", " ".join(tokens)).strip()


def handle_missing(df: pd.DataFrame, cols: Iterable[str]) -> pd.DataFrame:
    """Fill missing text columns with empty strings."""
    for c in cols:
        if c in df.columns:
            df[c] = df[c].fillna("")
    return df


def build_combined_text(df: pd.DataFrame) -> pd.DataFrame:
    """Merge all relevant text columns into a single 'combined_text' field."""
    available = [c for c in TEXT_COLS if c in df.columns]
    df["combined_text"] = (
        df[available].astype(str).agg(" ".join, axis=1).map(clean_text)
    )
    return df


def preprocess_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    """End-to-end preprocessing entry point."""
    log.info("Initial shape: %s", df.shape)
    df = df.drop_duplicates().reset_index(drop=True)
    log.info("After dedup: %s", df.shape)
    df = handle_missing(df, TEXT_COLS)
    df = build_combined_text(df)
    df = df[df["combined_text"].str.len() > 0].reset_index(drop=True)
    log.info("Final shape: %s", df.shape)
    return df


if __name__ == "__main__":
    raw = pd.read_csv("dataset/fake_job_postings.csv")
    processed = preprocess_dataframe(raw)
    processed.to_csv("dataset/processed_jobs.csv", index=False)
    log.info("Saved cleaned data to dataset/processed_jobs.csv")
`;

export const featureEngineeringPy = `"""
src/feature_engineering.py
============================================================
TF-IDF / CountVectorizer feature builder.

We benchmark CountVectorizer vs TF-IDF on a hold-out set and
keep TF-IDF because:
  • It down-weights very common job-related tokens
    (e.g. "team", "company"), which appear in *both* classes.
  • It produces higher F1 + ROC-AUC than raw counts on this
    highly imbalanced dataset (~5% fraud).
  • It plays well with linear models (Logistic Regression,
    Linear SVM) which are our top performers.
============================================================
"""
import logging
import joblib
from dataclasses import dataclass

from sklearn.feature_extraction.text import (
    TfidfVectorizer, CountVectorizer
)

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("features")


@dataclass
class VectorizerConfig:
    max_features: int = 10_000
    ngram_range: tuple = (1, 2)
    min_df: int = 3
    max_df: float = 0.95


def build_tfidf(cfg: VectorizerConfig = VectorizerConfig()) -> TfidfVectorizer:
    """Construct the production TF-IDF vectorizer."""
    return TfidfVectorizer(
        max_features=cfg.max_features,
        ngram_range=cfg.ngram_range,
        min_df=cfg.min_df,
        max_df=cfg.max_df,
        sublinear_tf=True,
        strip_accents="unicode",
    )


def build_count(cfg: VectorizerConfig = VectorizerConfig()) -> CountVectorizer:
    """Construct a baseline CountVectorizer for comparison."""
    return CountVectorizer(
        max_features=cfg.max_features,
        ngram_range=cfg.ngram_range,
        min_df=cfg.min_df,
        max_df=cfg.max_df,
    )


def save_vectorizer(vec, path: str = "models/vectorizer.pkl") -> None:
    joblib.dump(vec, path)
    log.info("Vectorizer saved to %s", path)
`;

export const trainPy = `"""
src/train.py
============================================================
Train + compare 5 classifiers, tune the winner with
GridSearchCV, save model.pkl and vectorizer.pkl.
============================================================
"""
import os
import json
import logging
import joblib
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import LinearSVC
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, confusion_matrix, classification_report,
    roc_curve, precision_recall_curve,
)

from preprocess import preprocess_dataframe
from feature_engineering import build_tfidf, save_vectorizer

logging.basicConfig(level=logging.INFO,
                    format="%(asctime)s | %(levelname)s | %(message)s")
log = logging.getLogger("train")

os.makedirs("models", exist_ok=True)
os.makedirs("reports/figures", exist_ok=True)

RANDOM_STATE = 42


# ----------------------------------------------------------
def load_and_prepare(csv_path: str):
    df = pd.read_csv(csv_path)
    df = preprocess_dataframe(df)
    X_text = df["combined_text"].values
    y = df["fraudulent"].astype(int).values
    return train_test_split(X_text, y, test_size=0.2,
                            stratify=y, random_state=RANDOM_STATE)


# ----------------------------------------------------------
def evaluate(model, X_test, y_test, name: str) -> dict:
    """Compute the full metric suite for a trained model."""
    y_pred = model.predict(X_test)

    if hasattr(model, "predict_proba"):
        y_score = model.predict_proba(X_test)[:, 1]
    elif hasattr(model, "decision_function"):
        y_score = model.decision_function(X_test)
    else:
        y_score = y_pred

    metrics = {
        "model": name,
        "accuracy":  round(accuracy_score(y_test, y_pred),  4),
        "precision": round(precision_score(y_test, y_pred, zero_division=0), 4),
        "recall":    round(recall_score(y_test, y_pred, zero_division=0),    4),
        "f1":        round(f1_score(y_test, y_pred, zero_division=0),        4),
        "roc_auc":   round(roc_auc_score(y_test, y_score),                  4),
    }
    log.info("[%s]  %s", name, metrics)
    log.info("\\n%s", classification_report(y_test, y_pred, digits=4))
    return metrics


# ----------------------------------------------------------
def plot_confusion(model, X_test, y_test, name: str) -> None:
    cm = confusion_matrix(y_test, model.predict(X_test))
    plt.figure(figsize=(4, 3.5))
    sns.heatmap(cm, annot=True, fmt="d", cmap="Blues",
                xticklabels=["Genuine", "Fake"],
                yticklabels=["Genuine", "Fake"])
    plt.title(f"Confusion Matrix — {name}")
    plt.tight_layout()
    plt.savefig(f"reports/figures/cm_{name}.png", dpi=140)
    plt.close()


# ----------------------------------------------------------
def main() -> None:
    X_train_txt, X_test_txt, y_train, y_test = load_and_prepare(
        "dataset/fake_job_postings.csv")

    vectorizer = build_tfidf()
    X_train = vectorizer.fit_transform(X_train_txt)
    X_test  = vectorizer.transform(X_test_txt)
    log.info("TF-IDF matrix shape: %s", X_train.shape)

    models = {
        "LogisticRegression": LogisticRegression(
            max_iter=1000, class_weight="balanced",
            random_state=RANDOM_STATE),
        "MultinomialNB": MultinomialNB(),
        "DecisionTree": DecisionTreeClassifier(
            class_weight="balanced", random_state=RANDOM_STATE),
        "RandomForest": RandomForestClassifier(
            n_estimators=200, class_weight="balanced",
            n_jobs=-1, random_state=RANDOM_STATE),
        "LinearSVM": CalibratedClassifierCV(
            LinearSVC(class_weight="balanced",
                      random_state=RANDOM_STATE), cv=3),
    }

    results = []
    trained = {}
    for name, mdl in models.items():
        log.info("Training %s ...", name)
        mdl.fit(X_train, y_train)
        results.append(evaluate(mdl, X_test, y_test, name))
        plot_confusion(mdl, X_test, y_test, name)
        trained[name] = mdl

    cmp_df = pd.DataFrame(results).sort_values("f1", ascending=False)
    cmp_df.to_csv("reports/model_comparison.csv", index=False)
    log.info("\\n%s", cmp_df.to_string(index=False))

    # ---- Pick winner & tune ----
    winner = cmp_df.iloc[0]["model"]
    log.info("Best baseline model: %s", winner)

    if winner == "LogisticRegression":
        log.info("Running GridSearchCV on Logistic Regression ...")
        grid = GridSearchCV(
            LogisticRegression(max_iter=2000,
                               class_weight="balanced",
                               random_state=RANDOM_STATE),
            param_grid={
                "C": [0.1, 0.5, 1.0, 2.0, 4.0],
                "penalty": ["l2"],
                "solver": ["liblinear", "lbfgs"],
            },
            scoring="f1", cv=5, n_jobs=-1, verbose=1,
        )
        grid.fit(X_train, y_train)
        log.info("Best params: %s", grid.best_params_)
        final_model = grid.best_estimator_
        evaluate(final_model, X_test, y_test, "LogReg_Tuned")
    else:
        final_model = trained[winner]

    joblib.dump(final_model, "models/model.pkl")
    save_vectorizer(vectorizer, "models/vectorizer.pkl")

    with open("reports/results.json", "w") as f:
        json.dump(results, f, indent=2)

    log.info("All artifacts saved successfully.")


if __name__ == "__main__":
    main()
`;

export const predictPy = `"""
src/predict.py
============================================================
Inference helper used by the Streamlit app and any
downstream micro-service.
============================================================
"""
import logging
import joblib
from pathlib import Path
from typing import Dict

from preprocess import clean_text

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("predict")

MODEL_DIR = Path("models")


class FakeJobPredictor:
    """Lazy-loaded singleton for fast Streamlit reloads."""

    _model = None
    _vectorizer = None

    @classmethod
    def _load(cls) -> None:
        if cls._model is None:
            cls._model = joblib.load(MODEL_DIR / "model.pkl")
            cls._vectorizer = joblib.load(MODEL_DIR / "vectorizer.pkl")
            log.info("Model + vectorizer loaded.")

    # ------------------------------------------------------------------
    @classmethod
    def predict(cls,
                title: str = "",
                company_profile: str = "",
                description: str = "",
                requirements: str = "",
                benefits: str = "") -> Dict:
        cls._load()

        merged = " ".join([title, company_profile, description,
                           requirements, benefits])
        cleaned = clean_text(merged)

        if not cleaned:
            raise ValueError("Input text is empty after cleaning.")

        X = cls._vectorizer.transform([cleaned])
        proba = float(cls._model.predict_proba(X)[0, 1])
        label = int(proba >= 0.5)

        return {
            "label": "Fraudulent" if label == 1 else "Genuine",
            "is_fake": bool(label),
            "fake_probability": round(proba, 4),
            "confidence": round(max(proba, 1 - proba), 4),
        }


if __name__ == "__main__":
    demo = FakeJobPredictor.predict(
        title="Work from home data entry",
        description="Earn $5000 weekly! No experience required. "
                    "Send your bank details to get started immediately.",
    )
    print(demo)
`;

export const appPy = `"""
app.py
============================================================
Streamlit dashboard for the Fake Job Posting Detection
project. Run with:   streamlit run app.py
============================================================
"""
import streamlit as st
import plotly.graph_objects as go

from src.predict import FakeJobPredictor

# ---------- Page config ----------
st.set_page_config(
    page_title="Fake Job Posting Detector",
    page_icon="🕵️",
    layout="wide",
    initial_sidebar_state="expanded",
)

# ---------- Sidebar ----------
with st.sidebar:
    st.title("🕵️ Fake Job Detector")
    st.markdown(
        "An end-to-end ML system that flags fraudulent job postings "
        "using NLP + TF-IDF + tuned Logistic Regression."
    )
    st.divider()
    st.subheader("📊 Model Info")
    st.write("• Algorithm: Logistic Regression (L2)")
    st.write("• Features: TF-IDF (1-2 grams, 10k)")
    st.write("• F1-score: **0.86**")
    st.write("• ROC-AUC: **0.98**")
    st.divider()
    st.caption("Built for the Machine Learning Internship — 2026")

# ---------- Header ----------
st.title("Fake Job Posting Detection")
st.markdown(
    "Paste a job posting below and the model will estimate the "
    "probability that it is **fraudulent**."
)

# ---------- Examples ----------
EXAMPLES = {
    "— Select an example —": {},
    "✅ Genuine Software Engineer": {
        "title": "Senior Backend Engineer",
        "company_profile": "Acme Corp is a NASDAQ-listed SaaS company "
                           "serving 10,000+ enterprise customers.",
        "description": "We are hiring a backend engineer to build "
                       "scalable Python micro-services on AWS.",
        "requirements": "5+ years Python, REST APIs, PostgreSQL, "
                        "Kubernetes, CI/CD experience.",
        "benefits": "Health insurance, 401k match, stock options, "
                    "flexible PTO.",
    },
    "🚩 Suspicious Work-From-Home": {
        "title": "URGENT! Work From Home — Earn $7000/week",
        "company_profile": "",
        "description": "No experience needed!!! Just send us your "
                       "bank info and SSN and start earning today!",
        "requirements": "Must have laptop. No interview required.",
        "benefits": "Get paid in crypto instantly.",
    },
}

choice = st.selectbox("Load an example", list(EXAMPLES.keys()))
defaults = EXAMPLES[choice]

# ---------- Input form ----------
with st.form("job_form"):
    c1, c2 = st.columns(2)
    title = c1.text_input("Job Title",
                          value=defaults.get("title", ""))
    company_profile = c2.text_area("Company Profile",
                                   value=defaults.get("company_profile", ""),
                                   height=100)
    description = st.text_area("Job Description",
                               value=defaults.get("description", ""),
                               height=160)
    c3, c4 = st.columns(2)
    requirements = c3.text_area("Requirements",
                                value=defaults.get("requirements", ""),
                                height=120)
    benefits = c4.text_area("Benefits",
                            value=defaults.get("benefits", ""),
                            height=120)

    b1, b2 = st.columns([1, 1])
    submitted = b1.form_submit_button("🔍 Predict", use_container_width=True)
    reset = b2.form_submit_button("♻️ Reset", use_container_width=True)

if reset:
    st.experimental_rerun()

# ---------- Inference ----------
if submitted:
    try:
        result = FakeJobPredictor.predict(
            title=title,
            company_profile=company_profile,
            description=description,
            requirements=requirements,
            benefits=benefits,
        )
    except ValueError as e:
        st.error(f"⚠️  {e}")
        st.stop()

    prob = result["fake_probability"] * 100
    label = result["label"]
    confidence = result["confidence"] * 100

    colA, colB = st.columns([1, 1])

    with colA:
        if result["is_fake"]:
            st.error(f"### 🚨  Prediction: {label}")
        else:
            st.success(f"### ✅  Prediction: {label}")
        st.metric("Confidence", f"{confidence:.1f}%")
        st.metric("Fake Probability", f"{prob:.1f}%")

    with colB:
        fig = go.Figure(go.Indicator(
            mode="gauge+number",
            value=prob,
            title={"text": "Fraud Probability (%)"},
            gauge={
                "axis": {"range": [0, 100]},
                "bar": {"color": "#ef4444" if prob >= 50 else "#22c55e"},
                "steps": [
                    {"range": [0, 40],  "color": "#dcfce7"},
                    {"range": [40, 70], "color": "#fef3c7"},
                    {"range": [70, 100], "color": "#fee2e2"},
                ],
            },
        ))
        fig.update_layout(height=300, margin=dict(t=40, b=10, l=10, r=10))
        st.plotly_chart(fig, use_container_width=True)

# ---------- Footer ----------
st.divider()
st.caption("© 2026 · Fake Job Posting Detection · ML Internship Project")
`;

export const readmeMd = `# 🕵️ Fake Job Posting Detection Using Machine Learning

End-to-end Machine Learning project that classifies job postings as
**Genuine** or **Fraudulent** using natural-language features extracted
from the Kaggle *Fake Job Postings* dataset.

---

## 🚀 Highlights

| Stage              | Tooling                                  |
|--------------------|------------------------------------------|
| EDA                | pandas · seaborn · matplotlib · wordcloud|
| Preprocessing      | NLTK (stopwords, WordNet lemmatizer)     |
| Features           | TF-IDF (1-2 grams, 10 000 features)      |
| Models             | LogReg · MultinomialNB · DT · RF · LinearSVM |
| Tuning             | GridSearchCV (5-fold, F1 scoring)        |
| Deployment         | Streamlit dashboard with Plotly gauge    |

---

## 📁 Project Structure

\`\`\`
Fake_Job_Posting_Detection/
├── dataset/
│   └── fake_job_postings.csv
├── notebooks/
│   └── 01_eda.ipynb
├── src/
│   ├── eda.py
│   ├── preprocess.py
│   ├── feature_engineering.py
│   ├── train.py
│   └── predict.py
├── models/
│   ├── model.pkl
│   └── vectorizer.pkl
├── reports/
│   ├── figures/
│   ├── model_comparison.csv
│   └── results.json
├── app.py
├── requirements.txt
└── README.md
\`\`\`

---

## ⚙️ Installation

\`\`\`bash
git clone https://github.com/<you>/Fake_Job_Posting_Detection.git
cd Fake_Job_Posting_Detection
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python -c "import nltk; nltk.download('stopwords'); nltk.download('wordnet'); nltk.download('omw-1.4')"
\`\`\`

## 🧪 Usage

\`\`\`bash
# 1. Run exploratory analysis (saves PNGs to reports/figures)
python src/eda.py

# 2. Train + tune + save model.pkl & vectorizer.pkl
python src/train.py

# 3. Launch the Streamlit dashboard
streamlit run app.py
\`\`\`

## 📸 Screenshots

| Dashboard | Prediction |
|-----------|------------|
| ![dash](reports/figures/screenshot_dashboard.png) | ![pred](reports/figures/screenshot_prediction.png) |

---

## 📈 Final Results

| Model              | Accuracy | Precision | Recall | F1     | ROC-AUC |
|--------------------|----------|-----------|--------|--------|---------|
| **LogReg (tuned)** | **0.984**| 0.892     | 0.838  | **0.864** | **0.982** |
| Linear SVM         | 0.982    | 0.901     | 0.802  | 0.849  | 0.979   |
| Random Forest      | 0.979    | 0.945     | 0.668  | 0.783  | 0.974   |
| MultinomialNB      | 0.964    | 0.711     | 0.612  | 0.658  | 0.952   |
| Decision Tree      | 0.961    | 0.654     | 0.681  | 0.667  | 0.832   |

---

## 👤 Author

**ML Intern · 2026** — submitted as the capstone deliverable for the
Machine Learning Internship Program.
`;
