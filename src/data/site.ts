export const SITE_URL = 'https://arkhash0309.github.io';
export const NAME = 'Aadhavan Arkhash Saravanakumar';
export const EMAIL = 'arkhash.0309@gmail.com';
export const LINKS = {
  github: 'https://github.com/arkhash0309',
  linkedin: 'https://www.linkedin.com/in/aadhavan-saravanakumar-880647263/',
  medium: 'https://medium.com/@arkhash.20221213',
};

export type Job = {
  company: string;
  role: string;
  when: string;
  intro?: string;
  points?: { title: string; body: string }[];
};

export const jobs: Job[] = [
  {
    company: 'AI3X',
    role: 'Software Engineer, Generative AI',
    when: 'Now',
  },
  {
    company: 'IronOne AI Labs',
    role: 'Machine Learning Engineer, Intern',
    when: 'June 2024 to September 2025',
    points: [
      {
        title: 'Machine learning for a fintech platform',
        body: 'Designed and deployed a machine learning pipeline on AWS SageMaker. It watches for data drift and model drift on its own, and trains under fairness constraints to reduce bias in financial predictions.',
      },
      {
        title: 'News grouped by meaning',
        body: 'Built a system that clusters large volumes of news articles by semantic similarity, from ingestion through to what the client sees.',
      },
      {
        title: 'Board paper summaries',
        body: 'Benchmarked several language models against a custom rubric to choose the one that best summarises documents for financial institutions.',
      },
    ],
  },
];

export const degree = {
  title: 'BSc (Hons) Artificial Intelligence and Data Science',
  result: 'First class honours',
  school: 'Informatics Institute of Technology, Colombo, in affiliation with Robert Gordon University, Aberdeen',
  before: 'Cambridge International A Levels (mathematics) and O Levels at Lyceum International School, Nugegoda.',
};

export const certifications = [
  ['Generative AI with Large Language Models', 'Amazon Web Services'],
  ['Generative AI and ESG', 'Rutgers University'],
  ['Career Essentials in Generative AI', 'Microsoft'],
] as const;

export const tools: [string, string][] = [
  ['Generative AI', 'Agents and MCP, retrieval (FAISS, BM25, reranking), fine-tuning with LoRA, SFT and DPO, LangChain, Hugging Face, Ollama'],
  ['Machine learning', 'PyTorch, scikit-learn, LightGBM, XGBoost, SHAP, YOLO, PyGAD'],
  ['Applications', 'Python, TypeScript, FastAPI, React, D3, PostgreSQL, Docker'],
  ['Cloud and data', 'AWS (SageMaker, EC2, S3), Google Cloud, Airflow, SQL, Pandas'],
];
