// Colours are mixed in OKLCH, where the same number for lightness looks equally light for every colour.
export function lch(l, c, h) {
  const a = Math.cos(h * Math.PI / 180), b = Math.sin(h * Math.PI / 180);
  for (; ; c *= 0.92) {   // too strong for a screen? Take some strength away, keep the hue.
    const L = (l + 0.3963377774 * a * c + 0.2158037573 * b * c) ** 3, M = (l - 0.1055613458 * a * c - 0.0638541728 * b * c) ** 3, S = (l - 0.0894841775 * a * c - 1.291485548 * b * c) ** 3;
    const rgb = [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S];
    if (c < 0.004 || rgb.every(v => v > -0.002 && v < 1.002))
      return '#' + rgb.map(v => Math.round(1e-5 + 255 * Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))).toString(16).padStart(2, '0')).join('');
  }
}

// language: [hue, strength, lightness]. Add yours here. The hues are chosen by eye so that neighbours in a drawer differ.
export const LANGUAGES = {
  Python: [250, 0.13, 0.54], JavaScript: [90, 0.155, 0.67], TypeScript: [262, 0.17, 0.52], Rust: [42, 0.13, 0.52], Go: [212, 0.12, 0.64], Ruby: [20, 0.18, 0.46],
  C: [243, 0.075, 0.50], 'C++': [356, 0.16, 0.56], 'C#': [148, 0.15, 0.50], Java: [62, 0.13, 0.60], Swift: [38, 0.18, 0.64], Kotlin: [300, 0.18, 0.55], 'Objective-C': [255, 0.10, 0.62],
  HTML: [33, 0.19, 0.58], CSS: [305, 0.14, 0.44], SCSS: [350, 0.14, 0.62], Vue: [160, 0.13, 0.62], Svelte: [32, 0.20, 0.60], Shell: [132, 0.17, 0.62], PHP: [282, 0.09, 0.54], Lua: [270, 0.17, 0.40],
  'Jupyter Notebook': [52, 0.17, 0.66], R: [252, 0.15, 0.55], Dart: [200, 0.12, 0.60], Elixir: [310, 0.10, 0.44], Haskell: [295, 0.09, 0.46], Scala: [24, 0.17, 0.50], Zig: [72, 0.15, 0.70], Perl: [225, 0.07, 0.42],
  'Vim Script': [150, 0.15, 0.48], 'Emacs Lisp': [325, 0.12, 0.44], Makefile: [135, 0.13, 0.40], Dockerfile: [235, 0.08, 0.45], Assembly: [75, 0.08, 0.42], TeX: [128, 0.10, 0.38], Fortran: [310, 0.10, 0.40], MATLAB: [45, 0.16, 0.56],
  Julia: [318, 0.13, 0.55], Clojure: [15, 0.17, 0.55], CoffeeScript: [65, 0.08, 0.36], Nix: [240, 0.09, 0.66], OCaml: [68, 0.16, 0.66], Erlang: [8, 0.17, 0.46], PowerShell: [240, 0.13, 0.36],
};

const words = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

/** Same text, same numbers, on every computer. */
export function dice(text) {
  let s = words(text);
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** The second colour lies on the same side of the language colour for every repo of that language, and never more than this far away (in degrees). */
export const FAR = 62;
const side = language => words(language) % 2 ? 1 : -1;

/** The colours of one beetle: tone(lightness change, strength factor, step towards the second colour). The language gives the first colour, stars push the second one further away. */
export function toneOf(language, rnd, shine, fade) {
  const [h, c, l] = language ? LANGUAGES[language] || [words(language) % 360, 0.13, 0.55] : [30 + 85 * rnd(), 0.055 + 0.035 * rnd(), 0.4 + 0.24 * rnd()];   // no language: bark, bronze, straw
  const turn = 20 + 24 * shine + 16 * rnd(), way = language ? side(language) : rnd() < 0.5 ? -1 : 1, h0 = h + (rnd() - 0.5) * 12, dl = (rnd() - 0.5) * 0.15;
  return (dL = 0, k = 1, s = 0) => lch(Math.min(0.97, Math.max(0.08, l + dl + dL + 0.02 * fade)), Math.max(c, 0.02) * k * (1 - 0.42 * fade), h0 + way * Math.min(FAR, turn * s));
}
