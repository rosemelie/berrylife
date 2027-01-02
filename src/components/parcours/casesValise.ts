/** La valise : 8 cases de large, 5 de haut. Chaque pièce garde sa forme, comme dans Tetris. */
export const COLONNES = 8;
export const RANGEES = 5;
export type Case = [number, number];
/** Où est rangée chaque pièce, par son rang. */
export type Rangement = Record<number, Case>;

export const FORMES: Case[][] = ['00 10 11 21', '00 10 01 11', '00 10 20 01', '00 10 20 01 11', '00 10 20 11', '00 10 01 11 21', '00 10 20 30', '00 10 20 01 11 21', '00 10 01 11']
  .map(f => f.split(' ').map(a => [Number(a[0]), Number(a[1])] as Case));

export const occupees = (m: Rangement, sauf?: number) => {
  const s = new Set<number>();
  Object.entries(m).forEach(([i, [x, y]]) => { if (Number(i) !== sauf) FORMES[Number(i)].forEach(([a, b]) => s.add(x + a + COLONNES * (y + b))); });
  return s;
};
const tient = (i: number, x: number, y: number, s: Set<number>) =>
  FORMES[i].every(([a, b]) => x + a >= 0 && x + a < COLONNES && y + b >= 0 && y + b < RANGEES && !s.has(x + a + COLONNES * (y + b)));

/** La place libre la plus proche du doigt, ou la première. */
export function presDe(i: number, s: Set<number>, vise?: Case | null): Case | null {
  let mieux: Case | null = null;
  let d = Infinity;
  for (let y = 0; y < RANGEES; y++) for (let x = 0; x < COLONNES; x++) if (tient(i, x, y, s)) {
    const e = vise ? Math.hypot(x - vise[0], y - vise[1]) : x + y * COLONNES;
    if (e < d) { d = e; mieux = [x, y]; }
  }
  return mieux;
}

/** Tout ranger autrement, pour que ça rentre. */
export function toutRanger(ids: number[], fixe: Rangement): Rangement | null {
  const l = [...ids].sort((a, b) => FORMES[b].length - FORMES[a].length || a - b);
  const m = { ...fixe };
  let n = 0;
  const essai = (k: number): boolean => {
    if (k === l.length) return true;
    if (++n > 60000) return false;
    const s = occupees(m);
    for (let y = 0; y < RANGEES; y++) for (let x = 0; x < COLONNES; x++) if (tient(l[k], x, y, s)) {
      m[l[k]] = [x, y];
      if (essai(k + 1)) return true;
      delete m[l[k]];
    }
    return false;
  };
  return essai(0) ? m : null;
}

const LOIN = 2.3;
/** Où irait la pièce lâchée ici, et si elle doit pousser les autres. */
export function viser(i: number, m: Rangement, vise: Case | null): { ou: Case | null; pousse: boolean } {
  const ou = presDe(i, occupees(m, i), vise);
  if (ou && (!vise || Math.hypot(ou[0] - vise[0], ou[1] - vise[1]) <= LOIN)) return { ou, pousse: false };
  return { ou: presDe(i, new Set(), vise), pousse: true };
}

/** Range la pièce. Si ça coince, les autres se poussent. */
export function rangerPiece(i: number, avant: Rangement, vise: Case | null): { m: Rangement; pousse: boolean } {
  const m = { ...avant };
  delete m[i];
  const { ou, pousse } = viser(i, m, vise);
  if (ou && !pousse) return { m: { ...m, [i]: ou }, pousse };
  const autres = Object.keys(m).map(Number);
  const n = (ou && toutRanger(autres, { [i]: ou })) || toutRanger([...autres, i], {});
  return { m: n ?? avant, pousse: true };
}
