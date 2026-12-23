import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  // Standard PNG signature (8 bytes) + IHDR length/type (8 bytes) + width (4) + height (4)
  expect(buf.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

describe('site metadata, PWA icons, and pre-paint theme setup', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const viteConfig = fs.readFileSync(path.join(ROOT_DIR, 'vite.config.ts'), 'utf8');

  it('sets data-theme and theme-color inline in <head> before first paint', () => {
    const head = indexHtml.slice(0, indexHtml.indexOf('</head>'));
    expect(head).toContain("localStorage.getItem('loopingDice:theme')");
    expect(head).toContain('document.documentElement.dataset.theme');
    expect(head).toContain('meta[name="theme-color"]');
  });

  it('references existing public assets for icons and social preview cards', () => {
    expect(indexHtml).toContain('href="./icon.svg"');
    expect(indexHtml).toContain('sizes="180x180" href="./apple-touch-icon.png"');
    expect(indexHtml).toContain('property="og:image" content="https://joshmermelstein.com/looping-dice/og-image.png"');
    expect(indexHtml).toContain('name="twitter:image" content="https://joshmermelstein.com/looping-dice/og-image.png"');

    for (const rel of ['icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'og-image.png']) {
      expect(fs.existsSync(path.join(PUBLIC_DIR, rel)), `missing public/${rel}`).toBe(true);
    }

    expect(viteConfig).toContain("'apple-touch-icon.png'");
    expect(viteConfig).toContain("return 'campaign-data'");
  });

  it('ships PNG icons and og-image at their exact expected pixel dimensions', () => {
    expect(readPngDimensions(path.join(PUBLIC_DIR, 'og-image.png'))).toEqual({
      width: 1200,
      height: 630,
    });
    expect(readPngDimensions(path.join(PUBLIC_DIR, 'apple-touch-icon.png'))).toEqual({
      width: 180,
      height: 180,
    });
    expect(readPngDimensions(path.join(PUBLIC_DIR, 'icon-192.png'))).toEqual({
      width: 192,
      height: 192,
    });
    expect(readPngDimensions(path.join(PUBLIC_DIR, 'icon-512.png'))).toEqual({
      width: 512,
      height: 512,
    });
  });
});
