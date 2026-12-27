/** Le plateau : 7 cases sur 5. Chaque aliment prend 2 × 2 cases, ou une seule quand il n'y a plus de place. */
export const COLONNES = 7;
export const RANGEES = 5;
export interface Place { x: number; y: number; t: number }
export type Plateau = Record<string, Place>;

function libre(plateau: Plateau, sauf: string, { x, y, t }: Place) {
  if (x < 0 || y < 0 || x + t > COLONNES || y + t > RANGEES) return false;
  return Object.entries(plateau).every(([id, p]) => id === sauf || x >= p.x + p.t || p.x >= x + t || y >= p.y + p.t || p.y >= y + t);
}

/** La première place libre, en grand si possible. */
export function premiere(plateau: Plateau, id: string): Place | null {
  for (const t of [2, 1]) for (let y = 0; y < RANGEES; y++) for (let x = 0; x < COLONNES; x++) if (libre(plateau, id, { x, y, t })) return { x, y, t };
  return null;
}

/** La place libre la plus proche du doigt, pas trop loin. */
export function proche(plateau: Plateau, id: string, vise: Place): Place | null {
  let mieux: Place | null = null;
  let distance = 2.4;
  for (let y = 0; y < RANGEES; y++) for (let x = 0; x < COLONNES; x++) {
    const d = Math.hypot(x - vise.x, y - vise.y);
    if (d < distance && libre(plateau, id, { x, y, t: vise.t })) { distance = d; mieux = { x, y, t: vise.t }; }
  }
  return mieux;
}

/** Garde les places déjà prises, retire ce qui n'est plus choisi, range ce qui est nouveau. */
export function accorder(plateau: Plateau, choisis: string[]): Plateau {
  const suite: Plateau = {};
  for (const id of choisis) if (plateau[id]) suite[id] = plateau[id];
  for (const id of choisis) if (!suite[id]) { const p = premiere(suite, id); if (p) suite[id] = p; }
  return suite;
}
