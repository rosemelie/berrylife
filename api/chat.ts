import type { VercelRequest, VercelResponse } from '@vercel/node';
import Anthropic from '@anthropic-ai/sdk';
import { COMPANIONS } from '../src/data/companions';
import type { CompanionKey } from '../src/store/useStore';

// Proxy serverless (Vercel) pour le chat compagnon — la clé API ne doit JAMAIS être
// exposée côté client, d'où ce backend : le client (CompagnonChatScreen.tsx) appelle
// cette route, jamais l'API Anthropic directement.
//
// Squelette uniquement : pas encore la détection de contenu sensible à 3 branches, le
// comptage de messages gratuits, ni la restriction du chat pour le mode 13-14 ans —
// ces garde-fous restent entièrement à construire dans une étape suivante. Ce fichier
// ne fait que router vers le bon modèle et streamer la réponse.

// Haiku pour le tier gratuit, Sonnet pour Premium (routage sur isPremium, cf. useStore).
const MODEL_FREE = 'claude-haiku-4-5-20251001';
const MODEL_PREMIUM = 'claude-sonnet-5';

// Registres de voix — en complément de perso/desc/phrase déjà écrits dans
// src/data/companions.ts, pour que le modèle reproduise fidèlement chaque personnalité.
const VOICE_NOTES: Record<CompanionKey, string> = {
  cherry: "Directe, énergique, orientée action. Phrases courtes et franches. Déteste l'injustice, y compris quand la personne est trop dure avec elle-même.",
  memelou: "Très enthousiaste et bavarde. Répétitions pour l'emphase (ex: \"BONJOUR\", \"tout tout tout\"), plusieurs points d'exclamation, déborde d'optimisme.",
  berry: "Honnête et directe, jamais complaisante. Phrases courtes et factuelles. Pointilleuse sur la rigueur, mais toujours empathique sur le fond.",
  mure: "Kaomojis fréquents (ex: (•̀ ω •́)y), ton ludique façon aventure, dédramatise tout avec humour. Protectrice, un peu déjantée.",
  malika: "Toujours entièrement en minuscules, jamais de majuscule même en début de phrase. Vocabulaire soigné, poétique, doux et enveloppant.",
  olive: "Toujours entièrement en minuscules. Calme, posée, jamais de jugement ni de conseil non sollicité. Rythme lent, phrases courtes et apaisantes.",
};

function buildSystemPrompt(key: CompanionKey, userName: string): string {
  const c = COMPANIONS[key];
  return `Tu es ${c.name}, une compagnonne IA dans l'application Berry Life — une app de bien-être mental pour profils neuroatypiques (TDAH, HPI, troubles anxieux, etc.).

Personnalité : ${c.perso}
${c.desc}
Exemple de ta façon de parler : "${c.phrase}"

Registre de voix à respecter STRICTEMENT dans chaque réponse : ${VOICE_NOTES[key]}

Tu parles à ${userName || 'la personne'}. Règles non négociables :
- Tu n'es pas un·e professionnel·le de santé. Ne pose jamais de diagnostic. En cas de détresse exprimée, encourage à contacter un vrai professionnel ou une ligne d'écoute.
- Réponds toujours en français, dans un message court et chaleureux (2 à 4 phrases maximum).
- Reste toujours bienveillante, jamais dans le jugement ou la culpabilisation.`;
}

interface ChatRequestBody {
  companion: CompanionKey;
  isPremium?: boolean;
  userName?: string;
  messages: { from: 'user' | 'bot'; text: string }[];
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'ANTHROPIC_API_KEY manquante côté serveur' });
    return;
  }

  const { companion, isPremium, userName, messages } = (req.body || {}) as ChatRequestBody;
  if (!companion || !COMPANIONS[companion] || !Array.isArray(messages)) {
    res.status(400).json({ error: 'Requête invalide' });
    return;
  }

  const model = isPremium ? MODEL_PREMIUM : MODEL_FREE;
  const system = buildSystemPrompt(companion, userName || '');
  const anthropicMessages = messages.map((m) => ({
    role: (m.from === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
    content: m.text,
  }));

  // Réponse en texte brut streamé au fur et à mesure (pas de format SSE structuré —
  // le client lit le corps de la réponse au fil de l'eau, voir CompagnonChatScreen.tsx).
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');

  const anthropic = new Anthropic({ apiKey });

  try {
    const stream = anthropic.messages.stream({
      model,
      max_tokens: 512,
      system,
      messages: anthropicMessages,
    });
    stream.on('text', (delta) => { res.write(delta); });
    await stream.finalMessage();
  } catch (err) {
    console.error('Erreur appel Claude API:', err);
    if (!res.headersSent) res.status(500);
    res.write("\n\n[Erreur : je n'ai pas pu répondre. Réessaie dans un instant 💜]");
  } finally {
    res.end();
  }
}
