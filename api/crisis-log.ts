import type { VercelRequest, VercelResponse } from '@vercel/node';

// Log interne branche 1 (brief §2) : horodatage + branche déclenchée UNIQUEMENT, jamais
// le contenu du message — pour amélioration produit seulement, jamais présenté comme
// une surveillance active (aucune alerte humaine, cf. brief). Appelé de façon
// asynchrone/fire-and-forget par le client, sans bloquer l'affichage de la carte
// d'interruption.
//
// ⚠️ Placeholder : il n'y a pas encore de base de données câblée dans ce projet (pas de
// client Supabase dans le code malgré la mention dans le cahier des charges — voir
// CHAUDRON-NOTES d'une session précédente). En attendant une vraie table Supabase,
// ceci écrit dans les logs de la fonction Vercel, consultables depuis le dashboard —
// pas une persistance durable ni interrogeable, à remplacer avant tout usage produit réel.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const { branch } = (req.body || {}) as { branch?: number };
  if (branch !== 1) {
    res.status(400).json({ error: 'Requête invalide' });
    return;
  }
  console.log(`[crisis-log] ${new Date().toISOString()} branche=${branch}`);
  res.status(204).end();
}
