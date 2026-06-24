// Title + description for each route. The Header reads this so page titles and
// descriptions live in one place (and stay in sync with the sidebar).
export const PAGE_META = {
  '/': {
    title: 'Upload Dataset',
    description:
      'Upload a CSV file. All parsing and analysis happens locally in your browser — nothing is sent to a server.',
  },
  '/exploration': {
    title: 'Data Exploration',
    description: 'Understand the structure and quality of your dataset before cleaning.',
  },
  '/cleaning': {
    title: 'Data Cleaning',
    description:
      'Remove duplicates, standardize categories and handle missing values. Every action updates the working dataset.',
  },
  '/outliers': {
    title: 'Outlier Detection',
    description:
      'Detect outliers with the IQR method, visualize them with a box plot, and optionally remove them.',
  },
  '/normalization': {
    title: 'Normalization & Encoding',
    description:
      'Scale numeric features or encode categorical features. Transformations update the working dataset.',
  },
  '/visualization': {
    title: 'Data Visualization',
    description: 'Explore relationships in the data with a wide range of interactive Plotly charts.',
  },
  '/integration': {
    title: 'Data Integration',
    description: 'Upload a second CSV and merge it with your current dataset on a key column.',
  },
  '/chi-square': {
    title: 'Chi-Square Analysis',
    description:
      'Test whether two categorical variables are statistically related. p-value computed with jStat.',
  },
  '/pca': {
    title: 'PCA & Data Reduction',
    description:
      'Filter low-variance and highly-correlated features, then run PCA on standardized numeric columns.',
  },
  '/sampling': {
    title: 'Sampling',
    description: 'Create a smaller representative subset using random or stratified sampling.',
  },
  '/text': {
    title: 'Text Cleaning & Word Cloud',
    description:
      'Clean a text column with a simple NLP pipeline, then view word frequencies and a word cloud.',
  },
};

export function getPageMeta(pathname) {
  return PAGE_META[pathname] || { title: 'DataMineX', description: '' };
}
