/**
 * Local SVG illustrations for products, generated as data URIs so the app
 * works offline and every image is consistent. Swap Product.image for real
 * photos (or CDN URLs) whenever they're ready.
 */

const W = 400;
const H = 300;

const svg = (body: string, bg: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${body}</svg>`;

export const toDataUri = (s: string) => `data:image/svg+xml;utf8,${encodeURIComponent(s)}`;

/** Slightly wobbly circle so cookies look hand-made. */
function blobPoints(cx: number, cy: number, r: number, a = 4, b = 2): string {
  const pts: string[] = [];
  for (let i = 0; i < 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    const rr = r + a * Math.sin(5 * t) + b * Math.sin(11 * t + 1);
    pts.push(`${(cx + rr * Math.cos(t)).toFixed(1)},${(cy + rr * Math.sin(t)).toFixed(1)}`);
  }
  return pts.join(' ');
}

const CHIPS: [number, number, number][] = [
  [160, 110, 0], [222, 98, 30], [258, 140, 60], [198, 152, 15], [138, 162, 45],
  [232, 196, 75], [172, 206, 20], [266, 182, 50], [205, 120, 80], [150, 132, 10], [210, 228, 35],
];

export interface CookieArt {
  bg: string;
  base: string;
  edge: string;
  chip: string;
  extra?: 'crinkle' | 'drizzle' | 'nuts' | 'stuffed' | 'oats';
  accent?: string;
}

export function cookieArt(o: CookieArt): string {
  const shape = blobPoints(200, 150, 100);
  let body = `<ellipse cx="200" cy="262" rx="120" ry="14" fill="#3E2723" opacity="0.08"/>`;
  body += `<defs><clipPath id="c"><polygon points="${shape}"/></clipPath></defs>`;
  body += `<polygon points="${shape}" fill="${o.edge}"/>`;
  body += `<polygon points="${blobPoints(200, 148, 90, 3, 2)}" fill="${o.base}"/>`;

  if (o.extra === 'stuffed') {
    body += `<g clip-path="url(#c)"><circle cx="282" cy="86" r="50" fill="${o.accent}"/></g>`;
  }
  if (o.extra === 'crinkle') {
    const cracks: [number, number, number, number, number][] = [
      [165, 115, 26, 10, -20], [235, 110, 22, 9, 25], [150, 175, 24, 9, 15], [215, 160, 28, 11, -10],
      [255, 190, 20, 8, 40], [190, 215, 22, 8, -30], [200, 95, 14, 6, 5],
    ];
    body += cracks
      .map(([x, y, rx, ry, r]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#FFFDF8" opacity="0.92" transform="rotate(${r} ${x} ${y})"/>`)
      .join('');
  }
  CHIPS.forEach(([x, y, r], i) => {
    if (o.extra === 'crinkle' && i % 2) return;
    if (o.extra === 'nuts' || o.extra === 'oats') {
      if (i % 2 === 0) {
        body += `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="${o.accent}" transform="rotate(${r} ${x} ${y})"/>`;
        return;
      }
    }
    body += `<rect x="${x - 8}" y="${y - 7}" width="16" height="14" rx="5" fill="${o.chip}" transform="rotate(${r} ${x} ${y})"/>`;
  });
  if (o.extra === 'drizzle') {
    body += `<g clip-path="url(#c)" fill="none" stroke="${o.accent}" stroke-width="5" stroke-linecap="round">
      <path d="M90 120 C 140 90, 170 150, 215 115 S 280 100, 320 130"/>
      <path d="M85 175 C 135 150, 175 205, 220 170 S 285 160, 320 190"/></g>`;
  }
  if (o.extra === 'stuffed') {
    body += `<circle cx="296" cy="74" r="44" fill="${o.bg}"/>`;
  }
  body += `<ellipse cx="160" cy="105" rx="42" ry="20" fill="#FFFFFF" opacity="0.14" transform="rotate(-25 160 105)"/>`;
  return toDataUri(svg(body, o.bg));
}

export function biscottiArt(o: { bg: string; base: string; crumb: string; nut: string }): string {
  let body = `<ellipse cx="200" cy="262" rx="140" ry="14" fill="#3E2723" opacity="0.08"/>`;
  [120, 200, 280].forEach((x, i) => {
    const rot = -14 + i * 4;
    body += `<g transform="rotate(${rot} ${x} 150)">
      <rect x="${x - 34}" y="55" width="68" height="190" rx="16" fill="${o.base}"/>
      <rect x="${x - 26}" y="64" width="52" height="172" rx="12" fill="${o.crumb}"/>
      <ellipse cx="${x - 8}" cy="100" rx="9" ry="6" fill="${o.nut}"/>
      <ellipse cx="${x + 10}" cy="150" rx="9" ry="6" fill="${o.nut}"/>
      <ellipse cx="${x - 6}" cy="200" rx="9" ry="6" fill="${o.nut}"/>
    </g>`;
  });
  return toDataUri(svg(body, o.bg));
}

type Topping = 'cherries' | 'berries' | 'shavings' | 'rosettes' | 'cookie' | 'cubes' | 'pistachio' | 'crumbs';

export interface CakeArt {
  bg: string;
  sponge: string;
  frosting: string;
  layer?: string;
  drip?: string;
  crust?: string;
  topping: Topping;
  toppingColor: string;
}

/** y of the front edge of the top ellipse at x (center 200,120; rx 110; ry 24). */
const frontY = (x: number) => 120 + 24 * Math.sqrt(Math.max(0, 1 - ((x - 200) / 110) ** 2));

