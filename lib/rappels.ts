import { createHash } from 'crypto';

// Ce qui est gardé sur le serveur pour les rappels : l'adresse de notification de l'appareil
// et les heures choisies. Ni prénom, ni compte, ni rien de ce qui est écrit dans l'appli.
export type Abonnement = { endpoint: string; keys: { p256dh: string; auth: string } };
export type Fiche = { abonnement: Abonnement; matin: boolean; soir: boolean };

/** On n'envoie qu'aux services de notification des navigateurs, jamais à une adresse quelconque. */
const SERVICES = ['fcm.googleapis.com', '.push.services.mozilla.com', '.notify.windows.com', '.push.apple.com'];

export function adresseValide(endpoint: unknown): endpoint is string {
  if (typeof endpoint !== 'string' || endpoint.length > 1000) return false;
  try {
    const u = new URL(endpoint);
    return u.protocol === 'https:' && SERVICES.some(s => (s.startsWith('.') ? u.hostname.endsWith(s) : u.hostname === s));
  } catch { return false; }
}

export const chemin = (endpoint: string) => `rappels/${createHash('sha256').update(endpoint).digest('hex')}.json`;
