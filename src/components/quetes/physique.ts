/** Les bonbons dans leur boîte, vus du dessus : ils se poussent et glissent un peu, sans gravité. */
export interface Bonbon { x: number; y: number; vx: number; vy: number; angle: number; cible?: { x: number; y: number } }

/** Zone où ils se déplacent, dans le dessin de la boîte (336 × 254). */
export const ZONE = { x: 32, y: 34, l: 272, h: 178 };

export const rayonPour = (nombre: number) => (nombre > 12 ? Math.sqrt(8475 / nombre) : 27);

const SOUS_PAS = 4;
const VITESSE_MAX = 7;

/** Avance d'un soixantième de seconde. Renvoie le plus grand déplacement. `glisse` : faux sans animation. */
export function pas(liste: Bonbon[], r: number, glisse: boolean) {
  const avant = liste.map(b => [b.x, b.y]);
  const frein = glisse ? 0.965 : 0;
  for (let z = 0; z < SOUS_PAS; z++) {
    for (const b of liste) {
      if (b.cible) {
        b.vx = (b.cible.x - b.x) * 0.12;
        b.vy = (b.cible.y - b.y) * 0.12;
        const v = Math.hypot(b.vx, b.vy);
        if (v > VITESSE_MAX) { b.vx *= VITESSE_MAX / v; b.vy *= VITESSE_MAX / v; }
      } else { b.vx *= frein; b.vy *= frein; }
      b.x += b.vx;
      b.y += b.vy;
    }
    for (let n = 0; n < 4; n++) { ecarter(liste, r); retenir(liste, r); }
  }
  return liste.reduce((max, b, i) => {
    b.angle += (b.x - avant[i][0]) * 0.9;
    return Math.max(max, Math.hypot(b.x - avant[i][0], b.y - avant[i][1]));
  }, 0);
}

/** Deux bonbons ne se chevauchent pas. Celui qu'on tient pousse plus fort. */
function ecarter(liste: Bonbon[], r: number) {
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
    }
  }
}

/** Ils ne sortent jamais. Les coins arrondis (18) sont plus petits qu'un bonbon : un rectangle suffit. */
function retenir(liste: Bonbon[], r: number) {
  const { x, y, l, h } = ZONE;
  for (const b of liste) {
    if (b.x < x + r) { b.x = x + r; b.vx = Math.abs(b.vx) * 0.15; }
    if (b.x > x + l - r) { b.x = x + l - r; b.vx = -Math.abs(b.vx) * 0.15; }
    if (b.y < y + r) { b.y = y + r; b.vy = Math.abs(b.vy) * 0.15; }
    if (b.y > y + h - r) { b.y = y + h - r; b.vy = -Math.abs(b.vy) * 0.15; }
  }
}

const DEPART = [[72, 74], [148, 62], [234, 80], [100, 160], [186, 140], [264, 170]];

/** Les premiers comme sur le modèle. Les suivants au milieu, puis chacun trouve sa place. */
export function placer(liste: Bonbon[], nombre: number) {
  const debut = liste.length;
  while (liste.length < nombre) {
    const i = liste.length;
    const [x, y] = i < DEPART.length ? DEPART[i] : [168 + Math.cos(i * 2.4) * 60, 124 + Math.sin(i * 2.4) * 35];
    liste.push({ x, y, vx: 0, vy: 0, angle: ((i + 1) * 47) % 50 - 25 });
  }
  liste.length = nombre;
  if (debut === nombre) return;
  const r = rayonPour(nombre);
  const angles = liste.map(b => b.angle);
  for (let i = 0; i < 240; i++) if (pas(liste, r, false) < 0.05) break;
  liste.forEach((b, i) => { b.angle = angles[i]; b.vx = 0; b.vy = 0; });
}
