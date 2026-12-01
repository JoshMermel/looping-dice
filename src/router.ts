export type Route =
  | { view: 'home' }
  | { view: 'level'; id: string }
  | { view: 'infinity' }
  | { view: 'infinity-play'; encodedParams: string; seed?: string }
  | { view: 'about' }
  | { view: 'invalid'; fallback: 'home' | 'infinity'; message: string };

function safeDecodeURIComponent(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

export function parseHash(hash: string): Route {
  const cleaned = hash.replace(/^#\/?/, '');
  if (!cleaned) {
    return { view: 'home' };
  }

  const [pathPart, queryPart] = cleaned.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const query = new URLSearchParams(queryPart ?? '');

  if (segments.length === 0) {
    return { view: 'home' };
  }

  if (segments[0] === 'level') {
    if (!segments[1]) {
      return { view: 'invalid', fallback: 'home', message: 'Invalid level link' };
    }
    const id = safeDecodeURIComponent(segments[1]);
    return id
      ? { view: 'level', id }
      : { view: 'invalid', fallback: 'home', message: 'Invalid level link' };
  }
  if (segments[0] === 'infinity') {
    if (segments.length === 1) {
      return { view: 'infinity' };
    }
    if (segments[1] === 'play' && segments[2]) {
      const encodedParams = safeDecodeURIComponent(segments[2]);
      if (!encodedParams) {
        return { view: 'invalid', fallback: 'infinity', message: 'Invalid Infinity link' };
      }
      const rawSeed = query.get('seed')?.trim();
      return {
        view: 'infinity-play',
        encodedParams,
        seed: rawSeed || undefined,
      };
    }
    return { view: 'invalid', fallback: 'infinity', message: 'Invalid Infinity link' };
  }
  if (segments[0] === 'about') {
    return { view: 'about' };
  }

  return { view: 'invalid', fallback: 'home', message: 'Page not found' };
}

export function routeToHash(route: Route): string {
  switch (route.view) {
    case 'home':
      return '#/';
    case 'level':
      return `#/level/${encodeURIComponent(route.id)}`;
    case 'infinity':
      return '#/infinity';
    case 'infinity-play': {
      const qs = new URLSearchParams();
      if (route.seed) qs.set('seed', route.seed);
      const q = qs.toString();
      return `#/infinity/play/${encodeURIComponent(route.encodedParams)}${q ? `?${q}` : ''}`;
    }
    case 'about':
      return '#/about';
    case 'invalid':
      return route.fallback === 'infinity' ? '#/infinity' : '#/';
  }
}

export function navigate(route: Route, replace = false): void {
  const target = routeToHash(route);
  if (window.location.hash === target) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  if (replace) {
    // The entry behind this one is unchanged, so keep what we know about it.
    window.history.replaceState(window.history.state, '', target);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    // Remember which screen this entry was opened from, for goBack() and returnTo().
    const from = routeToHash(parseHash(window.location.hash));
    window.location.hash = target;
    window.history.replaceState({ from }, '');
  }
}

/**
 * For the app's own back buttons: steps back to the screen this one was opened from, so the
 * browser's Back never reopens a screen the player just left. A screen reached directly by
 * its link has nothing of ours behind it, so it is swapped for `fallback`.
 */
export function goBack(fallback: Route): void {
  if (window.history.state?.from) {
    window.history.back();
  } else {
    navigate(fallback, true);
  }
}

/** Like goBack, but for buttons that name their destination: always ends up on `route`. */
export function returnTo(route: Route): void {
  if (window.history.state?.from === routeToHash(route)) {
    window.history.back();
  } else {
    navigate(route, true);
  }
}
