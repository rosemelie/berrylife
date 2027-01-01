// La planète du terrarium. Construire public/planete-3d.html : voir construire.sh
// Dans l'adresse : #m=1.5&p=2&f=0&dort=1&calme=1 (marais, prairie, forêt : de 0 à 4)
import * as T from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const RAD = Math.PI / 180;
const rendu = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: location.hash.includes('photo') });
rendu.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
rendu.shadowMap.enabled = true;
rendu.shadowMap.type = T.PCFSoftShadowMap;
const toile = rendu.domElement;
document.body.appendChild(toile);

const scene = new T.Scene();
const camera = new T.PerspectiveCamera(22, 1, 0.1, 50);
camera.position.set(0, 1.5, 8);
camera.lookAt(0, 0.1, 0);
scene.add(new T.HemisphereLight('#fffaf5', '#c9a9e6', 2.5));
const soleil = new T.DirectionalLight('#fff3df', 1.5);
soleil.position.set(-2.5, 4.5, 4);
soleil.castShadow = true;
soleil.shadow.mapSize.set(1024, 1024);
soleil.shadow.radius = 7;
soleil.shadow.normalBias = 0.02;
Object.assign(soleil.shadow.camera, { left: -1.8, right: 1.8, top: 1.8, bottom: -1.8 });
scene.add(soleil);

const monde = new T.Group();
scene.add(monde);
let dort = false, calme = false, vivants = [], yeux = [];

const matieres = {};
const matiere = c => (matieres[c] ??= new T.MeshStandardMaterial({ color: c, roughness: 0.9 }));
const formes = {};
const forme = (cle, faire) => (formes[cle] ??= faire());
const piece = (geo, couleur, parent, x = 0, y = 0, z = 0, s = [1, 1, 1]) => {
  const m = new T.Mesh(geo, matiere(couleur));
  m.castShadow = m.receiveShadow = true;
  m.position.set(x, y, z);
  m.scale.set(...s);
  parent.add(m);
  return m;
};
const BOULE = new T.SphereGeometry(1, 22, 16);
const boule = (r, c, p, x, y, z, s = [1, 1, 1]) => piece(BOULE, c, p, x, y, z, s.map(k => k * r));
const TIGE = new T.CylinderGeometry(1, 1, 1, 10);
const tige = (r, h, c, p, x = 0, y = h / 2, z = 0) => piece(TIGE, c, p, x, y, z, [r, h, r]);
const arc = (r, e, a) => forme(`arc${r}${e}${a}`, () => new T.TorusGeometry(r, e, 8, 20, a));

/** Une direction : longitude et latitude, 0 et 0 au milieu du visage. */
const D = (lo, la) => V(Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD), Math.cos(la * RAD) * Math.cos(lo * RAD));
const bruit = v => Math.sin(v.x * 6 + v.y * 3) * 0.5 + Math.sin(v.y * 8 - v.z * 5) * 0.3 + Math.sin(v.z * 9 + v.x * 7) * 0.2;
const doux = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Chaque milieu : un grand morceau devant, un autre derrière.
const MILIEUX = {
  f: { lieux: [[0, 74], [180, 20]], herbe: '#8ed6a0', clair: '#a6e2b0' },
  p: { lieux: [[-48, 14], [-120, -14]], herbe: '#d3ee9a', clair: '#e0f5b0' },
  m: { lieux: [[48, 12], [120, -10]], herbe: '#a5e3cf', clair: '#bdeddc' },
};
const TERRE = '#dcae8e', ROCHE = '#d9c8ec', CREUX = '#c3addd', BORD = '#e9def6', EAU = '#96dcfb', REFLET = '#d8f4ff', RIVE = '#f6e3bd';
const CRATERES = [[-38, 38, 13], [30, 42, 10], [-70, -4, 12], [66, 4, 14], [-26, -38, 12], [30, -42, 15], [4, 66, 9], [120, 20, 16], [-130, 25, 15], [180, -10, 18], [150, 55, 12], [-165, 50, 11], [90, -40, 13], [-95, -42, 14]];
const rayon = n => (n <= 0 ? 0 : n < 1 ? 15 : n < 4 ? [15, 30, 50, 100][Math.floor(n) - 1] + ([15, 20, 50][Math.floor(n) - 1]) * (n % 1) : 100);

