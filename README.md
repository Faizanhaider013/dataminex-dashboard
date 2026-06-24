# DataMineX

**Auto Data Cleaning, Visualization & Analysis Dashboard**

DataMineX is a **100% browser-side** React application for exploring, cleaning, transforming, visualizing and analyzing CSV datasets. There is **no backend** — every CSV is parsed and processed locally in your browser, which makes the app trivial to deploy as a static site on **Vercel**.

Built as a beginner-friendly, presentation-ready data-science dashboard.

---

## ✨ Features

| Page | What it does |
| --- | --- |
| **Upload Dataset** | Parse CSV with PapaParse, auto-detect numeric columns, show shape, first 10 rows, types, missing/duplicate counts and summary statistics. |
| **Data Exploration** | Numeric vs categorical split, descriptive stats, raw distributions, missing-value table, unique value counts. |
| **Data Cleaning** | Remove duplicates, standardize categories (incl. gender → Male/Female), impute missing values (mean/median/mode/forward-fill/simple imputer) with before/after counts. |
| **Outlier Detection** | IQR method with box plot, Q1/Q3/IQR/bounds/count, remove outliers, real-world domain constraints (age, marks, income). |
| **Normalization & Encoding** | Min-Max scaling, Z-score standardization, Label encoding, One-Hot encoding with preview. |
| **Data Visualization** | Histogram, histogram + KDE, bar, grouped bar, scatter, scatter + trend, scatter by category, box, pie, line over bins, correlation heatmap, pair-plot grid. |
| **Data Integration** | Upload a second CSV and inner/left/right/outer merge on a key column. |
| **Chi-Square Analysis** | Contingency + expected-frequency tables, manual chi-square statistic, degrees of freedom, p-value via jStat, interpretation. |
| **PCA & Data Reduction** | Variance threshold, correlation filter, correlation heatmap, PCA (standardized) with scree plot, cumulative variance, 2D projection and loadings table. |
| **Sampling** | Random and stratified sampling. |
| **Text Cleaning & Word Cloud** | Lowercase, punctuation removal, tokenization, stopword removal, simple stemming & lemmatization, top-20 frequency chart and d3-cloud word cloud. |

The original dataset and the working (cleaned) dataset are kept **separately** in React Context, and a **Reset** button restores the original at any time.

---

## 🧱 Tech Stack

- **React 18** + **Vite**
- **Tailwind CSS**
- **PapaParse** — CSV parsing
- **react-plotly.js** + **plotly.js** — charts
- **simple-statistics** — mean, median, std, correlation, regression
- **jstat** — chi-square p-value
- **ml-pca** — Principal Component Analysis
- **d3-cloud** — word cloud layout
- **lucide-react** — icons
- **react-router-dom** — page navigation

---

## 📁 Folder Structure

```
DataMineX_Project/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── vercel.json
├── README.md
└── src/
    ├── main.jsx                # App entry, providers, router
    ├── App.jsx                 # Routes
    ├── index.css               # Tailwind + reusable component classes
    ├── pageMeta.js             # Per-route title + description (used by Header)
    ├── context/
    │   └── DataContext.jsx     # Global store: original + cleaned datasets
    ├── components/
    │   ├── Layout.jsx          # Shell: dark sidebar + sticky header + content
    │   ├── Sidebar.jsx         # Dark navigation (desktop fixed + mobile drawer)
    │   ├── Header.jsx          # Page title, description, dataset status, reset
    │   ├── Card.jsx            # Rounded-2xl section card (alias: PageCard)
    │   ├── PageCard.jsx        # Named alias of Card
    │   ├── StatCard.jsx        # Metric tile (icon, label, value, helper)
    │   ├── DataTable.jsx       # Sticky header, alternating rows, scroll
    │   ├── Alert.jsx           # Success / error / warning / info card
    │   ├── AlertMessage.jsx    # Named alias of Alert
    │   ├── SectionTitle.jsx    # Section / chart heading
    │   ├── ActionButton.jsx    # Consistent button wrapper
    │   ├── Loading.jsx         # Inline spinner
    │   ├── PlotCard.jsx        # Responsive Plotly wrapper
    │   ├── WordCloud.jsx       # d3-cloud word cloud
    │   ├── NoData.jsx          # Professional empty state (alias: EmptyState)
    │   └── EmptyState.jsx      # Named alias of NoData
    ├── pages/
    │   ├── UploadDataset.jsx
    │   ├── DataExploration.jsx
    │   ├── DataCleaning.jsx
    │   ├── OutlierDetection.jsx
    │   ├── Normalization.jsx
    │   ├── DataVisualization.jsx
    │   ├── DataIntegration.jsx
    │   ├── ChiSquare.jsx
    │   ├── PCAReduction.jsx
    │   ├── Sampling.jsx
    │   └── TextCleaning.jsx
    └── utils/
        ├── dataUtils.js        # Column typing, shape, missing/duplicate helpers
        ├── statsUtils.js       # Descriptive stats, correlation, chi-square
        ├── cleaningUtils.js    # Imputation, encoding, scaling, outliers, merge
        ├── vizUtils.js         # Plotly trace/layout helpers, KDE, trend line
        ├── pcaUtils.js         # Variance/correlation filters, PCA
        └── textUtils.js        # NLP pipeline
```

---

## 🚀 Installation & Local Development

> Requires **Node.js 18+**.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (http://localhost:5173)
npm run dev

# 3. Production build
npm run build

# 4. Preview the production build locally
npm run preview
```

---

## ▲ Deploying to Vercel

This is a static Vite app — no environment variables or backend needed.

### Option A — Vercel Dashboard
1. Push this project to a GitHub/GitLab/Bitbucket repository.
2. Go to [vercel.com](https://vercel.com) → **Add New… → Project** and import the repo.
3. Vercel auto-detects Vite. Confirm the settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**. Done.

### Option B — Vercel CLI
```bash
npm i -g vercel
vercel          # follow the prompts (first deploy / preview)
vercel --prod   # promote to production
```

The included `vercel.json` adds an SPA rewrite so client-side routes (e.g. `/pca`) work on refresh.

---

## 📝 Usage Notes

- Start on **Upload Dataset** and load a `.csv` file. Every other page unlocks once data is loaded.
- All operations modify the **working (cleaned) dataset**; click **Reset to original** in the top bar to undo everything.
- For best performance keep datasets **under ~10,000 rows** — a warning is shown above that size.
- Try a dataset with columns like `age`, `gender`, `income`, `city`, and a text/review column to exercise every feature.

---

## 📄 License

MIT — free to use for learning, coursework and presentations.
