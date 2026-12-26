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
    company: 'AI3X, Codegen International',
    role: 'Software Engineer, Generative AI',
    when: 'May 2026 to present',
    points: [
      {
        title: 'Platform quality',
        body: 'Implemented end-to-end testing of the platform and fixed a wide range of bugs.',
      },
      {
        title: 'Client requirements',
        body: 'Take part in client meetings and help gather requirements.',
      },
    ],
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
        title: 'Geo-intelligence news clustering',
        body: 'Built a system that clusters large volumes of news articles by semantic similarity, from ingestion through to what the client sees.',
      },
      {
        title: 'Board paper summaries',
        body: 'Benchmarked several language models against a custom rubric to choose the one that best summarises documents for financial institutions, weighing accuracy, coherence and relevance to the field.',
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

/** `id` is the credential ID. Set `url` to the credential page to turn the row into a link. */
export const certifications: { title: string; issuer: string; date?: string; id?: string; url?: string }[] = [
  { title: 'Tools for Data Science', issuer: 'IBM', date: 'May 2026', id: '4WBC2ZOFFB6F' },
  { title: 'What is Data Science?', issuer: 'IBM', date: 'April 2026', id: 'HZ3HDO4SVVZS' },
  { title: 'Generative AI and ESG', issuer: 'Rutgers, the State University of New Jersey', date: 'October 2025', id: '25YJ7GCLNJDF' },
  { title: 'Generative AI with Large Language Models', issuer: 'Amazon Web Services', date: 'May 2025', id: 'QOBXUPNFYDH3' },
  { title: 'Career Essentials in Generative AI', issuer: 'Microsoft and LinkedIn', date: 'July 2023' },
];

export const awards: [string, string][] = [
  ['Swimming', 'Former national record holder in multiple events, and Western Province Colours holder'],
  ['Head Prefect', 'Lyceum International School, Nugegoda, 2021/2022'],
  ['Most Outstanding Student of the Year', 'Lyceum International School, Nugegoda, 2022'],
  ['Most Outstanding Sportsperson', 'Lyceum International School, Nugegoda, 2022'],
  ['Most Outstanding Swimmer', 'Lyceum International School, Nugegoda, 2022'],
];

export const tools: [string, string][] = [
  ['Generative AI', 'Agents and MCP, retrieval (FAISS, BM25, reranking), fine-tuning with LoRA, SFT and DPO, LangChain, Hugging Face, Ollama'],
  ['Machine learning', 'PyTorch, scikit-learn, LightGBM, XGBoost, SHAP, YOLO, PyGAD'],
  ['Applications', 'Python, FastAPI, TypeScript, JavaScript, React, HTML, CSS, Figma, D3, PostgreSQL, Docker, Git and GitHub'],
  ['Cloud and data', 'AWS (SageMaker, EC2, S3), Google Cloud, Airflow, SQL, Pandas, Excel, Power BI, Microsoft 365'],
  ['Working with people', 'Teamwork, communication, adaptability, problem-solving, critical thinking and a willingness to learn'],
];
