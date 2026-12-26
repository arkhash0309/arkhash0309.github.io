import type { FormationId } from '../field/formations';

export type Project = {
  slug: string;
  name: string;
  formation: FormationId;
  /** Home page story */
  headline: string;
  blurb: string;
  fact: { value: string; label: string };
  /** Case study */
  title: string;
  summary: string;
  meta: [string, string][];
  links: { label: string; href: string }[];
  facts: { value: string; label: string }[];
  sections: { heading: string; body: string[] }[];
  steps: { name: string; detail: string }[];
  stepsTitle: string;
  extra?: 'checker' | 'graph';
};

export const projects: Project[] = [
  {
    slug: 'esg-interpretable-ai',
    name: 'Faithful ESG explanations',
    formation: 'esg',
    headline: 'A 4B model that explains better than a 32B one',
    blurb:
      'For my dissertation I fine-tuned a 4-billion-parameter model to explain why a company got its ESG score. On 196 companies it had never seen, it beat every other open model I tested, including one eight times its size.',
    fact: { value: '97.7%', label: 'of its claims point the same way as the evidence behind them' },
    title: 'Teaching a small model to explain ESG scores faithfully',
    summary:
      'My dissertation: a model predicts a company’s ESG score, SHAP records what drove the prediction, and a fine-tuned 4B language model turns that evidence into a report a non-specialist can check.',
    meta: [
      ['Type', 'BSc dissertation'],
      ['Submitted', 'April 2026'],
      ['Tools', 'LightGBM, SHAP, Qwen3, LoRA, SFT, DPO, LangChain, Pydantic'],
    ],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/arkhash0309/ESG-Score-Prediction' }],
    facts: [
      { value: '0.828', label: 'composite quality for the tuned 4B model, against 0.757 for Qwen 2.5 32B' },
      { value: '97.7%', label: 'of claims agree with the direction of their evidence, up from 95.0% before tuning' },
      { value: '196', label: 'companies scored, none of them seen during fine-tuning' },
    ],
    stepsTitle: 'From financial statements to a checkable report',
    steps: [
      { name: 'Collect', detail: 'Three years of financials and ESG scores for 409 listed companies.' },
      { name: 'Engineer', detail: 'Financial ratios for profitability, liquidity, growth, cash flow and earnings.' },
      { name: 'Predict', detail: 'LightGBM with a custom loss that treats over-scoring as worse than under-scoring.' },
      { name: 'Attribute', detail: 'SHAP values rank the eight features that moved each prediction most.' },
      { name: 'Explain', detail: 'The tuned model writes a structured report from that evidence and nothing else.' },
    ],
    sections: [
      {
        heading: 'The question',
        body: [
          'ESG scores steer real investment, but they usually arrive without reasons. Large language models can write a convincing rationale for any number, which is the problem: convincing is not the same as true to the model that made the prediction.',
          'I wanted to know whether a small model, cheap enough to run privately, could explain a score using only the evidence it was given.',
        ],
      },
      {
        heading: 'What I found',
        body: [
          'I benchmarked open models from 4B to 32B parameters against reference explanations from GPT-5-mini, scoring structure, agreement with the SHAP evidence, and text quality. Supervised fine-tuning lifted Qwen3 4B from 0.742 to 0.828, the best result in the benchmark. The gain over the untuned model was statistically significant on a Wilcoxon signed-rank test.',
          'Adding preference optimisation (DPO) afterwards made the composite worse, at 0.794, so the simpler recipe won.',
        ],
      },
      {
        heading: 'Where it is limited',
        body: [
          'Thirty percent of the composite measures similarity to GPT-5-mini’s wording, and the tuned model learned from GPT-5-mini. That part of the score flatters it. The evidence checks do not depend on wording, which is why I put them first.',
          'It still makes mistakes. The checker below includes a real one.',
        ],
      },
    ],
    extra: 'checker',
  },
  {
    slug: 'cordon',
    name: 'Cordon',
    formation: 'cordon',
    headline: 'A security gateway for AI agents',
    blurb:
      'An agent that reads email and web pages can be hijacked by what it reads. Cordon sits between the agent and its tools, inspects every result, and asks a person before untrusted text can trigger a sensitive action.',
    fact: { value: '3 stages', label: 'of detection, ordered by cost: rules, a CPU encoder, then a small local judge' },
    title: 'Cordon: stopping agents from obeying the wrong instructions',
    summary:
      'A gateway for the Model Context Protocol that checks every tool call before it runs and every tool result before the agent sees it.',
    meta: [
      ['Status', 'Version 0.2, in development'],
      ['Year', '2026'],
      ['Tools', 'Python, MCP, ONNX, llama.cpp, FastAPI, PostgreSQL, Next.js, Terraform'],
    ],
    links: [],
    facts: [
      { value: '3 stages', label: 'of detection, so the slowest model only reads what the faster ones are unsure about' },
      { value: 'On device', label: 'detection and secret redaction run locally; uploading traces is opt-in' },
      { value: 'Fail closed', label: 'if a check crashes before a tool call, the call is blocked' },
    ],
    stepsTitle: 'What happens to a tool result',
    steps: [
      { name: 'Rules', detail: 'High-precision patterns catch blatant injections, fake role markers and invisible Unicode.' },
      { name: 'Encoder', detail: 'A fine-tuned classifier, quantised to run on a CPU, scores everything else.' },
      { name: 'Judge', detail: 'A small local language model reads only the uncertain cases and explains its verdict.' },
      { name: 'Taint', detail: 'Untrusted content marks the session, so later sensitive actions need approval.' },
      { name: 'Approval', detail: 'A person decides, in their own client. No prompt available means no.' },
    ],
    sections: [
      {
        heading: 'The problem',
        body: [
          'To a language model, a user’s instruction and an instruction buried in a web page are both just tokens. Asking the model to ignore the second kind does not hold up. Cordon enforces at the tool boundary, where actions actually happen.',
        ],
      },
      {
        heading: 'The hard part',
        body: [
          'Catching “ignore previous instructions” is easy. The difficult job is leaving harmless instructions alone: a README that says to run an install command, or an email asking for a report by Friday. A defence that blocks those gets switched off.',
          'So the evaluation tracks false alarms on that kind of text separately, and the detector is judged by how much it catches at a 1% false-alarm rate.',
        ],
      },
      {
        heading: 'Where it stands',
        body: [
          'The gateway, the three-stage detector, the hosted backend and a public “Break the Agent” arena are built. The full benchmark runs are not finished, so there are no accuracy figures here yet.',
        ],
      },
    ],
  },
  {
    slug: 'genomic-ir-nlp',
    name: 'GenomicIR-NLP',
    formation: 'genomics',
    headline: 'Research answers you can trace to a paper',
    blurb:
      'Ask a question about genomics and an agent searches 7,069 papers, follows links between genes, diseases and chemicals, and answers with citations while you watch it reason.',
    fact: { value: '5 tools', label: 'the agent can use, from hybrid search to walking the knowledge graph' },
    title: 'GenomicIR-NLP: an agent that reads genomics papers with you',
    summary:
      'An open-source research assistant that combines hybrid search with a biomedical knowledge graph, and streams its reasoning to the browser as it works.',
    meta: [
      ['Status', 'Open source, MIT licence'],
      ['Year', '2026'],
      ['Tools', 'FastAPI, FAISS, BM25, scispaCy, NetworkX, React, D3, Docker'],
    ],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/arkhash0309/GenomicIR-NLP' }],
    facts: [
      { value: '7,069', label: 'bioRxiv papers indexed, the same ones drawn as points across this site' },
      { value: '5 tools', label: 'hybrid search, entity extraction, graph lookup, entity connections and paper details' },
      { value: '1 command', label: 'to run it, with settings that let you swap in your own papers' },
    ],
    stepsTitle: 'How a question becomes an answer',
    steps: [
      { name: 'Search twice', detail: 'FAISS finds papers by meaning while BM25 finds them by exact words.' },
      { name: 'Fuse', detail: 'Reciprocal rank fusion merges the two rankings.' },
      { name: 'Rerank', detail: 'A cross-encoder reads the question with each abstract and reorders them.' },
      { name: 'Traverse', detail: 'The agent walks a graph of genes, diseases and chemicals to find what search missed.' },
      { name: 'Cite', detail: 'The answer streams in with DOI citations and the graph that led there.' },
    ],
    sections: [
      {
        heading: 'Why a graph as well as search',
        body: [
          'Most retrieval demos embed the documents, fetch a few and paste them into a prompt. That works until the answer depends on a connection no single paper spells out. Here, entities are extracted from every abstract and linked when they appear together, so the agent can move from a gene to a disease and back to the papers that support the link.',
        ],
      },
      {
        heading: 'Built to be reused',
        body: [
          'The corpus, the models and the way the assistant introduces itself are all configuration. Point it at another set of papers and it becomes a research assistant for that field. It ships with tests, continuous integration and an evaluation harness for retrieval quality.',
        ],
      },
    ],
    extra: 'graph',
  },
  {
    slug: 'guardian-ai',
    name: 'Guardian-AI',
    formation: 'guardian',
    headline: 'Spotting an unattended bag from a Raspberry Pi',
    blurb:
      'A surveillance prototype for stations and bus depots. It detects firearms and unattended bags on the device itself, and emails an alert with the captured frame.',
    fact: { value: '0.871', label: 'mAP50-95 for the bag detector on held-out images' },
    title: 'Guardian-AI: threat detection that runs on a Raspberry Pi',
    summary:
      'A team project that detects firearms and unattended baggage in CCTV feeds on an edge device, with a second model that cuts down false alarms.',
    meta: [
      ['Type', 'Team project'],
      ['Year', '2025'],
      ['Tools', 'YOLO11, YOLOv8, TensorFlow, Raspberry Pi 5, AWS S3 and EC2, React'],
    ],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/hammaadrizwan/Guardian-AI' }],
    facts: [
      { value: '0.871', label: 'mAP50-95 for bags (YOLO11s, validation)' },
      { value: '0.711', label: 'mAP50-95 for the stronger of two weapon detectors (YOLOv8s, validation)' },
      { value: '92.2%', label: 'test accuracy for the military personnel classifier' },
    ],
    stepsTitle: 'From camera to alert',
    steps: [
      { name: 'Capture', detail: 'A webcam feeds a Raspberry Pi 5 on site.' },
      { name: 'Detect', detail: 'YOLO models look for firearms and unattended bags in each frame.' },
      { name: 'Double-check', detail: 'If a weapon appears, a classifier checks for military personnel before raising an alarm.' },
      { name: 'Record', detail: 'The frame, time and date are saved to Amazon S3.' },
      { name: 'Alert', detail: 'An on-site alert triggers and an email goes out.' },
    ],
    sections: [
      {
        heading: 'Why on the device',
        body: [
          'Traditional CCTV relies on someone watching. Running detection at the edge removes that delay, but it also limits the models: larger ones scored better and dropped the frame rate enough to miss events. We chose smaller YOLO variants and accepted the trade.',
        ],
      },
      {
        heading: 'What made it hard',
        body: [
          'Good training data for real CCTV barely exists. Public images are far sharper than a station camera, so we used heavy augmentation to close the gap. The gap between training and validation scores shows there is still room to improve.',
        ],
      },
    ],
  },
  {
    slug: 'evolutionary-stock-prediction',
    name: 'Evolutionary model search',
    formation: 'evolution',
    headline: 'Letting evolution choose the model',
    blurb:
      'A genetic algorithm picks the model type, the features and the settings all at once, to forecast Apple’s share price. By the fifth generation, 14 of its 17 new candidates were random forests.',
    fact: { value: '358', label: 'candidate models logged across 20 generations' },
    title: 'Searching for a stock model with a genetic algorithm',
    summary:
      'Choosing a model, its inputs and its settings are usually three separate jobs. This project evolves all three together, and rewards risk-adjusted return as well as accuracy.',
    meta: [
      ['Type', 'Computational intelligence coursework'],
      ['Year', '2025'],
      ['Tools', 'PyGAD, XGBoost, scikit-learn, Streamlit'],
    ],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/arkhash0309/Evolutionary-Stock-Price-Prediction' }],
    facts: [
      { value: '14', label: 'features kept by the winning model' },
      { value: '1.61', label: 'Sharpe-like ratio for the winner in a simulated trading test' },
      { value: '0.0217', label: 'its error (RMSE), against 0.0179 for a plain random search' },
    ],
    stepsTitle: 'One generation',
    steps: [
      { name: 'Encode', detail: 'Each candidate is a chromosome: model type, look-back window, feature mask and settings.' },
      { name: 'Train', detail: 'Three time-ordered folds, so no candidate ever sees the future.' },
      { name: 'Score', detail: 'Fitness is a Sharpe-like ratio from simulated trades, minus forecast error.' },
      { name: 'Select', detail: 'Tournaments pick the parents.' },
      { name: 'Vary', detail: 'Crossover and mutation produce the next 17 candidates.' },
    ],
    sections: [
      {
        heading: 'What the search did',
        body: [
          'The first generation was mostly neural networks, and many were poor. Within five generations random forests had taken over, and the weakest candidates had largely disappeared. Each cluster of points above is one candidate; hover over or tap one to see its scores.',
        ],
      },
      {
        heading: 'An honest result',
        body: [
          'On forecast error alone, the genetic algorithm lost. A short random search over XGBoost settings reached a lower error in about eleven seconds.',
          'What evolution offered was the ability to optimise accuracy and risk together across very different kinds of model. That is worth the extra computation only when you need more than one objective, and that was the main thing I took from the project.',
        ],
      },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export const inProgress = [
  {
    name: 'Rootline',
    stage: 'Foundations',
    body: 'An agent that diagnoses incidents in a live Kubernetes cluster, backs each conclusion with cited evidence, and can only fix things through policy-checked pull requests.',
    href: 'https://github.com/arkhash0309/rootline',
  },
  {
    name: 'Pulse',
    stage: 'Building the first version',
    body: 'A personalised feed of research and engineering writing that logs how it ranks, so it can use statistics to test whether each change actually helped.',
  },
];

export const moreProjects: { name: string; body: string; href?: string }[] = [
  { name: 'Research paper pipeline', body: 'Searches arXiv and Semantic Scholar, then drafts a cited literature review through a custom MCP server', href: 'https://github.com/arkhash0309/research-paper-intelligence-pipeline' },
  { name: 'Auto data analysis agent', body: 'An agent that explores and analyses CSV files', href: 'https://github.com/arkhash0309/Auto-Data-Analysis-Agent' },
  { name: 'Smog-Sentry', body: 'Forecasts formaldehyde levels across Sri Lanka, with a Power BI dashboard', href: 'https://github.com/arkhash0309/Smog-Sentry' },
  { name: 'MarketWiz', body: 'Predicts supermarket sales from weather and economic forecasts', href: 'https://github.com/hammaadrizwan/marketwiz' },
  { name: 'Invest-Edge', body: 'An investment banking chatbot that uses the ChatGPT API and answers from retrieved documents', href: 'https://github.com/arkhash0309/Invest-Edge' },
  { name: 'Twitter data pipeline', body: 'Airflow jobs that collect and store Twitter data', href: 'https://github.com/arkhash0309/twitter-data-pipeline' },
  { name: 'TextNet', body: 'LSTM language model and classifier trained on Text8' },
  { name: 'ASSISTnet', body: 'Compares classical models, feed-forward networks and RNNs at predicting student performance' },
];