function sol(niveaux) {
  const geo = new T.IcosahedronGeometry(1, 64);
  const P = geo.attributes.position, couleurs = [], c = new T.Color(), a = new T.Color(), somme = new T.Color();
  const teinte = Object.fromEntries([TERRE, ROCHE, CREUX, BORD, EAU, REFLET, RIVE, ...Object.values(MILIEUX).flatMap(m => [m.herbe, m.clair])].map(h => [h, new T.Color(h)]));
  const dirs = {};
  for (const k in MILIEUX) dirs[k] = MILIEUX[k].lieux.map(l => D(...l));
  const crateres = CRATERES.map(([lo, la, r]) => [D(lo, la), r]);
  const lacs = lesLacs(niveaux.m).map(([lo, la, r]) => [D(lo, la), r]);
  const v = V();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i).normalize();
    const b = bruit(v);
    let dedans = 0, total = 0;
    somme.setRGB(0, 0, 0);
    for (const k in MILIEUX) {
      const n = niveaux[k];
      if (n <= 0) continue;
      const d = Math.min(...dirs[k].map(x => v.angleTo(x) / RAD)) + b * 5;
      const ici = doux(0, 5, rayon(n) - d);
      if (!ici) continue;
      const poids = ici * Math.exp(-d / 5);
      const clair = doux(0.25, 0.4, bruit(D2.copy(v).multiplyScalar(1.9)));
      a.copy(teinte[TERRE]).lerp(c.copy(teinte[MILIEUX[k].herbe]).lerp(teinte[MILIEUX[k].clair], clair), doux(0, 5, rayon(n) - 7 - d) * doux(1, 1.6, n));
      somme.r += a.r * poids; somme.g += a.g * poids; somme.b += a.b * poids;
      total += poids;
      dedans = Math.max(dedans, ici);
    }
    let h = 1;
    c.copy(teinte[ROCHE]);
    for (const [x, r] of crateres) {
      const t = v.angleTo(x) / RAD / r;
      if (t > 1.5) continue;
      c.lerp(teinte[CREUX], 1 - doux(0.72, 0.9, t)).lerp(teinte[BORD], doux(0.82, 1, t) * (1 - doux(1.1, 1.4, t)));
      h += (-0.045 * (1 - doux(0.35, 1, t)) + 0.016 * doux(0.7, 1, t) * (1 - doux(1.05, 1.5, t))) * (r / 14) * (1 - dedans);
    }
    if (total) c.lerp(somme.multiplyScalar(1 / total), dedans);
    h += 0.018 * dedans * doux(20, 34, v.angleTo(VISAGE) / RAD);
    for (const [x, r] of lacs) {
      const t = v.angleTo(x) / RAD - b * 2.5;
      c.lerp(teinte[RIVE], 1 - doux(r + 2.5, r + 4.5, t));
      const eau = 1 - doux(r - 1, r + 1, t);
      c.lerp(a.copy(teinte[EAU]).lerp(teinte[REFLET], doux(0.5, 0.6, bruit(D2.copy(v).multiplyScalar(2.6)))), eau);
      h -= 0.028 * eau * Math.max(0.5, dedans);
    }
    P.setXYZ(i, v.x * h, v.y * h, v.z * h);
    couleurs.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(couleurs, 3));
  geo.deleteAttribute('normal');
  geo.deleteAttribute('uv');
  const lisse = mergeVertices(geo);
  lisse.computeVertexNormals();
  geo.dispose();
  const m = new T.Mesh(lisse, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
  m.receiveShadow = true;
  m.name = 'sol';
  return m;
}
const D2 = V(), VISAGE = D(0, -11);
const lesLacs = n => (n <= 0 ? [] : [[47, 13, n < 2 ? 5 + 5 * Math.max(0, n - 1) : Math.min(17, 10 + 4.5 * (n - 2))], ...(n >= 2.5 ? [[128, -12, 15]] : [])]);