const RING: [number, number][] = Array.from({ length: 8 }, (_, i) => {
  const t = (i / 8) * Math.PI * 2 + 0.3;
  return [200 + 78 * Math.cos(t), 118 + 14 * Math.sin(t)];
});

function toppings(kind: Topping, c: string): string {
  const sorted = [...RING].sort((a, b) => a[1] - b[1]); // back to front
  switch (kind) {
    case 'cherries':
      return sorted
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#FFFDF8"/><path d="M${x} ${y - 14} q 6 -14 14 -16" stroke="#5B7F3A" stroke-width="2.5" fill="none"/><circle cx="${x}" cy="${y - 12}" r="9" fill="${c}"/><circle cx="${x - 3}" cy="${y - 15}" r="2.5" fill="#fff" opacity="0.6"/>`)
        .join('');
    case 'berries':
      return [...sorted, [200, 118] as [number, number], [175, 122] as [number, number], [226, 114] as [number, number]]
        .map(([x, y]) => `<circle cx="${x}" cy="${y - 4}" r="8" fill="${c}"/><circle cx="${x - 2}" cy="${y - 7}" r="2" fill="#fff" opacity="0.5"/>`)
        .join('');
    case 'rosettes':
      return sorted.map(([x, y]) => `<circle cx="${x}" cy="${y - 4}" r="11" fill="${c}"/><circle cx="${x}" cy="${y - 7}" r="5" fill="#fff" opacity="0.5"/>`).join('');
    case 'cookie':
      return sorted
        .filter((_, i) => i % 2 === 0)
        .map(([x, y]) => `<g transform="rotate(-15 ${x} ${y - 14})"><ellipse cx="${x}" cy="${y - 14}" rx="9" ry="16" fill="${c}"/><ellipse cx="${x}" cy="${y - 14}" rx="6" ry="12" fill="none" stroke="#8A5323" stroke-width="1.5"/></g>`)
        .join('') + `<circle cx="200" cy="118" r="10" fill="#FFF4E0"/>`;
    case 'cubes':
      return [...sorted, [200, 118] as [number, number]]
        .map(([x, y], i) => `<rect x="${x - 8}" y="${y - 14}" width="16" height="16" rx="3" fill="${c}" transform="rotate(${i * 17} ${x} ${y - 6})"/>`)
        .join('');
    case 'pistachio':
      return (
        sorted.map(([x, y], i) => `<ellipse cx="${x}" cy="${y - 3}" rx="7" ry="4" fill="${c}" transform="rotate(${i * 30} ${x} ${y})"/>`).join('') +
        `<path d="M170 112 l12 6 M200 108 l-8 10 M226 118 l10 -4 M188 126 l14 2" stroke="#E8A33D" stroke-width="2" stroke-linecap="round"/>`
      );
    case 'shavings':
      return Array.from({ length: 16 }, (_, i) => {
        const t = i * 2.4;
        const r = 20 + (i * 37) % 70;
        const x = 200 + r * Math.cos(t);
        const y = 120 + (r / 110) * 20 * Math.sin(t);
        return `<rect x="${x - 6}" y="${y - 2}" width="12" height="4" rx="2" fill="${c}" transform="rotate(${i * 23} ${x} ${y})"/>`;
      }).join('');
    case 'crumbs':
      return (
        Array.from({ length: 22 }, (_, i) => {
          const t = i * 2.1;
          const r = 10 + (i * 29) % 90;
          return `<circle cx="${200 + r * Math.cos(t)}" cy="${120 + (r / 110) * 20 * Math.sin(t)}" r="3.5" fill="${c}"/>`;
        }).join('') + `<circle cx="200" cy="116" r="12" fill="#FFFDF8"/>`
      );
  }
}

export function cakeArt(o: CakeArt): string {
  let body = `<ellipse cx="200" cy="252" rx="150" ry="24" fill="#3E2723" opacity="0.06"/>`;
  body += `<ellipse cx="200" cy="246" rx="146" ry="24" fill="#FFFFFF" stroke="#E9DCCB" stroke-width="2"/>`;
  body += `<path d="M90 120 L90 230 A110 22 0 0 0 310 230 L310 120 Z" fill="${o.sponge}"/>`;
  if (o.crust) body += `<path d="M90 208 A110 22 0 0 0 310 208 L310 230 A110 22 0 0 1 90 230 Z" fill="${o.crust}"/>`;
  if (o.layer) {
    body += `<path d="M90 162 A110 22 0 0 0 310 162 L310 172 A110 22 0 0 1 90 172 Z" fill="${o.layer}"/>`;
    if (!o.crust) body += `<path d="M90 198 A110 22 0 0 0 310 198 L310 208 A110 22 0 0 1 90 208 Z" fill="${o.layer}"/>`;
  }
  body += `<path d="M104 128 L104 222" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity="0.12"/>`;
  if (o.drip) {
    body += `<path d="M90 120 A110 24 0 0 0 310 120 L310 132 A110 24 0 0 1 90 132 Z" fill="${o.drip}"/>`;
    const drips: [number, number][] = [[104, 20], [128, 34], [154, 18], [180, 42], [206, 26], [232, 36], [258, 20], [284, 30], [302, 16]];
    body += drips
      .map(([x, len]) => `<rect x="${x - 7}" y="${frontY(x) - 4}" width="14" height="${len}" rx="7" fill="${o.drip}"/>`)
      .join('');
  }
  body += `<ellipse cx="200" cy="120" rx="110" ry="24" fill="${o.drip && o.topping === 'shavings' ? o.drip : o.frosting}"/>`;
  body += toppings(o.topping, o.toppingColor);
  return toDataUri(svg(body, o.bg));
}
