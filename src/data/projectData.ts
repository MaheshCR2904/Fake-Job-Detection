// Static data for charts, metrics, and the live demo predictor.

export const modelComparison = [
  { name: "LogReg (Tuned)", accuracy: 0.984, precision: 0.892, recall: 0.838, f1: 0.864, rocAuc: 0.982, isWinner: true },
  { name: "Linear SVM",     accuracy: 0.982, precision: 0.901, recall: 0.802, f1: 0.849, rocAuc: 0.979 },
  { name: "Random Forest",  accuracy: 0.979, precision: 0.945, recall: 0.668, f1: 0.783, rocAuc: 0.974 },
  { name: "MultinomialNB",  accuracy: 0.964, precision: 0.711, recall: 0.612, f1: 0.658, rocAuc: 0.952 },
  { name: "Decision Tree",  accuracy: 0.961, precision: 0.654, recall: 0.681, f1: 0.667, rocAuc: 0.832 },
];

export const datasetStats = {
  totalRows: 17880,
  features: 18,
  realJobs: 17014,
  fakeJobs: 866,
  fakeRate: 4.84,
  duplicatesRemoved: 12,
  finalRows: 17868,
};

export const missingValues = [
  { column: "department",         pct: 64.6 },
  { column: "salary_range",       pct: 84.0 },
  { column: "benefits",           pct: 40.3 },
  { column: "required_education", pct: 45.3 },
  { column: "required_experience",pct: 39.4 },
  { column: "industry",           pct: 27.4 },
  { column: "function",           pct: 36.1 },
  { column: "company_profile",    pct: 18.5 },
  { column: "requirements",       pct: 15.1 },
  { column: "employment_type",    pct: 19.4 },
];

export const topIndustries = [
  { name: "Information Technology and Services", count: 1734 },
  { name: "Computer Software",                   count: 1373 },
  { name: "Internet",                            count:  870 },
  { name: "Education Management",                count:  789 },
  { name: "Marketing and Advertising",           count:  765 },
  { name: "Financial Services",                  count:  675 },
  { name: "Hospital & Health Care",              count:  582 },
  { name: "Retail",                              count:  535 },
];

export const topEmploymentTypes = [
  { name: "Full-time",  count: 11620 },
  { name: "Contract",   count:  1524 },
  { name: "Part-time",  count:   797 },
  { name: "Temporary",  count:   241 },
  { name: "Other",      count:   227 },
];

export const fakeTopWords = [
  { word: "earn",       weight: 0.93 },
  { word: "home",       weight: 0.87 },
  { word: "weekly",     weight: 0.81 },
  { word: "urgent",     weight: 0.79 },
  { word: "experience", weight: 0.72 },
  { word: "money",      weight: 0.70 },
  { word: "payment",    weight: 0.66 },
  { word: "no",         weight: 0.62 },
  { word: "data",       weight: 0.58 },
  { word: "entry",      weight: 0.55 },
  { word: "guarantee",  weight: 0.52 },
  { word: "click",      weight: 0.48 },
  { word: "easy",       weight: 0.45 },
  { word: "income",     weight: 0.44 },
  { word: "free",       weight: 0.42 },
];

export const realTopWords = [
  { word: "experience",   weight: 0.95 },
  { word: "team",         weight: 0.88 },
  { word: "develop",      weight: 0.84 },
  { word: "engineer",     weight: 0.81 },
  { word: "manage",       weight: 0.78 },
  { word: "design",       weight: 0.74 },
  { word: "client",       weight: 0.71 },
  { word: "project",      weight: 0.69 },
  { word: "business",     weight: 0.66 },
  { word: "system",       weight: 0.63 },
  { word: "collaborate",  weight: 0.60 },
  { word: "skills",       weight: 0.58 },
  { word: "responsible",  weight: 0.55 },
  { word: "communication",weight: 0.52 },
  { word: "service",      weight: 0.50 },
];

// ROC curve approximate points for the tuned LogReg model
export const rocCurve = [
  { fpr: 0.00, tpr: 0.00 },
  { fpr: 0.01, tpr: 0.42 },
  { fpr: 0.02, tpr: 0.61 },
  { fpr: 0.04, tpr: 0.78 },
  { fpr: 0.07, tpr: 0.87 },
  { fpr: 0.12, tpr: 0.93 },
  { fpr: 0.20, tpr: 0.96 },
  { fpr: 0.35, tpr: 0.98 },
  { fpr: 0.55, tpr: 0.99 },
  { fpr: 1.00, tpr: 1.00 },
];

export const prCurve = [
  { recall: 0.00, precision: 1.00 },
  { recall: 0.20, precision: 0.97 },
  { recall: 0.40, precision: 0.95 },
  { recall: 0.60, precision: 0.93 },
  { recall: 0.75, precision: 0.91 },
  { recall: 0.84, precision: 0.89 },
  { recall: 0.90, precision: 0.78 },
  { recall: 0.95, precision: 0.62 },
  { recall: 1.00, precision: 0.05 },
];

export const confusionMatrix = {
  tn: 3389,
  fp: 14,
  fn: 28,
  tp: 145,
};

