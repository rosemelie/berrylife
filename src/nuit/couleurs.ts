import { StyleSheet } from 'react-native';

/** Les couleurs de la nuit : des violets à la place des blancs, des roses pâles et du brun. */
export const NUIT = {
  page: '#3D2A63',
  degrade: ['#2E2860', '#4A2F6E', '#6A3A6C'] as const,
  carte: '#604284',
  creux: '#42306E',
  bord: '#67559A',
  ombre: '#241B3A',
  texte: '#F1F7FB',
  accent: '#FFA3C4',
};

const NOMMEES: Record<string, string> = { white: '#ffffff', black: '#000000' };

function lire(couleur: unknown): [number, number, number, number] | null {
  if (typeof couleur !== 'string') return null;
  const c = NOMMEES[couleur] ?? couleur;
  let m = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (m) {
    const h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
  }
  m = c.match(/^rgba?\(([^)]+)\)$/);
  if (!m) return null;
  const [r, g, b, a = 1] = m[1].split(',').map(Number);
  return [r, g, b, a];
}

const clarte = ([r, g, b]: number[]) => (Math.max(r, g, b) + Math.min(r, g, b)) / 510;
const vivacite = ([r, g, b]: number[]) => (Math.max(r, g, b) - Math.min(r, g, b)) / 255;

function fond(couleur: unknown) {
  const c = lire(couleur);
  if (!c || vivacite(c) >= 0.3 || clarte(c) <= 0.72) return null;
  const hex = clarte(c) > 0.95 ? NUIT.carte : NUIT.creux;
  const [r, g, b] = lire(hex)!;
  return `rgba(${r},${g},${b},${c[3]})`;
}

function texte(couleur: unknown) {
  const c = lire(couleur);
  if (!c) return null;
  if (c[0] > 100 && c[0] > c[1] * 2.2) return NUIT.accent;
  return clarte(c) < 0.45 && c[2] < 200 ? NUIT.texte : null;
}

const BORDS = ['borderColor', 'borderTopColor', 'borderBottomColor', 'borderLeftColor', 'borderRightColor'] as const;

/** Le même style, de nuit. Ce qui est vif (boutons rouges, bonbons) ne change pas. */
export function teinter(style: unknown): any {
  const s = StyleSheet.flatten(style as any) as Record<string, unknown> | undefined;
  if (!s) return style;
  const nuit: Record<string, unknown> = {};
  const f = fond(s.backgroundColor);
  if (f) {
    nuit.backgroundColor = f;
    if (s.shadowColor) nuit.shadowColor = NUIT.ombre;
  }
  const t = texte(s.color);
  if (t) nuit.color = t;
  for (const bord of BORDS) {
    const c = lire(s[bord]);
    if (c && clarte(c) > 0.7) nuit[bord] = NUIT.bord;
  }
  return Object.keys(nuit).length ? [style, nuit] : style;
}
