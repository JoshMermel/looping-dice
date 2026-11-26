export type Route =
  | { view: 'home' }
  | { view: 'level'; id: string }
  | { view: 'infinity' }
  | { view: 'infinity-play'; encodedParams: string; seed?: string }
  | { view: 'about' };

export function parseHash(hash: string): Route {
  const cleaned = hash.replace(/^#\/?/, '');
  if (!cleaned) {
    return { view: 'home' };
  }

  const [pathPart, queryPart] = cleaned.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const query = new URLSearchParams(queryPart ?? '');

  if (segments[0] === 'level' && segments[1]) {
    return { view: 'level', id: decodeURIComponent(segments[1]) };
  }
  if (segments[0] === 'infinity' && segments[1] === 'play' && segments[2]) {
    const rawSeed = query.get('seed')?.trim();
    return {
      view: 'infinity-play',
      encodedParams: decodeURIComponent(segments[2]),
      seed: rawSeed || undefined,
    };
  }
  if (segments[0] === 'infinity') {
    return { view: 'infinity' };
  }
  if (segments[0] === 'about') {
    return { view: 'about' };
  }

  return { view: 'home' };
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
  }
}

export function navigate(route: Route, replace = false): void {
  const target = routeToHash(route);
  if (window.location.hash === target) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  if (replace) {
    window.history.replaceState(null, '', target);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = target;
  }
}
