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
/** « 2 leçons finies sur 5 » */
export const avancee = ({ finies, total }: Monde) => (finies ? `${finies} leçon${finies > 1 ? 's' : ''} finie${finies > 1 ? 's' : ''} sur ${total}` : `${total} leçons à découvrir`);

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
