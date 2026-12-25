/**
 * Composite explanation quality, 0 to 1, against GPT-5-mini reference explanations.
 * Source: Structured_ESG_Explanation_Generation/Evaluation/benchmarking_results.csv
 */
export type BenchRow = { name: string; note?: string; score: number; direction: number; tuned?: boolean };

export const benchmark: BenchRow[] = [
  { name: 'Qwen3 4B, fine-tuned', score: 0.828, direction: 0.977, tuned: true },
  { name: 'Qwen3 4B, tuned + DPO', score: 0.794, direction: 0.98, tuned: true },
  { name: 'Hermes 2 Pro 7B', score: 0.76, direction: 0.857 },
  { name: 'Qwen 2.5 32B', score: 0.757, direction: 0.967 },
  { name: 'Qwen 2.5 7B', score: 0.745, direction: 0.859 },
  { name: 'Gemma 2 9B', score: 0.743, direction: 0.907 },
  { name: 'Qwen3 4B, untuned', score: 0.742, direction: 0.95 },
  { name: 'Mistral Nemo 12B', score: 0.726, direction: 0.828 },
  { name: 'Gemma 3 4B', score: 0.725, direction: 0.917 },
  { name: 'Granite 3.1 8B', score: 0.722, direction: 0.778 },
  { name: 'Yi 1.5 9B', score: 0.486, direction: 0 },
];
