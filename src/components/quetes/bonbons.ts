import { BONBON_WORDS } from '../../data/bonbonStades';
import { useStore } from '../../store/useStore';

/** « −3 » avec un vrai signe moins. */
export const chiffre = (n: number) => String(n).replace('-', '−');

/** « 6 bonbons », ou « 6 étoiles » selon le mot choisi. */
export function useMotBonbon() {
  const mots = BONBON_WORDS[useStore(s => s.bonbonVocabulary)];
  return (n: number) => `${chiffre(n)} ${Math.abs(n) > 1 ? mots.plural : mots.singular}`;
}

/** Couleurs de la page en Overstimulated. */
export const lavande = {
  fond: '#FFF6F1', titre: '#A8000C', texte: '#46151C', doux: '#6B4550', bouton: '#41345A', lien: '#6F6188', ombre: '#E3D8EE', bord: '#CDBFE0',
} as const;
