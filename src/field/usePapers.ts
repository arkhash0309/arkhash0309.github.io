import { useEffect, useState } from 'react';
import { decodeMap, type PaperMap } from './formations';

type Papers = { t: string[]; d: string[] };

let mapPromise: Promise<PaperMap> | null = null;
let papersPromise: Promise<Papers> | null = null;

export function loadMap() {
  return (mapPromise ??= fetch('/data/map.bin')
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('map.bin'))))
    .then(decodeMap)
    .catch((e) => {
      mapPromise = null;
      throw e;
    }));
}

/** Titles and DOIs, about 300 KB compressed, so only fetched when someone shows interest. */
export function loadPapers() {
  return (papersPromise ??= fetch('/data/papers.json')
    .then((r) => (r.ok ? (r.json() as Promise<Papers>) : Promise.reject(new Error('papers.json'))))
    .catch((e) => {
      papersPromise = null;
      throw e;
    }));
}

export function useMap() {
  const [map, setMap] = useState<PaperMap | null>(null);
  useEffect(() => {
    let live = true;
    loadMap().then((m) => live && setMap(m)).catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return map;
}