/** Poser un objet debout sur la planète. `spin` le tourne sur lui-même. */
const pose = (lo, la, k = 1, spin = 0) => {
  const g = new T.Group(), d = D(lo, la);
  g.position.copy(d).multiplyScalar(1.012);
  g.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  // Le devant de l'objet regarde vers le bas de la planète, donc vers nous.
  g.rotateY(Math.atan2(d.x, d.z) * (la > 0 ? 0 : 1) + spin);
  g.scale.setScalar(k);
  monde.add(g);
  return g;
};
const regard = (g, x, y, z, e, r) => {
  for (const s of [-1, 1]) {
    if (dort) { const f = piece(arc(r * 1.1, r * 0.35, Math.PI), '#5b3340', g, x + s * e, y, z); f.rotation.z = Math.PI; } else {
      boule(r, '#4a2530', g, x + s * e, y, z, [1, 1.15, 0.6]);
      boule(r * 0.38, '#ffffff', g, x + s * e + r * 0.3, y + r * 0.45, z + r * 0.5);
    }
    boule(r * 1.05, '#ffb0bf', g, x + s * e * 1.75, y - r * 1.5, z - r * 0.5, [1.1, 0.7, 0.5]);
  }
};
const bouge = (g, type, vitesse = 1) => vivants.push({ g, type, vitesse, y: g.position.clone(), q: g.quaternion.clone(), t: vivants.length * 1.7 });