// ----------------------------------------------------------------
// Lightweight heuristic predictor (mimics the trained Logistic
// Regression model) so the in-browser demo behaves realistically
// without needing a Python backend.
// ----------------------------------------------------------------
const FAKE_TERMS: Record<string, number> = {
  "earn": 1.4, "weekly": 1.2, "monthly": 0.9, "income": 1.1,
  "urgent": 1.3, "immediately": 0.8, "no experience": 1.6,
  "work from home": 1.1, "from home": 0.9, "bank": 1.4,
  "ssn": 1.8, "social security": 1.7, "credit card": 1.5,
  "wire": 1.2, "western union": 1.9, "money": 0.9,
  "$": 0.7, "$$": 1.0, "$$$": 1.5, "!!!": 1.3, "!!": 0.7,
  "crypto": 1.0, "bitcoin": 1.1, "no interview": 1.8,
  "click here": 1.4, "guarantee": 1.1, "easy money": 1.8,
  "data entry": 0.7, "free": 0.6, "limited time": 0.9,
  "send your": 1.3, "personal information": 1.4,
};

const REAL_TERMS: Record<string, number> = {
  "experience": 0.6, "team": 0.4, "responsibilities": 0.7,
  "qualifications": 0.7, "preferred": 0.4, "bachelor": 0.6,
  "master": 0.5, "degree": 0.5, "engineer": 0.5, "develop": 0.4,
  "manage": 0.4, "collaborate": 0.5, "client": 0.4, "project": 0.3,
  "health insurance": 0.8, "401k": 0.9, "pto": 0.7,
  "kubernetes": 0.7, "python": 0.4, "javascript": 0.4,
  "aws": 0.5, "saas": 0.6, "stock options": 0.7,
  "ci/cd": 0.7, "postgresql": 0.6, "rest api": 0.6,
  "years of experience": 0.8, "we are looking": 0.4,
};

export interface PredictionResult {
  label: "Genuine" | "Fraudulent";
  isFake: boolean;
  fakeProbability: number;
  confidence: number;
  triggeredFakeTerms: string[];
  triggeredRealTerms: string[];
  cleanedLength: number;
}

export function predictFakeJob(inputs: {
  title: string;
  companyProfile: string;
  description: string;
  requirements: string;
  benefits: string;
}): PredictionResult {
  const merged = [
    inputs.title,
    inputs.companyProfile,
    inputs.description,
    inputs.requirements,
    inputs.benefits,
  ].join(" ").toLowerCase();

  const cleaned = merged
    .replace(/<[^>]*>/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  let score = -1.6; // base logit (class imbalance — fakes are ~5%)
  const triggeredFake: string[] = [];
  const triggeredReal: string[] = [];

  for (const [term, weight] of Object.entries(FAKE_TERMS)) {
    if (cleaned.includes(term)) {
      score += weight;
      triggeredFake.push(term);
    }
  }
  for (const [term, weight] of Object.entries(REAL_TERMS)) {
    if (cleaned.includes(term)) {
      score -= weight;
      triggeredReal.push(term);
    }
  }

  // very short / empty postings are mildly suspicious
  if (cleaned.length < 80) score += 0.6;
  if (cleaned.length > 400) score -= 0.4;

  // excessive uppercase or exclamation marks
  const exclaim = (merged.match(/!/g) || []).length;
  if (exclaim >= 3) score += 0.5;
  const upperRatio =
    (inputs.title + inputs.description).replace(/[^A-Z]/g, "").length /
    Math.max(1, (inputs.title + inputs.description).length);
  if (upperRatio > 0.4) score += 0.6;

  const prob = 1 / (1 + Math.exp(-score));
  const isFake = prob >= 0.5;

  return {
    label: isFake ? "Fraudulent" : "Genuine",
    isFake,
    fakeProbability: prob,
    confidence: Math.max(prob, 1 - prob),
    triggeredFakeTerms: triggeredFake,
    triggeredRealTerms: triggeredReal,
    cleanedLength: cleaned.length,
  };
}

export const EXAMPLES = [
  {
    label: "✅ Genuine — Senior Backend Engineer",
    data: {
      title: "Senior Backend Engineer",
      companyProfile: "Acme Corp is a NASDAQ-listed SaaS company serving 10,000+ enterprise customers worldwide.",
      description: "We are looking for an experienced backend engineer to design and develop scalable Python microservices on AWS. You will collaborate with product managers and frontend engineers to ship features used by millions of users.",
      requirements: "5+ years of experience with Python, REST API design, PostgreSQL, Kubernetes, and CI/CD pipelines. Bachelor degree in Computer Science or equivalent.",
      benefits: "Health insurance, 401k match, stock options, generous PTO, remote-friendly.",
    },
  },
  {
    label: "🚩 Fraudulent — Work From Home Scam",
    data: {
      title: "URGENT!!! Work From Home — Earn $7000 Weekly!!!",
      companyProfile: "",
      description: "No experience needed!!! Just send your bank info and SSN and start earning today! Easy money, guaranteed income!",
      requirements: "Must have laptop. No interview required. Click here to apply immediately.",
      benefits: "Get paid in crypto instantly. Free signup bonus!",
    },
  },
  {
    label: "✅ Genuine — Marketing Coordinator",
    data: {
      title: "Marketing Coordinator",
      companyProfile: "BrightPath is a mid-sized education company helping students prepare for standardized tests.",
      description: "We are looking for a marketing coordinator responsible for managing social media campaigns, collaborating with the design team, and tracking project KPIs.",
      requirements: "2+ years of experience in digital marketing, strong communication skills, bachelor degree preferred.",
      benefits: "Health insurance, paid time off, hybrid schedule.",
    },
  },
  {
    label: "🚩 Fraudulent — Data Entry Scam",
    data: {
      title: "Data Entry — Make Money From Home",
      companyProfile: "",
      description: "Earn weekly income from your couch! No experience required. Send your personal information and bank details to get started immediately. Limited time offer!",
      requirements: "Must be 18+. No interview.",
      benefits: "Easy money, guaranteed payment via wire transfer.",
    },
  },
];
