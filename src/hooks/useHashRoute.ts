import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'trail'; chainId: string; start: number }
  | { name: 'learn'; chainId: string; word?: string }
  | { name: 'complete'; chainId: string }
  | { name: 'review' };

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function parseRoute(hash: string): Route {
  const clean = hash.replace(/^#/, '').replace(/^\/+/, '');
  const segments = clean.split('/').filter(Boolean);
  if (segments.length === 0) return { name: 'home' };

  if (segments[0] === 'trail' && segments[1])
    return {
      name: 'trail',
      chainId: decodeSegment(segments[1]),
      start: Number(segments[2] ?? -1),
    };
  if (segments[0] === 'review') return { name: 'review' };
  if (segments[0] === 'learn' && segments[1]) {
    return {
      name: 'learn',
      chainId: decodeSegment(segments[1]),
      word: segments[2] ? decodeSegment(segments[2]) : undefined,
    };
  }
  if (segments[0] === 'complete' && segments[1]) {
    return {
      name: 'complete',
      chainId: decodeSegment(segments[1]),
    };
  }
  return { name: 'home' };
}

export function navigate(path: string): void {
  if (window.location.hash === path) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  window.location.hash = path;
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() =>
    parseRoute(window.location.hash),
  );

  useEffect(() => {
    const handleChange = () => {
      setRoute(parseRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/');
    }
    window.addEventListener('hashchange', handleChange);
    return () => window.removeEventListener('hashchange', handleChange);
  }, []);

  return route;
}

export const paths = {
  home: '#/',
  trail: (id: string, start?: number) =>
    '#/trail/' +
    encodeURIComponent(id) +
    (start === undefined ? '' : '/' + start),
  review: '#/review',
  learn: (chainId: string) => `#/learn/${encodeURIComponent(chainId)}`,
  word: (chainId: string, word: string) =>
    `#/learn/${encodeURIComponent(chainId)}/${encodeURIComponent(word)}`,
  complete: (chainId: string) => `#/complete/${encodeURIComponent(chainId)}`,
};
