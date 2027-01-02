import { Platform } from 'react-native';

// Sur l'écran d'accueil d'un iPhone ou d'un iPad, l'appli reste ouverte des jours sans se recharger,
// et il n'y a pas de bouton pour le faire. On regarde donc s'il y a du nouveau quand elle revient à l'écran.
const SCRIPT = /\/_expo\/static\/js\/web\/[\w.-]+\.js/;
/** Une courte absence ne recharge rien : on garde ce qui est en cours. */
const ABSENCE = 5 * 60 * 1000;
const web = Platform.OS === 'web' && typeof window !== 'undefined';
const DEJA = 'berry-maj';

/** Vrai sur l'adresse publique, faux sur un lien d'essai. */
export const versionPubliee = !web || window.location.hostname === 'berry-life.vercel.app';

/** La version en ligne, si ce n'est pas celle qui est ouverte. Une erreur réseau remonte. */
async function nouvelle() {
  const ici = Array.from(document.scripts).map(s => s.src.match(SCRIPT)?.[0]).find(Boolean);
  const reponse = await fetch('/', { cache: 'no-store' });
  if (!reponse.ok) throw new Error(String(reponse.status));
  const enLigne = (await reponse.text()).match(SCRIPT)?.[0];
  return ici && enLigne && ici !== enLigne ? enLigne : null;
}

/** Quelque chose est en train d'être écrit : on n'y touche pas. */
const enTrainDEcrire = () => Array.from(document.querySelectorAll('input, textarea')).some(e => !!(e as HTMLInputElement).value);

async function siBesoin() {
  const version = await nouvelle().catch(() => null);
  // Une seule fois par version : jamais de rechargement en boucle.
  if (!version || enTrainDEcrire() || document.visibilityState !== 'visible' || sessionStorage.getItem(DEJA) === version) return;
  sessionStorage.setItem(DEJA, version);
  window.location.reload();
}

/** À l'ouverture, puis à chaque retour dans l'appli. Les données restent sur l'appareil. */
export function surveillerVersion() {
  if (!web || __DEV__) return () => {};
  let partie = 0;
  const change = () => {
    if (document.visibilityState === 'hidden') partie = Date.now();
    else if (partie && Date.now() - partie > ABSENCE) siBesoin();
  };
  siBesoin();
  document.addEventListener('visibilitychange', change);
  return () => document.removeEventListener('visibilitychange', change);
}

/** Le bouton des paramètres. */
export async function mettreAJour(): Promise<'aJour' | 'recharge' | 'erreur'> {
  if (!web) return 'aJour';
  try {
    if (!(await nouvelle())) return 'aJour';
    window.location.reload();
    return 'recharge';
  } catch { return 'erreur'; }
}
