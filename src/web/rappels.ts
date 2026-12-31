import { Platform } from 'react-native';

export type Resultat = 'ok' | 'refuse' | 'impossible' | 'pasPret' | 'erreur';

const possible = () => Platform.OS === 'web' && typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

const abonnementActuel = async () => (await (await navigator.serviceWorker.getRegistration('/sw.js'))?.pushManager.getSubscription()) ?? null;

/** Vrai si cet appareil peut déjà recevoir les rappels. */
export async function rappelsBranches() {
  if (!possible() || Notification.permission !== 'granted') return false;
  return !!(await abonnementActuel().catch(() => null));
}

function octets(cle: string) {
  const b = atob((cle + '='.repeat((4 - (cle.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(b, c => c.charCodeAt(0));
}

const envoyer = (method: string, corps: unknown) => fetch('/api/rappels', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });

/** À appeler depuis un toucher : l'iPhone ne demande la permission qu'à ce moment-là. */
export async function reglerRappels(matin: boolean, soir: boolean): Promise<Resultat> {
  if (!possible()) return 'impossible';
  try {
    if (!matin && !soir) { await oublierRappels(); return 'ok'; }
    if ((await Notification.requestPermission()) !== 'granted') return 'refuse';
    const reponse = await fetch('/api/rappels');
    if (!reponse.ok) return 'pasPret';
    const { cle } = await reponse.json();
    await navigator.serviceWorker.register('/sw.js');
    const sw = await navigator.serviceWorker.ready;
    const abonnement = (await sw.pushManager.getSubscription()) ?? (await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: octets(cle) }));
    return (await envoyer('POST', { abonnement: abonnement.toJSON(), matin, soir })).ok ? 'ok' : 'erreur';
  } catch { return 'erreur'; }
}

export async function oublierRappels() {
  if (!possible()) return;
  const abonnement = await abonnementActuel().catch(() => null);
  if (!abonnement) return;
  await envoyer('DELETE', { abonnement: abonnement.toJSON() }).catch(() => {});
  await abonnement.unsubscribe().catch(() => false);
}
