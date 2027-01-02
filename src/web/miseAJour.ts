import { Platform } from 'react-native';

// Sur l'écran d'accueil d'un téléphone ou d'une tablette, l'appli reste ouverte des jours sans se recharger,
// et il n'y a pas de bouton pour le faire. On regarde donc s'il y a du nouveau quand elle revient à l'écran.
const SCRIPT = /\/_expo\/static\/js\/web\/[\w.-]+\.js/;
/** Une courte absence ne recharge rien : on garde ce qui est en cours. */
const ABSENCE = 5 * 60 * 1000;
/** Entre deux regards, quand on va et vient entre les applis. */
const PAUSE = 30 * 1000;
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

/** Le dernier champ où la personne a écrit, tant qu'il n'est pas vidé ou quitté par l'appli. */
let champ: HTMLInputElement | null = null;
const noterChamp = (e: Event) => {
  const c = e.target as HTMLInputElement;
  if (c.tagName === 'TEXTAREA' || (c.tagName === 'INPUT' && !['checkbox', 'radio', 'range', 'file'].includes(c.type))) champ = c;
};
const enTrainDEcrire = () => !!champ?.isConnected && !!champ.value;

/** Recharge, mais une seule fois par version : jamais de boucle. */
function recharger(version: string) {
  if (sessionStorage.getItem(DEJA) === version) return false;
  sessionStorage.setItem(DEJA, version);
  window.location.reload();
  return true;
}

/**
 * À l'ouverture et après une vraie absence, l'appli se recharge seule.
 * Si la personne est en train de s'en servir, `prevenir` lui propose de le faire. Les données restent sur l'appareil.
 */
export function surveillerVersion(prevenir: (version: string) => void) {
  if (!web || __DEV__) return () => {};
  let partie = 0;
  let vue = Date.now();
  const regarder = async (seule: boolean) => {
    vue = Date.now();
    const version = await nouvelle().catch(() => null);
    if (!version || document.visibilityState !== 'visible') return;
    if (!(seule && !enTrainDEcrire() && recharger(version))) prevenir(version);
  };
  const change = () => {
    if (document.visibilityState === 'hidden') { partie = Date.now(); return; }
    const absence = partie ? Date.now() - partie : 0;
    partie = 0;
    if (absence > ABSENCE) regarder(true);
    else if (Date.now() - vue > PAUSE) regarder(false);
  };
  // L'appli peut aussi rester ouverte longtemps sans être quittée.
  const minuterie = setInterval(() => { if (document.visibilityState === 'visible') regarder(false); }, ABSENCE);
  regarder(true);
  document.addEventListener('visibilitychange', change);
  document.addEventListener('input', noterChamp, true);
  return () => {
    clearInterval(minuterie);
    document.removeEventListener('visibilitychange', change);
    document.removeEventListener('input', noterChamp, true);
  };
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
