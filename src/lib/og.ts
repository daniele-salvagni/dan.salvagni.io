import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';

// Share images (Open Graph), 1200 × 630. Same palette and fonts as the site:
// mono for UI text, serif for the title, hairline rules, the grey duck.

const asset = (path: string) => readFileSync(join(process.cwd(), path));

const fonts = [
  { name: 'Serif', data: asset('src/assets/fonts/IBMPlexSerif-Regular.ttf'), weight: 400 },
  { name: 'Serif', data: asset('src/assets/fonts/IBMPlexSerif-SemiBold.ttf'), weight: 600 },
  { name: 'Mono', data: asset('src/assets/fonts/IBMPlexMono-Regular.ttf'), weight: 400 },
] as const;

const duck = `data:image/png;base64,${asset('public/duck.png').toString('base64')}`;

const color = { fg: '#1c1917', dim: '#78716c', faint: '#a8a29e', rule: '#e7e5e4' };

type Node = { type: string; props: Record<string, unknown> };
const el = (
  type: string,
  style: Record<string, unknown>,
  children?: unknown,
  props = {},
): Node => ({
  type,
  props: { style: { display: 'flex', ...style }, children, ...props },
});

interface OgImage {
  title: string;
  subtitle?: string;
  /** Small mono line at the bottom left, e.g. a date. */
  footer: string;
}

export async function renderOgImage({ title, subtitle, footer }: OgImage): Promise<Response> {
  const mono = { fontFamily: 'Mono', fontSize: 24, color: color.dim };

  const tree = el(
    'div',
    {
      flexDirection: 'column',
      // Satori sizes boxes without their padding, so subtract it: 1200 × 630 in total.
      width: 1200 - 72 * 2,
      height: 630 - 64 - 56,
      paddingTop: 64,
      paddingBottom: 56,
      paddingLeft: 72,
      paddingRight: 72,
      backgroundColor: '#ffffff',
    },
    [
      // Top bar: duck and domain, like the site header.
      el('div', {
        alignItems: 'center',
        gap: 20,
        paddingBottom: 28,
        borderBottom: `1px solid ${color.rule}`,
      }, [
        el('img', { filter: 'grayscale(100%)' }, undefined, { src: duck, width: 48, height: 48 }),
        el('div', mono, 'dsalvagni.com'),
      ]),
      // Title block, vertically centered in the remaining space.
      el('div', { flexDirection: 'column', justifyContent: 'center', flex: 1, gap: 20 }, [
        el(
          'div',
          {
            fontFamily: 'Serif',
            fontWeight: 600,
            fontSize: title.length > 60 ? 52 : 60,
            lineHeight: 1.2,
            color: color.fg,
          },
          title,
        ),
        subtitle
        && el(
          'div',
          { fontFamily: 'Serif', fontSize: 30, lineHeight: 1.4, color: color.dim },
          subtitle,
        ),
      ]),
      // Footer: hairline and a mono caption, like the site footer.
      el('div', {
        justifyContent: 'space-between',
        paddingTop: 28,
        borderTop: `1px solid ${color.rule}`,
      }, [
        el('div', mono, footer),
        el('div', { ...mono, color: color.faint }, 'human words, open code'),
      ]),
    ],
  );

  const svg = await satori(tree as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: fonts.map((font) => ({ ...font, style: 'normal' as const })),
  });
  const png = await sharp(Buffer.from(svg)).png().toBuffer();

  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
