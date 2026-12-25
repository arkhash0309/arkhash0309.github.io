import { getProject, projects } from './data/projects';
import { NAME } from './data/site';

export const routes = ['/', ...projects.map((p) => `/projects/${p.slug}/`)];

export function metaFor(path: string): { title: string; description: string } {
  const slug = path.match(/^\/projects\/([^/]+)/)?.[1];
  const p = slug ? getProject(slug) : undefined;
  if (p) return { title: `${p.title} | ${NAME}`, description: p.summary };
  if (path === '/') {
    return {
      title: `${NAME}, generative AI engineer`,
      description:
        'Software engineer in generative AI at AI3X, Colombo. Agents, retrieval and small language models, with the evidence that they work.',
    };
  }
  return { title: `Page not found | ${NAME}`, description: 'This page does not exist.' };
}
