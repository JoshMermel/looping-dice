import { describe, expect, it } from 'vitest';
import { parseHash, routeToHash } from './router';

describe('router', () => {
  it('parses standard routes cleanly', () => {
    expect(parseHash('')).toEqual({ view: 'home' });
    expect(parseHash('#/')).toEqual({ view: 'home' });
    expect(parseHash('#/about')).toEqual({ view: 'about' });
    expect(parseHash('#/infinity')).toEqual({ view: 'infinity' });
    expect(parseHash('#/level/LS2')).toEqual({ view: 'level', id: 'LS2' });
    expect(
      parseHash('#/infinity/play/4%2C4%2CBICOLOR%2CWIDE%2CWIDE%2C1%2C1%2Cnull%2Cnull%2Cnull?seed=abc123'),
    ).toEqual({
      view: 'infinity-play',
      encodedParams: '4,4,BICOLOR,WIDE,WIDE,1,1,null,null,null',
      seed: 'abc123',
    });
  });

  it('handles malformed percent-encoding without throwing URIError', () => {
    expect(() => parseHash('#/level/%')).not.toThrow();
    expect(parseHash('#/level/%')).toEqual({ view: 'home' });

    expect(() => parseHash('#/infinity/play/%E0%A4%A')).not.toThrow();
    expect(parseHash('#/infinity/play/%E0%A4%A')).toEqual({ view: 'infinity' });
  });

  it('round-trips routeToHash and parseHash', () => {
    const routes = [
      { view: 'home' as const },
      { view: 'about' as const },
      { view: 'infinity' as const },
      { view: 'level' as const, id: 'LS2' },
      {
        view: 'infinity-play' as const,
        encodedParams: '3,3,SPECKLED,GEAR,GEAR,null,null,null,null,null',
        seed: 's42',
      },
    ];
    for (const r of routes) {
      expect(parseHash(routeToHash(r))).toEqual(r);
    }
  });
});
