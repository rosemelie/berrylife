import { useStore } from '../../store/useStore';
import { Couleur } from '../quetes/dessins';
import { BOCAUX, CARTES_LECONS, ICONES } from './dessins';

// Des exemples, pour montrer les écrans : rien n'est enregistré.

export type IdMonde = keyof typeof BOCAUX;
export interface Monde { id: IdMonde; nom: string; finies: number; total: number }

export const RANGEES: { nom: string; mondes: Monde[] }[] = [
  { nom: 'Mon corps', mondes: [
    { id: 'energie', nom: 'Mon énergie', finies: 0, total: 5 },
    { id: 'repos', nom: 'Le repos', finies: 0, total: 3 },
    { id: 'douleurs', nom: 'Mes douleurs', finies: 0, total: 4 },
  ] },
  { nom: 'Ma tête', mondes: [
    { id: 'emotions', nom: 'Mes émotions', finies: 0, total: 3 },
    { id: 'angoisses', nom: 'Mes angoisses', finies: 0, total: 3 },
    { id: 'lancer', nom: 'Me lancer', finies: 0, total: 3 },
  ] },
  { nom: 'Mon cœur', mondes: [
    { id: 'douceur', nom: 'Ma douceur', finies: 0, total: 3 },
    { id: 'confiance', nom: 'Ma confiance', finies: 0, total: 3 },
    { id: 'limites', nom: 'Mes limites', finies: 0, total: 3 },
  ] },
];
export const MONDES = RANGEES.flatMap(r => r.mondes);
const CRISE: Monde = { id: 'crise', nom: 'Mon plan de crise', finies: 0, total: 5 };
/** Dix cartes, six par page. */
export const COLLECTION = [...MONDES.slice(0, 5), CRISE, ...MONDES.slice(5)];
export const trouverMonde = (id?: string) => MONDES.find(m => m.id === id) ?? MONDES[0];

/** « Mon énergie » compte les leçons vraiment finies. Les autres mondes sont encore des exemples. */
export function useMonde(monde: Monde): Monde {
  const finies = useStore(s => s.lecons.finies.length);
  return monde.id === 'energie' ? { ...monde, finies: Math.min(finies, monde.total) } : monde;
}
/** Ce que dit chaque partie, avec ce que la personne a vraiment fait. Les parties absentes ne sont pas citées. */
export function useParties() {
  const pauses = useStore(s => s.pauses);
  const herbes = useStore(s => s.herbes);
  const energie = useMonde(MONDES[0]);
  const accueil = { ...ACCUEIL_TERRARIUM, phrase: avancee(energie) };
  const parties = PARTIES
    .filter(p => (p.id !== 'herbe' || herbes) && (p.id !== 'coccinelle' || energie.finies > 0))
    .map(p => p.id === 'sol' && pauses ? { ...p, phrase: `${pauses} pause${pauses > 1 ? 's' : ''} prise${pauses > 1 ? 's' : ''}` }
      : p.id === 'plante' ? { ...p, phrase: avancee(energie) } : p);
  return { accueil, parties };
}
/** « 2 leçons finies sur 5 » */
export const avancee = ({ finies, total }: Monde) => (finies ? `${finies} leçon${finies > 1 ? 's' : ''} finie${finies > 1 ? 's' : ''} sur ${total}` : `${total} leçons à découvrir`);

