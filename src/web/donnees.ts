import { Platform } from 'react-native';
import { useStore } from '../store/useStore';

export type Retour = 'ok' | 'mauvais' | 'impossible';

/** Le texte du fichier choisi, ou null si rien n'est choisi. À appeler depuis un toucher. */
const choisir = () => new Promise<string | null>((oui, non) => {
  const champ = document.createElement('input');
  champ.type = 'file';
  // Pas de filtre sur le type : sur iPad, il peut griser un fichier pourtant bon.
  champ.style.display = 'none';
  const finir = () => champ.remove();
  champ.onchange = () => { finir(); const f = champ.files?.[0]; if (f) f.text().then(oui, non); else oui(null); };
  champ.addEventListener('cancel', () => { finir(); oui(null); });
  document.body.appendChild(champ);
  champ.click();
});

/** Ce qui vient d'un fichier « Récupérer mes données » : seulement ce que l'appli connaît, et du bon genre. */
export function lireDonnees(texte: string) {
  let lu: unknown;
  try { lu = JSON.parse(texte); } catch { return null; }
  if (!lu || typeof lu !== 'object' || Array.isArray(lu)) return null;
  const donnees = lu as Record<string, unknown>;
  if (!Array.isArray(donnees.todayBasket) || !Array.isArray(donnees.journalEntries) || typeof donnees.userName !== 'string') return null;
  const genre = (v: unknown) => (Array.isArray(v) ? 'liste' : typeof v);
  const state = Object.fromEntries(Object.entries(useStore.getInitialState())
    .filter(([cle, v]) => cle in donnees && cle !== 'hasHydrated' && typeof v !== 'function'
      && (v == null || (donnees[cle] === null ? false : genre(v) === genre(donnees[cle]))))
    .map(([cle]) => [cle, donnees[cle]]));
  // Le fichier ne dit pas sa version : sans planète, il date d'avant la 4, et le store le complète comme d'habitude.
  return { state, version: 'planete' in donnees ? 4 : 3 };
}

/** Remplace les données de cet appareil par celles du fichier, puis relance l'appli. `null` : rien n'a été choisi ou confirmé. */
export async function remettreDonnees(confirmer: () => boolean): Promise<Retour | null> {
  if (Platform.OS !== 'web') return 'impossible';
  try {
    const texte = await choisir();
    if (texte === null) return null;
    const donnees = lireDonnees(texte);
    if (!donnees) return 'mauvais';
    if (!confirmer()) return null;
    localStorage.setItem(useStore.persist.getOptions().name!, JSON.stringify(donnees));
    window.location.reload();
    return 'ok';
  } catch { return 'mauvais'; }
}