const pousse = (lo, la, k = 1) => {
  const g = pose(lo, la, k);
  tige(0.012, 0.09, '#7cc77a', g);
  for (const s of [-1, 1]) boule(0.05, '#a3e08e', g, s * 0.045, 0.11, 0, [1, 0.42, 0.7]).rotation.z = s * 0.5;
};
const arbre = (lo, la, k, couleur = '#7fcf97', clair = '#9fe0ab') => {
  const g = pose(lo, la, k);
  tige(0.03, 0.13, '#b98a6a', g);
  boule(0.13, couleur, g, 0, 0.23, 0, [1, 0.95, 1]);
  boule(0.085, couleur, g, -0.085, 0.18, 0.03);
  boule(0.09, couleur, g, 0.085, 0.19, 0.02);
  boule(0.08, clair, g, -0.02, 0.32, 0.03);
};
const sapin = (lo, la, k) => {
  const g = pose(lo, la, k);
  tige(0.028, 0.1, '#b98a6a', g);
  const cone = forme('sapin', () => new T.LatheGeometry([[0, 0], [0.1, 0.004], [0.105, 0.025], [0.06, 0.09], [0.022, 0.155], [0, 0.17]].map(p => new T.Vector2(...p)), 24));
  [['#69bd8b', 1.15, 0.07], ['#7ccc98', 0.92, 0.17], ['#92daa8', 0.68, 0.26]].forEach(([c, s, y]) => piece(cone, c, g, 0, y, 0, [s, s, s]));
};
const fleur = (lo, la, k, c, coeur = '#ffd36e') => {
  const g = pose(lo, la, k);
  tige(0.01, 0.1, '#7cc77a', g);
  const t = new T.Group();
  t.position.y = 0.115;
  t.rotation.x = 0.8;
  g.add(t);
  for (let i = 0; i < 5; i++) boule(0.034, c, t, Math.cos(i * 1.2566) * 0.04, 0, Math.sin(i * 1.2566) * 0.04, [1, 0.55, 1]);
  boule(0.027, coeur, t, 0, 0.014, 0);
};
const tulipe = (lo, la, k, c) => {
  const g = pose(lo, la, k);
  tige(0.01, 0.1, '#7cc77a', g);
  boule(0.04, '#a3e08e', g, 0.035, 0.05, 0, [0.9, 0.35, 0.5]).rotation.z = 0.8;
  for (const s of [-1, 0, 1]) boule(0.03, c, g, s * 0.02, 0.125, s ? 0 : 0.014, [0.85, 1.45, 0.85]).rotation.z = -s * 0.2;
};
const champignon = (lo, la, k, c) => {
  const g = pose(lo, la, k);
  piece(forme('pied', () => new T.CylinderGeometry(0.03, 0.045, 0.09, 16)), '#fff3e2', g, 0, 0.045);
  piece(forme('chapeau', () => new T.SphereGeometry(0.095, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), c, g, 0, 0.075, 0, [1, 0.85, 1]);
  for (const [x, y, z] of [[0, 0.155, 0.015], [-0.055, 0.125, 0.045], [0.055, 0.12, 0.045], [0.01, 0.11, 0.08]]) boule(0.015, '#ffffff', g, x, y, z);
};
const roseau = (lo, la, k) => {
  const g = pose(lo, la, k);
  for (const [x, h, r] of [[-0.035, 0.12, 0.14], [0, 0.18, 0], [0.035, 0.1, -0.16]]) {
    const t = new T.Group();
    t.position.x = x;
    t.rotation.z = r;
    g.add(t);
    tige(0.008, h, '#78c49a', t);
    boule(0.019, '#c08a66', t, 0, h + 0.02, 0, [1, 2, 1]);
  }
};
const nenuphar = (lo, la, k, c) => {
  const g = pose(lo, la, k);
  g.position.multiplyScalar(0.985);
  boule(0.07, '#8fd9a0', g, 0, 0.004, 0, [1, 0.14, 1]);
  if (c) { for (let i = 0; i < 6; i++) boule(0.025, c, g, Math.cos(i * 1.047) * 0.025, 0.03, Math.sin(i * 1.047) * 0.025, [0.9, 1.1, 0.9]); boule(0.016, '#ffd36e', g, 0, 0.05, 0); }
};
const lapin = (lo, la, k, spin, c = '#fffaf4') => {
  const g = pose(lo, la, k, spin);
  boule(0.075, c, g, 0, 0.065, 0, [1, 0.95, 1.05]);
  boule(0.082, c, g, 0, 0.17, 0.02, [1.1, 0.95, 1]);
  for (const s of [-1, 1]) {
    const o = new T.Group();
    o.position.set(s * 0.036, 0.235, 0.01);
    o.rotation.z = -s * (dort ? 1.1 : 0.16);
    g.add(o);
    boule(0.025, c, o, 0, 0.05, 0, [1, 2.5, 0.8]);
    boule(0.014, '#ffc2cf', o, 0, 0.05, 0.014, [1, 2.8, 0.6]);
    boule(0.024, c, g, s * 0.04, 0.02, 0.07, [1, 0.7, 1.2]);
  }
  boule(0.03, '#ffffff', g, 0, 0.06, -0.085);
  regard(g, 0, 0.172, 0.097, 0.034, 0.0125);
  boule(0.008, '#ff9fb2', g, 0, 0.155, 0.103);
  bouge(g, 'saut');
};
const canard = (lo, la, k, spin) => {
  const g = pose(lo, la, k, spin);
  g.position.multiplyScalar(0.985);
  boule(0.075, '#ffe38a', g, 0, 0.045, -0.01, [1, 0.75, 1.25]);
  boule(0.03, '#ffe38a', g, 0, 0.085, -0.095, [0.9, 0.8, 1]);
  boule(0.06, '#ffe38a', g, 0, 0.14, 0.045);
  for (const s of [-1, 1]) boule(0.04, '#ffd568', g, s * 0.066, 0.055, -0.01, [0.45, 0.8, 1.2]);
  boule(0.02, '#ffab5e', g, 0, 0.13, 0.108, [1.2, 0.55, 1]);
  regard(g, 0, 0.152, 0.095, 0.027, 0.0105);
  bouge(g, 'flotte');
};
const faon = (lo, la, k, spin) => {
  const g = pose(lo, la, k, spin), c = '#e6b184';
  for (const x of [-0.032, 0.032]) for (const z of [-0.045, 0.045]) tige(0.014, 0.08, c, g, x, 0.04, z);
  boule(0.065, c, g, 0, 0.11, 0, [0.95, 0.85, 1.3]);
  boule(0.075, c, g, 0, 0.215, 0.06, [1.05, 0.95, 1]);
  boule(0.032, '#fff1e0', g, 0, 0.192, 0.122, [1.1, 0.8, 0.8]);
  boule(0.011, '#7a4a3a', g, 0, 0.202, 0.147);
  for (const s of [-1, 1]) {
    boule(0.03, c, g, s * 0.085, 0.25, 0.045, [1.5, 0.7, 0.5]).rotation.z = s * 0.4;
    tige(0.008, 0.06, '#b98a6a', g, s * 0.032, 0.3, 0.05).rotation.z = -s * 0.25;
    boule(0.014, '#b98a6a', g, s * 0.04, 0.33, 0.05);
    for (const z of [-0.04, 0, 0.03]) boule(0.01, '#fff1e0', g, s * 0.045, 0.148, z);
  }
  boule(0.022, '#fff1e0', g, 0, 0.13, -0.09);
  regard(g, 0, 0.228, 0.128, 0.034, 0.012);
  bouge(g, 'tete');
};
const escargot = (lo, la, k, spin) => {
  const g = pose(lo, la, k, spin);
  boule(0.035, '#ffdcb5', g, 0, 0.025, 0.01, [0.9, 0.7, 2.6]);
  boule(0.042, '#ffdcb5', g, 0, 0.075, 0.085);
  for (const s of [-1, 1]) { tige(0.006, 0.05, '#ffdcb5', g, s * 0.018, 0.125, 0.09); boule(0.011, '#ffdcb5', g, s * 0.018, 0.155, 0.09); }
  boule(0.07, '#ffb3c8', g, 0, 0.095, -0.02, [0.75, 1, 1]);
  for (const s of [-1, 1]) piece(arc(0.033, 0.009, 5.2), '#ee86a6', g, s * 0.053, 0.095, -0.02).rotation.y = Math.PI / 2;
  regard(g, 0, 0.08, 0.124, 0.017, 0.0075);
  bouge(g, 'tete', 0.5);
};
const volant = (type, lo, la, haut, k) => {
  const g = pose(lo, la, k);
  g.position.multiplyScalar(1 + haut);
  if (type === 'abeille') {
    boule(0.042, '#ffd568', g, 0, 0, 0, [1, 0.95, 1.25]);
    for (const z of [-0.018, 0.016]) piece(arc(0.041, 0.0065, Math.PI * 2), '#7a4a3a', g, 0, 0, z);
    regard(g, 0, 0.006, 0.05, 0.016, 0.007);
  } else { boule(0.014, '#7a5a8a', g, 0, 0, 0, [1, 1, 3]); }
  const ailes = [-1, 1].map(s => {
    const a = new T.Group();
    g.add(a);
    if (type === 'abeille') boule(0.032, '#eefaff', a, s * 0.03, 0.045, -0.005, [0.8, 1, 0.3]);
    else { boule(0.045, type, a, s * 0.045, 0.006, 0.018, [1, 0.16, 0.85]); boule(0.032, type, a, s * 0.036, 0.004, -0.032, [1, 0.16, 0.85]); boule(0.012, '#fff6d8', a, s * 0.05, 0.012, 0.02, [1, 0.4, 1]); }
    return a;
  });
  g.rotateX(0.5);
  bouge(g, 'vole');
  vivants[vivants.length - 1].ailes = ailes;
};
const nuage = (lo, la, k) => {
  const g = pose(lo, la, k);
  g.position.multiplyScalar(1.2);
  g.quaternion.identity();
  for (const [x, y, r] of [[0, 0, 0.1], [0.11, -0.022, 0.072], [-0.11, -0.022, 0.07], [0.045, 0.045, 0.07]]) boule(r, '#ffffff', g, x, y, 0).castShadow = false;
  bouge(g, 'nuage', 0.5);
};

/** Le visage de la planète. Il ferme les yeux quand elle se repose. */
function visage() {
  const g = new T.Group();
  monde.add(g);
  const la = -9;
  const mettre = (m, lo, l, e = 1.004) => { const d = D(lo, l); m.position.copy(d).multiplyScalar(e); m.quaternion.setFromUnitVectors(V(0, 0, 1), d); m.castShadow = m.receiveShadow = false; return m; };
  for (const s of [-1, 1]) {
    if (dort) { const m = mettre(piece(arc(0.05, 0.012, Math.PI), '#6b4257', g), s * 13, la + 1.5); m.rotateZ(Math.PI); } else {
      const oeil = new T.Group();
      mettre(oeil, s * 13, la);
      g.add(oeil);
      for (const [r, c, x, y, z, e] of [[0.055, '#4a2530', 0, 0, 0, [1, 1.22, 0.35]], [0.02, '#ffffff', 0.017, 0.026, 0.017, [1, 1.1, 0.35]], [0.01, '#ffffff', -0.016, -0.022, 0.018, [1, 1, 0.35]]]) boule(r, c, oeil, x, y, z, e).castShadow = false;
      yeux.push(oeil);
    }
    mettre(boule(0.058, '#ffaec2', g, 0, 0, 0, [1.25, 0.75, 0.16]), s * 21.5, la - 7, 1.006);
  }
  for (const s of dort ? [0] : [-1, 1]) { const m = mettre(piece(arc(0.028, 0.0095, Math.PI), '#6b4257', g), s * 1.6, la - 3); m.rotateZ(Math.PI); }
}

// Ce qui pousse, et à partir de quel niveau.
const ROSE = '#ffb3cb', LILAS = '#cdb5f7', BLANC = '#fffdf8', PECHE = '#ffc9a3', JAUNE = '#ffe08a';
const DECOR = {
  m: [
    [1.5, () => pousse(29, 22, 1)], [1.9, () => pousse(63, 24, 0.9)], [2.2, () => pousse(44, -20, 0.9)],
    [2.4, () => roseau(31, 20, 1.15)], [2.6, () => nenuphar(39, 19, 1, ROSE)], [2.8, () => roseau(65, 17, 1.1)], [3, () => roseau(52, -17, 1)], [3.1, () => nenuphar(57, 5, 1)], [3.2, () => tulipe(47, 27, 1.1, LILAS)], [3.3, () => roseau(150, -2, 1.2)], [3.4, () => nenuphar(122, -16, 1.2, BLANC)], [3.5, () => arbre(85, 18, 1, '#8ed8c0', '#aee8d4')], [3.6, () => roseau(108, -28, 1.1)],
    [3.3, () => canard(47, 9, 1.2, -0.5)], [3.8, () => canard(56, 17, 0.8, -0.5)], [3.9, () => canard(130, -8, 1.1, 0)], [4, () => volant('#a8d8ff', 39, 34, 0.24, 1.1)],
  ],
  p: [
    [1.3, () => pousse(-32, 24, 1)], [1.7, () => pousse(-52, 8, 1)], [2, () => pousse(-44, -20, 0.9)], [2.2, () => fleur(-46, 24, 1.3, ROSE)], [2.4, () => tulipe(-32, 10, 1.25, PECHE)],
    [2.6, () => fleur(-64, 14, 1.2, BLANC)], [2.7, () => fleur(-42, -8, 1.25, LILAS)], [2.8, () => tulipe(-24, 30, 1.2, ROSE)], [2.9, () => fleur(-26, -28, 1.15, JAUNE, '#ffab7a')], [3, () => fleur(-56, -22, 1.2, ROSE)], [3.1, () => arbre(-70, 30, 1.15, '#ffc0d3', '#ffd6e2')], [3.2, () => tulipe(-44, -34, 1.2, LILAS)], [3.2, () => fleur(-120, 0, 1.3, BLANC)], [3.3, () => fleur(-140, -20, 1.3, ROSE)], [3.4, () => tulipe(-110, -26, 1.3, PECHE)], [3.5, () => arbre(-130, 22, 1.2, '#ffc0d3', '#ffd6e2')], [3.6, () => fleur(-14, 26, 1, LILAS)],
    [3.4, () => lapin(-48, 2, 1.25, 0.5)], [3.7, () => volant('abeille', -36, 32, 0.16, 1.25)], [3.9, () => lapin(-126, -12, 1.2, 0, '#f3dcc8')], [4, () => volant(LILAS, -66, 44, 0.26, 1.2)],
  ],
  f: [
    [1.3, () => pousse(-20, 66, 1.1)], [1.7, () => pousse(20, 62, 1)], [2, () => pousse(0, 80, 1.1)],
    [2.3, () => sapin(-34, 58, 1.15)], [2.5, () => arbre(30, 60, 1.15)], [2.7, () => sapin(0, 72, 1.35)], [2.8, () => champignon(13, 42, 1.05, '#ff9a9f')], [2.9, () => sapin(60, 56, 1.1)], [3, () => arbre(-68, 62, 1.15)], [3.1, () => champignon(20, 37, 0.7, '#ffc48a')], [3.2, () => sapin(170, 60, 1.3)], [3.2, () => arbre(120, 66, 1.2)], [3.3, () => sapin(-130, 62, 1.25)], [3.4, () => sapin(180, 30, 1.2)], [3.5, () => arbre(160, 14, 1.2)], [3.6, () => sapin(-160, 10, 1.1)], [3.6, () => champignon(178, 2, 1.2, '#ff9a9f')],
    [3.1, () => escargot(-15, 36, 1.2, 0.5)], [3.7, () => faon(-8, 50, 1.25, 0.15)], [4, () => faon(-178, 20, 1.2, 0)],
  ],
};

let niveaux = { m: 0, p: 0, f: 0 };
function lire() {
  const q = new URLSearchParams(location.hash.slice(1));
  const n = k => Math.max(0, Math.min(4, Number(q.get(k)) || 0));
  niveaux = { m: n('m'), p: n('p'), f: n('f') };
  dort = q.has('dort');
  calme = q.has('calme') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const o of [...monde.children]) { if (o.name === 'sol') { o.geometry.dispose(); o.material.dispose(); } monde.remove(o); }
  vivants = [];
  yeux = [];
  monde.add(sol(niveaux));
  // En calme, moins de choses : les bêtes qui volent et les nuages restent dehors.
  for (const k in DECOR) for (const [des, faire] of DECOR[k]) if (niveaux[k] >= des && !(calme && /volant/.test(String(faire)))) faire();
  const somme = niveaux.m + niveaux.p + niveaux.f;
  if (!calme && somme >= 6) nuage(-72, -32, 1.05);
  if (!calme && somme >= 9) { nuage(84, 42, 0.85); nuage(170, 40, 1); }
  visage();
  toile.style.filter = dort ? 'saturate(.62) brightness(.88)' : '';
  dessiner(0);
}

