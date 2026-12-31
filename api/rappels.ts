import type { VercelRequest, VercelResponse } from '@vercel/node';
import { del, put } from '@vercel/blob';
import { adresseValide, chemin, Fiche } from '../lib/rappels';

/** GET : la clé publique. POST : enregistrer les heures. DELETE : tout oublier de cet appareil. */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const cle = process.env.VAPID_PUBLIC_KEY;
  if (!cle || !process.env.BLOB_READ_WRITE_TOKEN) {
    res.status(503).json({ error: 'Rappels pas encore configurés' });
    return;
  }
  if (req.method === 'GET') {
    res.status(200).json({ cle });
    return;
  }
  const { abonnement, matin, soir } = (req.body || {}) as Partial<Fiche>;
  if (!abonnement || !adresseValide(abonnement.endpoint)) {
    res.status(400).json({ error: 'Requête invalide' });
    return;
  }
  const fichier = chemin(abonnement.endpoint);
  if (req.method === 'DELETE' || (req.method === 'POST' && !matin && !soir)) {
    await del(fichier);
    res.status(204).end();
    return;
  }
  const { p256dh, auth } = abonnement.keys || ({} as Fiche['abonnement']['keys']);
  if (req.method !== 'POST' || typeof p256dh !== 'string' || typeof auth !== 'string' || p256dh.length > 200 || auth.length > 100) {
    res.status(400).json({ error: 'Requête invalide' });
    return;
  }
  const fiche: Fiche = { abonnement: { endpoint: abonnement.endpoint, keys: { p256dh, auth } }, matin: !!matin, soir: !!soir };
  await put(fichier, JSON.stringify(fiche), { access: 'private', allowOverwrite: true, contentType: 'application/json' });
  res.status(204).end();
}