export type IdPartie = 'sol' | 'plante' | 'moi' | 'coccinelle' | 'herbe' | 'couvercle';
interface Explication { bulle: string; titre: string; phrase: string }
export interface Partie extends Explication {
  id: IdPartie; nom: string;
  /** Dans le cadre du bocal, 270 x 302. */
  zone: { x: number; y: number; l: number; h: number };
}
/** Ce que dit le terrarium avant qu'on touche une partie. */
export const ACCUEIL_TERRARIUM: Explication = {
  bulle: 'Coucou\u00A0! Tout ce qui pousse ici, c’est grâce à toi. Touche pour découvrir.', titre: MONDES[0].nom, phrase: avancee(MONDES[0]),
};
/** Dans l'ordre de « Explique-moi ». */
export const PARTIES: Partie[] = [
  { id: 'sol', nom: 'Le sol', zone: { x: 26, y: 226, l: 218, h: 54 }, bulle: 'Le sol, c’est ton repos. Il épaissit avec tes pauses.', titre: 'Le sol, c’est ton repos', phrase: 'Il épaissit avec tes pauses' },
  { id: 'plante', nom: 'La plante', zone: { x: 100, y: 112, l: 112, h: 112 }, bulle: 'La plante, c’est ton parcours. Elle pousse quand tu finis une leçon.', titre: 'La plante, c’est ton parcours', phrase: 'Elle pousse avec tes leçons' },
  { id: 'moi', nom: 'Moi', zone: { x: 38, y: 134, l: 60, h: 92 }, bulle: 'Là, c’est toi\u00A0! Tu grandis à ton rythme.', titre: 'Là, c’est toi', phrase: 'Tu grandis à ton rythme' },
  { id: 'coccinelle', nom: 'La coccinelle', zone: { x: 156, y: 111, l: 44, h: 44 }, bulle: 'Une coccinelle est venue te voir. Elle passe quand elle veut.', titre: 'Une coccinelle', phrase: 'Elle est venue te voir' },
  { id: 'herbe', nom: 'La petite herbe', zone: { x: 202, y: 184, l: 44, h: 44 }, bulle: 'Une petite herbe a poussé pendant ton absence. Tu n’as rien perdu.', titre: 'Une petite herbe', phrase: 'Tu n’as rien perdu' },
  { id: 'couvercle', nom: 'Le couvercle', zone: { x: 14, y: 10, l: 242, h: 66 }, bulle: 'Le couvercle, c’est juste pour faire joli.', titre: 'Le couvercle', phrase: 'Juste pour faire joli' },
];

export interface Lecon { id: keyof typeof CARTES_LECONS; nom: string }
/** Seul « Mon énergie » a déjà ses leçons. */
export const LECONS: Partial<Record<IdMonde, Lecon[]>> = {
  energie: [
    { id: 'mon-bocal', nom: 'Mon bocal à moi' },
    { id: 'quand-il-baisse', nom: 'Quand il baisse' },
    { id: 'vide-ou-recharge', nom: 'Vide ou recharge ?' },
    { id: 'garder-des-bonbons', nom: 'Garder des bonbons' },
    { id: 'petits-jours', nom: 'Les petits jours' },
  ],
};

/** `calme` : le bocal est plus grand en Overstimulated, il tient sept bonbons à moitié. */
export const NIVEAUX = [
  { nom: 'Vide', bonbons: 0, calme: 0 },
  { nom: 'Presque vide', bonbons: 2, calme: 2 },
  { nom: 'Un petit fond', bonbons: 4, calme: 4 },
  { nom: 'La moitié', bonbons: 6, calme: 7 },
  { nom: 'Bien rempli', bonbons: 9, calme: 9 },
  { nom: 'Il déborde', bonbons: 12, calme: 12 },
];

export type IdTri = 'me-vide' | 'ca-depend' | 'me-recharge';
export const TRIS: { id: IdTri; nom: string; reponse: string; titre: string }[] = [
  { id: 'me-vide', nom: 'Me vide', reponse: 'Ça me vide', titre: 'Ce qui me vide' },
  { id: 'ca-depend', nom: 'Ça dépend', reponse: 'Ça dépend', titre: 'Ce qui dépend' },
  { id: 'me-recharge', nom: 'Me recharge', reponse: 'Ça me recharge', titre: 'Ce qui me recharge' },
];

export interface Chose { nom: string; icone: keyof typeof ICONES; couleur: Couleur }
export const CHOSES: Chose[] = [
  { nom: 'Le bruit', icone: 'bruit', couleur: 'lilas' },
  { nom: 'Les appels', icone: 'appels', couleur: 'bleu' },
  { nom: 'Le ménage', icone: 'menage', couleur: 'peche' },
  { nom: 'Voir du monde', icone: 'monde', couleur: 'jaune' },
  { nom: 'Ma peluche', icone: 'doudou', couleur: 'rose' },
  { nom: 'La nature', icone: 'nature', couleur: 'vert' },
  { nom: 'Les courses', icone: 'courses', couleur: 'vert' },
  { nom: 'Dormir', icone: 'dormir', couleur: 'lilas' },
];
/** Où chaque chose est rangée, par son nom. */
export type Rangement = Record<string, IdTri>;
export const dansLeBocal = (rangement: Rangement, id: IdTri) => CHOSES.filter(c => rangement[c.nom] === id);
