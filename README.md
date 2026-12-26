# arkhash0309.github.io

My portfolio: https://arkhash0309.github.io

The picture running through the site is 7,069 points, one for each genomics paper in
[GenomicIR-NLP](https://github.com/arkhash0309/GenomicIR-NLP). As you scroll, the same points rearrange
into charts and scenes for each project.

## Run it

```bash
npm install
npm run dev
```

`npm run build` type-checks, builds, and writes a static HTML page for every route into `dist/`.
Pushing to `main` publishes to GitHub Pages.

## Change the content

| What | Where |
| --- | --- |
| Jobs, degree, certifications, awards, skills, links | `src/data/site.ts` |
| Case studies, work in progress, other projects | `src/data/projects.ts` |
| Résumé | Replace `public/resume.pdf`; remove it to hide the buttons |
| Colours, type, layout | `src/styles/main.css` |
| Point formations | `src/field/formations.ts` |
| Link preview image | `public/og.png` (1200 × 630) |

## Data behind the pictures

- `public/data/map.bin`: 2D positions of the papers, from a UMAP of their embeddings.
- `public/data/papers.json`: titles and DOIs, loaded only when someone searches or hovers.
- `src/data/benchmark.ts` and `explanations.json`: results and sample outputs from my dissertation.
- `src/data/ga.json`: the candidates logged by the genetic algorithm.
