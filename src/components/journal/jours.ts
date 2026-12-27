import { JournalEntry } from '../../store/useStore';

/** Le même « aujourd'hui » que le store. */
export const aujourdhui = () => new Date().toISOString().split('T')[0];

const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/** « Samedi 26 décembre » */
export function direLeJour(date: string) {
  const [a, m, j] = date.split('-').map(Number);
  return `${JOURS[new Date(a, m - 1, j).getDay()]} ${j === 1 ? '1er' : j} ${MOIS[m - 1]}`;
}

export const estEcrit = (e?: JournalEntry) => !!e && (e.mood > 0 || !!e.note.trim() || e.emotions.length > 0);
