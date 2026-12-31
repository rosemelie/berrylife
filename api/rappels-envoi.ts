import type { VercelRequest, VercelResponse } from '@vercel/node';
import { del, get, list } from '@vercel/blob';
import webpush from 'web-push';
import { adresseValide, Fiche } from '../lib/rappels';

const MESSAGES = {
  matin: { titre: 'Bonjour', texte: 'Une petite chose pour préparer ta journée ?', tag: 'matin' },
  soir: { titre: 'Bonsoir', texte: 'Un moment pour faire le point, si tu veux.', tag: 'soir' },
};

/** Appelée par le planificateur de Vercel (voir vercel.json), jamais par l'appli. */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { CRON_SECRET, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY } = process.env;
  if (!CRON_SECRET || req.headers.authorization !== `Bearer ${CRON_SECRET}`) {
    res.status(401).end();
    return;
  }
  const moment = req.query.moment === 'soir' ? 'soir' : 'matin';
  webpush.setVapidDetails('https://berry-life.vercel.app', VAPID_PUBLIC_KEY!, VAPID_PRIVATE_KEY!);

  let cursor: string | undefined;
  let envoyes = 0;
  do {
    const page = await list({ prefix: 'rappels/', cursor, limit: 100 });
    await Promise.all(page.blobs.map(async (b) => {
      try {
        const lu = await get(b.pathname, { access: 'private', useCache: false });
        if (!lu?.stream) return;
        const fiche = JSON.parse(await new Response(lu.stream).text()) as Fiche;
        if (!fiche[moment] || !adresseValide(fiche.abonnement.endpoint)) return;
        await webpush.sendNotification(fiche.abonnement, JSON.stringify(MESSAGES[moment]), { TTL: 3 * 3600 });
        envoyes++;
      } catch (e: any) {
        // L'appareil n'existe plus : on oublie son adresse.
        if (e?.statusCode === 404 || e?.statusCode === 410) await del(b.pathname);
        else console.log(`[rappels] envoi raté (${e?.statusCode ?? 'erreur'})`);
      }
    }));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  res.status(200).json({ envoyes });
}
