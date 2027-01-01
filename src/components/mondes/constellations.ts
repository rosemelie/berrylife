import { IdMonde } from './exemples';

/** De vraies constellations, nord en haut et est à gauche, comme quand on lève les yeux.
 * Positions et tracés : d3-celestial, Olaf Frohn, licence BSD 3 clauses (voir public/licences.txt).
 * `etoiles` : x et y dans un cadre de 260 sur 150. Les premières sont les leçons, dans l'ordre. */
export interface Constellation { nom: string; etoiles: [number, number][]; traits: number[][] }
export const CONSTELLATIONS: Record<Exclude<IdMonde, 'crise'>, Constellation> = {
  energie: { nom: 'Cassiopée', etoiles: [[251.7, 89], [177.5, 150], [133.1, 70.3], [63, 76.5], [8.3, 0]], traits: [[4, 3, 2, 1, 0]] },
  repos: { nom: 'la Petite Ourse', etoiles: [[121.4, 0], [138.9, 150], [153, 128.7], [107, 67.4], [124.1, 103.2], [111.1, 30.4], [107.9, 118.3]], traits: [[4, 6, 1, 2, 4, 3, 5, 0]] },
  douleurs: { nom: 'le Serpentaire', etoiles: [[104.5, 0], [127.2, 99], [154.4, 81.8], [174.2, 58.8], [97.7, 29.8], [137.5, 12.7], [170.7, 62.2], [118.2, 131.6], [85.8, 80.1], [94, 36.5], [160.4, 39.2], [162.2, 108.8], [114.4, 150], [159, 102.3], [164.4, 114.4], [163, 126.4]], traits: [[8, 9, 4, 0, 5, 10, 3, 6, 2, 1], [5, 2, 13, 11, 14, 15], [4, 1, 7, 12]] },
  emotions: { nom: 'la Lyre', etoiles: [[81.6, 150], [122.2, 135.9], [178.4, 17.4], [103.4, 58.9], [145.5, 43.7], [146.7, 0]], traits: [[4, 5, 2, 4, 3, 0, 1, 4]] },
  angoisses: { nom: 'Persée', etoiles: [[65.9, 150], [106.2, 39.5], [124.9, 93.9], [66.4, 98.2], [124.3, 16.3], [86.9, 51.7], [129.1, 106.9], [82.5, 83.5], [135.7, 0], [122.3, 70], [79.3, 148.2], [134.4, 20.1], [60.2, 49.4], [62.2, 124.5], [205.6, 17.4], [121.4, 40.7], [146.6, 40.8], [54.4, 44.1], [64.5, 33.4], [93.7, 49.5], [121.5, 102.4], [136.4, 101.3], [134.7, 92.9]], traits: [[10, 0, 13, 3, 7, 5, 19, 1, 4, 8, 11, 15, 9, 2, 20, 6, 21, 22, 2], [18, 17, 12, 5], [15, 16, 14]] },
  lancer: { nom: 'le Cygne', etoiles: [[101.1, 114.6], [112.9, 50.1], [131.3, 80.2], [170, 51.6], [195.6, 150], [64.4, 132.7], [181.2, 11.6], [191.2, 0], [160.7, 109.9]], traits: [[5, 0, 2, 3, 6, 7], [1, 2, 8, 4]] },
  douceur: { nom: 'le Dauphin', etoiles: [[131.6, 6.8], [147.3, 47.7], [180.7, 150], [103, 32.8], [79.3, 0]], traits: [[2, 1, 0, 4, 3, 1]] },
  confiance: { nom: 'le Lion', etoiles: [[0, 107.9], [191.9, 69.1], [218, 137.3], [81.2, 60.7], [260, 31.4], [78.2, 105.4], [197.8, 37.9], [218.7, 95.2], [244.7, 12.7]], traits: [[2, 7, 1, 3, 0, 5, 2], [1, 6, 8, 4]] },
  limites: { nom: 'l’Écu', etoiles: [[96.3, 0], [141.7, 53.3], [163.7, 150], [115.1, 65.6]], traits: [[1, 0, 3, 2, 1]] },
};
