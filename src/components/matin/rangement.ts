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

/** La place libre la plus proche. */
function proche(plateau: Plateau, id: string, vise: Place): Place | null {
  let mieux: Place | null = null;
  let distance = Infinity;
  for (let y = 0; y < RANGEES; y++) for (let x = 0; x < COLONNES; x++) {
    const d = Math.hypot(x - vise.x, y - vise.y);
    if (d < distance && libre(plateau, id, { x, y, t: vise.t })) { distance = d; mieux = { x, y, t: vise.t }; }
  }
  return mieux;
}

/** Pose un aliment là où est le doigt. Ceux qui y étaient se poussent, en petit s'il le faut. */
export function deposer(plateau: Plateau, id: string, vise: Place): Plateau | null {
  for (const t of vise.t > 1 ? [vise.t, 1] : [1]) {
    // Le doigt vise le milieu de l'aliment, en grand comme en petit.
    const decale = (vise.t - t) / 2;
    const borner = (v: number, max: number) => Math.max(0, Math.min(max - t, Math.round(v + decale)));
    const place = { x: borner(vise.x, COLONNES), y: borner(vise.y, RANGEES), t };
    const suite: Plateau = { [id]: place };
    const autres = Object.entries(plateau).filter(([a]) => a !== id);
    const pousses = autres.filter(([a, p]) => !libre(suite, a, p));
    for (const [a, p] of autres) if (!pousses.some(([b]) => b === a)) suite[a] = p;
    const ranges = pousses.every(([a, p]) => {
      const ailleurs = proche(suite, a, p) ?? (p.t > 1 ? proche(suite, a, { ...p, t: 1 }) : null);
      if (ailleurs) suite[a] = ailleurs;
      return !!ailleurs;
    });
    if (ranges) return suite;
  }
  return null;
}

/** Garde les places déjà prises, retire ce qui n'est plus choisi, range ce qui est nouveau. */
export function accorder(plateau: Plateau, choisis: string[]): Plateau {
  const suite: Plateau = {};
  for (const id of choisis) if (plateau[id]) suite[id] = plateau[id];
  for (const id of choisis) if (!suite[id]) { const p = premiere(suite, id); if (p) suite[id] = p; }
  return suite;
}