let but = null;
let ry = 0, rx = 0, appui = null, parti = 0, dernier = 0, visible = true;
function dessiner(t) {
  const s = t / 1000;
  const balance = calme ? 0 : Math.sin(s * 0.45) * 0.13;
  monde.rotation.set(rx, ry + balance, 0);
  monde.position.y = calme ? 0 : Math.sin(s * 0.9) * 0.018;
  if (!calme) {
    const clin = s % 4.2 < 0.13 ? 0.1 : 1;
    yeux.forEach(o => o.scale.set(1, clin, 1));
    const lent = dort ? 0.35 : 1;
    for (const a of vivants) {
      const u = (s * a.vitesse + a.t) * lent;
      const haut = a.type === 'saut' ? (dort ? 0 : Math.max(0, Math.sin(u * 5)) * 0.05 * (Math.sin(u * 0.8) > 0.55 ? 1 : 0)) : a.type === 'vole' ? Math.sin(u * 2) * 0.035 : a.type === 'flotte' ? Math.sin(u * 1.6) * 0.006 : a.type === 'nuage' ? Math.sin(u) * 0.03 : 0;
      a.g.position.copy(a.y).addScaledVector(D2.copy(a.y).normalize(), haut);
      if (a.type === 'tete' || a.type === 'flotte') a.g.quaternion.copy(a.q).multiply(Q.setFromAxisAngle(HAUT, Math.sin(u * 0.9) * 0.16));
      a.ailes?.forEach((o, i) => { o.rotation.z = (i ? 1 : -1) * (0.35 + Math.sin(s * (dort ? 2 : 13)) * 0.45); });
    }
  }
  rendu.render(scene, camera);
}
const Q = new T.Quaternion(), HAUT = V(0, 1, 0);
function boucle(t) {
  requestAnimationFrame(boucle);
  // 30 images par seconde suffisent, et rien quand la page est cachée ou immobile.
  if (document.hidden || !visible || t - dernier < 32 || (calme && !appui && !but && Math.abs(parti) < 0.0005)) return;
  dernier = t;
  if (but) {
    // Le tour le plus court, tout de suite en calme.
    const e = Math.atan2(Math.sin(but.y - ry), Math.cos(but.y - ry)), v = calme ? 1 : 0.11;
    ry += e * v;
    rx += (but.x - rx) * v;
    if (Math.abs(e) + Math.abs(but.x - rx) < 0.004) but = null;
  }
  if (!appui) { ry += parti; parti *= 0.94; }
  dessiner(t);
}
function taille() {
  const c = Math.min(innerWidth, innerHeight);
  rendu.setSize(c, c);
  dessiner(dernier);
}

