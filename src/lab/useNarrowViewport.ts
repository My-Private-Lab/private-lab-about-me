import { useEffect, useState } from 'react';

const NARROW_QUERY = '(max-width: 639px)';

function readMatches(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(NARROW_QUERY).matches;
}

/** Tracks compact mobile viewports so vector timelines switch to a legible mobile viewBox. */
export function useNarrowViewport(): boolean {
  const [narrow, setNarrow] = useState<boolean>(readMatches);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const media = window.matchMedia(NARROW_QUERY);
    setNarrow(media.matches);
    const onChange = (event: MediaQueryListEvent) => setNarrow(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return narrow;
}