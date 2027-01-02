// La date d'échéance d'une quête, écrite « AAAA-MM-JJ ».
const enDate = (iso: string) => { const [a, m, j] = iso.split('-').map(Number); return new Date(a, m - 1, j); };
export const ecartJours = (iso: string, aujourdhui: string) => Math.round((enDate(iso).getTime() - enDate(aujourdhui).getTime()) / 86400000);
const JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const MOIS = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

/** Jamais de « en retard » : une date passée est juste dite. */
export function nomEcheance(iso: string, aujourdhui: string) {
  const n = ecartJours(iso, aujourdhui);
  if (n === 0) return 'Aujourd’hui';
  if (n === 1) return 'Demain';
  const d = enDate(iso);
  const date = `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`;
  return n < 0 ? `C’était ${date}` : date.charAt(0).toUpperCase() + date.slice(1);
}