const rayonVue = new T.Raycaster();
function toucher(e) {
  const r = toile.getBoundingClientRect();
  rayonVue.setFromCamera(new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
  const ou = rayonVue.intersectObjects(monde.children, true)[0];
  if (!ou) return;
  const p = monde.worldToLocal(ou.point).normalize();
  const zone = Object.keys(MILIEUX).map(k => [Math.min(...MILIEUX[k].lieux.map(l => p.angleTo(D(...l)))), k]).sort((a, b) => a[0] - b[0])[0][1];
  parent.postMessage({ planete: zone }, location.origin === 'null' ? '*' : location.origin);
}
toile.addEventListener('pointerdown', e => { appui = { x: e.clientX, y: e.clientY, total: 0 }; parti = 0; but = null; toile.setPointerCapture(e.pointerId); });
toile.addEventListener('pointermove', e => {
  if (!appui) return;
  const dx = e.clientX - appui.x, dy = e.clientY - appui.y;
  appui = { x: e.clientX, y: e.clientY, total: appui.total + Math.abs(dx) + Math.abs(dy) };
  parti = dx * 0.009;
  ry += parti;
  rx = Math.max(-0.6, Math.min(0.9, rx + dy * 0.007));
});
const lacher = e => { if (appui && appui.total < 8 && e.type === 'pointerup') toucher(e); appui = null; if (calme) { parti = 0; dessiner(dernier); } };
toile.addEventListener('pointerup', lacher);
toile.addEventListener('pointercancel', lacher);
// Dans l'appli, l'onglet reste ouvert derrière les autres : on s'arrête quand on ne le voit pas.
new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; }).observe(toile);
const VUES = { m: { y: -0.6, x: 0.05 }, p: { y: 0.6, x: 0.05 }, f: { y: 0, x: 0.62 }, tout: { y: 0, x: 0 } };
addEventListener('message', e => { if (e.source === parent && VUES[e.data?.montrer]) { parti = 0; but = VUES[e.data.montrer]; } });
addEventListener('hashchange', lire);
addEventListener('resize', taille);
// Pour les photos : tourner la planète sans la toucher.
window.tourner = (y, x = 0) => { ry = y; rx = x; dessiner(0); };
// Les petits portraits des boutons : quelques objets seuls, sans la planète.
const PORTRAITS = {
  marais: () => { nenuphar(-6, 3, 1.9, ROSE); roseau(5, 6, 1.5); canard(0, 0, 1.6, -0.5); },
  prairie: () => { fleur(-7, 2, 1.7, LILAS); tulipe(7.5, 4, 1.7, PECHE); lapin(0, 0, 1.35, 0.25); },
  foret: () => { sapin(-3.6, 5, 1.08); arbre(4, 4, 0.98); champignon(0.3, -2, 0.95, '#ff9a9f'); },
};
window.portrait = nom => {
  calme = true;
  monde.clear();
  toile.style.filter = '';
  const avant = monde.children.length;
  PORTRAITS[nom]();
  // Debout devant nous, au lieu d'être posés sur la boule.
  for (const g of monde.children.slice(avant)) { const d = g.position.clone().normalize(); g.position.set(Math.atan2(d.x, d.z) * 1.7, 0, -d.y * 2.4); const spin = nom === 'marais' && g.children.length > 9 ? -0.45 : 0; g.quaternion.setFromAxisAngle(HAUT, spin); }
  monde.rotation.set(0.12, 0, 0);
  camera.fov = 5;
  camera.lookAt(0, 0.2, 0);
  camera.updateProjectionMatrix();
  rendu.render(scene, camera);
};
lire();
taille();
requestAnimationFrame(boucle);
window.pret = true;
