/** Les bonbons se poussent et glissent un peu. Dans la boîte, vue du dessus, sans gravité. Dans le bocal, ils retombent. */
export interface Bonbon { x: number; y: number; vx: number; vy: number; angle: number; cible?: { x: number; y: number } }

/** Zone où ils se déplacent, dans le dessin de la boîte (336 × 254). */
export const ZONE = { x: 32, y: 34, l: 272, h: 178 };

const rayonPour = (nombre: number) => (nombre > 12 ? Math.sqrt(8475 / nombre) : 27);

const DEPART = [[72, 74], [148, 62], [234, 80], [100, 160], [186, 140], [264, 170]];
const AU_FOND = [[37, 160], [67, 162], [97, 160], [121, 158], [51, 133], [81, 135], [111, 133], [37, 108], [67, 109], [97, 107], [121, 108], [79, 83]];

/** L'endroit où sont les bonbons, dans les mesures de son dessin. */
export interface Monde {
  zone: { x: number; y: number; l: number; h: number };
  /** Arrondi des coins. Inutile s'il est plus petit qu'un bonbon. */
  coin: number;
  gravite: number;
  /** Distance pour attraper un bonbon. */
  prise: number;
  rayon: (nombre: number) => number;
  depart: (i: number) => number[];
}
/** La boîte de la page Quêtes, 336 × 254. Les premiers bonbons sont comme sur le modèle, les suivants au milieu. */
export const DANS_BOITE: Monde = {
  zone: ZONE, coin: 0, gravite: 0, prise: 44, rayon: rayonPour,
  depart: i => DEPART[i] ?? [168 + Math.cos(i * 2.4) * 60, 124 + Math.sin(i * 2.4) * 35],
};
/** Le bocal de l'accueil, 152 × 192. Douze bonbons au plus. */
export const DANS_BOCAL: Monde = {
  zone: { x: 13, y: 53, l: 126, h: 125 }, coin: 26, gravite: 0.07, prise: 24, rayon: () => 15, depart: i => AU_FOND[i % 12],
};

const SOUS_PAS = 4;
const VITESSE_MAX = 7;

/** Avance d'un soixantième de seconde. Renvoie le plus grand déplacement. `glisse` : faux sans animation. */
export function pas(liste: Bonbon[], r: number, glisse: boolean, monde: Monde) {
  const avant = liste.map(b => [b.x, b.y]);
  const frein = glisse ? 0.965 : 0;
  for (let z = 0; z < SOUS_PAS; z++) {
    for (const b of liste) {
      if (b.cible) {
        b.vx = (b.cible.x - b.x) * 0.12;
        b.vy = (b.cible.y - b.y) * 0.12;
        const v = Math.hypot(b.vx, b.vy);
        if (v > VITESSE_MAX) { b.vx *= VITESSE_MAX / v; b.vy *= VITESSE_MAX / v; }
      } else { b.vx *= frein; b.vy = b.vy * frein + monde.gravite; }
      b.x += b.vx;
      b.y += b.vy;
    }
    for (let n = 0; n < 4; n++) { ecarter(liste, r, monde.gravite > 0); retenir(liste, r, monde); }
  }
  return liste.reduce((max, b, i) => {
    b.angle += (b.x - avant[i][0]) * 0.9;
    return Math.max(max, Math.hypot(b.x - avant[i][0], b.y - avant[i][1]));
  }, 0);
}

/** Deux bonbons ne se chevauchent pas. Celui qu'on tient pousse plus fort. */
function ecarter(liste: Bonbon[], r: number, empiles: boolean) {
  for (let i = 0; i < liste.length; i++) {
    for (let j = i + 1; j < liste.length; j++) {
      const a = liste[i];
      const b = liste[j];
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      if (!dx && !dy) dx = 0.01;
      const d = Math.hypot(dx, dy);
      if (d >= 2 * r) continue;
      dx /= d; dy /= d;
      const trop = 2 * r - d;
      const part = a.cible ? 0.1 : b.cible ? 0.9 : 0.5;
      a.x -= dx * trop * part; a.y -= dy * trop * part;
      b.x += dx * trop * (1 - part); b.y += dy * trop * (1 - part);
      const v = (b.vx - a.vx) * dx + (b.vy - a.vy) * dy;
      if (v < 0) { const e = v * 0.55; a.vx += dx * e; a.vy += dy * e; b.vx -= dx * e; b.vy -= dy * e; }
      // Empilés, ils frottent : sans ça, le tas glisserait toujours un peu.
      if (empiles) for (const o of [a, b]) if (!o.cible) { o.vx *= 0.8; o.vy *= 0.8; }
    }
  }
}

/** Ils ne sortent jamais. */
function retenir(liste: Bonbon[], r: number, { zone: { x, y, l, h }, coin }: Monde) {
  for (const b of liste) {
    if (b.x < x + r) { b.x = x + r; b.vx = Math.abs(b.vx) * 0.15; }
    if (b.x > x + l - r) { b.x = x + l - r; b.vx = -Math.abs(b.vx) * 0.15; }
    if (b.y < y + r) { b.y = y + r; b.vy = Math.abs(b.vy) * 0.15; }
    if (b.y > y + h - r) { b.y = y + h - r; b.vy = -Math.abs(b.vy) * 0.15; }
    if (coin <= r) continue;
    const dx = b.x - Math.min(x + l - coin, Math.max(x + coin, b.x));
    const dy = b.y - Math.min(y + h - coin, Math.max(y + coin, b.y));
    const d = Math.hypot(dx, dy);
    if (d > coin - r) { b.x += dx * ((coin - r) / d - 1); b.y += dy * ((coin - r) / d - 1); }
  }
}

/** Chacun part de son point de départ, puis trouve sa place. */
export function placer(liste: Bonbon[], nombre: number, monde: Monde) {
  const debut = liste.length;
  while (liste.length < nombre) {
    const i = liste.length;
    const [x, y] = monde.depart(i);
    liste.push({ x, y, vx: 0, vy: 0, angle: ((i + 1) * 47) % 50 - 25 });
  }
  liste.length = nombre;
  if (debut === nombre) return;
  const r = monde.rayon(nombre);
  const angles = liste.map(b => b.angle);
  poser(liste, r, monde);
  liste.forEach((b, i) => { b.angle = angles[i]; b.vx = 0; b.vy = 0; });
}

/** D'un coup, jusqu'à ce que plus rien ne bouge. */
export function poser(liste: Bonbon[], r: number, monde: Monde) {
  for (let i = 0; i < 240; i++) if (pas(liste, r, monde.gravite > 0, monde) < 0.05) break;
}
