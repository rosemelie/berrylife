import { BONBON_WORDS } from '../../data/bonbonStades';
import { useStore } from '../../store/useStore';

/** « −3 » avec un vrai signe moins. */
export const chiffre = (n: number) => String(n).replace('-', '−');

/** « 6 bonbons », ou « 6 étoiles » selon le mot choisi. */
export function useMotBonbon() {
  const mots = BONBON_WORDS[useStore(s => s.bonbonVocabulary)];
  return (n: number) => `${chiffre(n)} ${Math.abs(n) > 1 ? mots.plural : mots.singular}`;
}

/** Les textes écrits avec « bonbon » suivent le mot choisi. Ne pas l'utiliser sur ce que la personne écrit. */
export const enEtoiles = (texte: string) => texte
  .replace(/\b([Uu])n bonbon/g, '$1ne étoile')
  .replace(/Encore un et/g, 'Encore une et')
  .replace(/Bonbon/g, 'Étoile')
  .replace(/bonbon/g, 'étoile');

export function useTexteEnMots() {
  const etoiles = useStore(s => s.bonbonVocabulary === 'etoiles');
  return (texte: string) => (etoiles ? enEtoiles(texte) : texte);
}

/** Couleurs de la page en Overstimulated. */
export const lavande = {
  fond: '#FFF6F1', titre: '#A8000C', texte: '#46151C', doux: '#6B4550', bouton: '#41345A', lien: '#6F6188', ombre: '#E3D8EE', bord: '#CDBFE0',
} as const;
