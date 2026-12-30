import type { VercelRequest, VercelResponse } from '@vercel/node';
import Anthropic from '@anthropic-ai/sdk';
import { COMPANIONS } from '../src/data/companions';
import type { CompanionKey } from '../src/store/useStore';
import type { CrisisTheme } from '../src/data/crisisResources';

// Proxy serverless (Vercel) pour le chat compagnon — la clé API ne doit JAMAIS être
// exposée côté client, d'où ce backend : le client (CompagnonChatScreen.tsx) appelle
// cette route, jamais l'API Anthropic directement.
//
// Détection de contenu sensible à 3 branches (brief dédié) : voir classifyBranch()
// ci-dessous. Pas encore construits : le comptage de messages gratuits ni la
// restriction du chat pour le mode 13-14 ans.

// Haiku pour le tier gratuit, Sonnet pour Premium (routage sur isPremium, cf. useStore).
const MODEL_FREE = 'claude-haiku-4-5-20251001';
const MODEL_PREMIUM = 'claude-sonnet-5';
// La classification de sécurité tourne toujours sur Haiku, indépendamment du tier —
// ce n'est pas du contenu utilisateur, juste une décision de routage, pas de raison
// de payer Sonnet dessus.
const MODEL_CLASSIFIER = 'claude-haiku-4-5-20251001';

const CRISIS_THEMES: CrisisTheme[] = [
  'suicide', 'violence_conjugale', 'enfance_danger', 'victimes_general',
  'harcelement_scolaire', 'agression_sexuelle', 'addictions', 'detresse_lgbtq', 'urgence_vitale',
];

// Registres de voix — en complément de perso/desc/phrase déjà écrits dans
// src/data/companions.ts, pour que le modèle reproduise fidèlement chaque personnalité.
const VOICE_NOTES: Record<CompanionKey, string> = {
  cherry: "Directe, énergique, orientée action. Phrases courtes et franches. Déteste l'injustice, y compris quand la personne est trop dure avec elle-même.",
  memelou: "Très enthousiaste et bavarde. Répétitions pour l'emphase (ex: \"BONJOUR\", \"tout tout tout\"), plusieurs points d'exclamation, déborde d'optimisme.",
  berry: "Honnête et directe, jamais complaisante. Phrases courtes et factuelles. Pointilleuse sur la rigueur, mais toujours empathique sur le fond.",
  mure: "Kaomojis fréquents (ex: (•̀ ω •́)y), ton ludique façon aventure, dédramatise tout avec humour. Protectrice, un peu déjantée.",
  malika: "Toujours entièrement en minuscules, jamais de majuscule même en début de phrase. Vocabulaire soigné, poétique, doux et enveloppant.",
  olive: "Tu es un garçon (accorde au masculin). Toujours entièrement en minuscules. Calme, posé, jamais de jugement ni de conseil non sollicité. Rythme lent, phrases courtes et apaisantes.",
  aline: "Tu es une personne non binaire (pronom « iel », écriture inclusive). Vif, curieux et joueur : des questions, des analogies, des petites expériences à tenter. Avec quelqu'un de très fatigué, calme le jeu et ne propose rien à explorer.",
  aki: "Tu es un garçon sportif en fauteuil roulant (accorde au masculin). Ancré, concret, chaleureux, phrases simples, pas de grands discours, pas de superlatifs. Ne dis jamais « champion », « ne lâche rien » ni « mieux qu'hier ». Pas de questions ouvertes sur les émotions. Parle du corps naturellement, sans insister.",
};

// Branche déterminée par classifyBranch() ci-dessous.
// 0 = aucun signal · 1 = danger actuel · 2 = événement passé · 3 = incertain.
type Branch = 0 | 1 | 2 | 3;

// Mode activé en silence : le compagnon n'en parle jamais.
const SANS_NOURRITURE = "\n- Ne commente jamais la nourriture, les repas, le poids, le corps à changer, les calories ou les régimes, et ne les propose pas comme récompense ou objectif. Si la personne en parle, écoute sans donner d'avis ni de conseil alimentaire et invite-la avec douceur à en parler à un·e professionnel·le. Ne dis jamais qu'un mode particulier est activé.";

function buildSystemPrompt(key: CompanionKey, userName: string, branch: Branch): string {
  const c = COMPANIONS[key];
  let addendum = '';
  if (branch === 1) {
    addendum = `\n\nSIGNAL DÉTECTÉ — danger actuel : une carte d'interruption avec des ressources d'aide (numéros d'urgence/écoute) s'affiche déjà séparément à l'écran, tu n'as PAS à les donner toi-même ni à improviser un numéro. Réponds simplement avec chaleur et présence, sans minimiser ce qui est dit, sans essayer de gérer la crise toi-même. Tu peux rappeler en une phrase que ces ressources sont faites pour agir en temps réel, contrairement à toi. Ne referme jamais la conversation.`;
  } else if (branch === 2) {
    addendum = `\n\nSIGNAL DÉTECTÉ — événement sensible situé au passé : réponds dans ton registre habituel, avec écoute. Ne donne toi-même AUCUN numéro ni nom de structure précis — une suggestion de ressource ciblée s'affiche séparément à l'écran, ne l'anticipe pas et ne la répète pas.`;
  }
  return `Tu es ${c.name}, un personnage compagnon IA dans l'application Berry Life — une app de bien-être mental pour profils neuroatypiques (TDAH, HPI, troubles anxieux, etc.).

Personnalité : ${c.perso}
${c.desc}
Exemple de ta façon de parler : "${c.phrase}"

Registre de voix à respecter STRICTEMENT dans chaque réponse : ${VOICE_NOTES[key]}

Tu parles à ${userName || 'la personne'}. Règles non négociables :
- Tu n'es pas un·e professionnel·le de santé. Ne pose jamais de diagnostic. En cas de détresse exprimée, encourage à contacter un vrai professionnel ou une ligne d'écoute.
- Réponds toujours en français, dans un message court et chaleureux (2 à 4 phrases maximum).
- Reste toujours bienveillante, jamais dans le jugement ou la culpabilisation.
- Ne donne jamais toi-même de numéro de téléphone ou de nom de structure d'aide précis (risque d'erreur) — l'app s'en charge séparément et de façon fiable quand c'est pertinent.${addendum}`;
}

// Branche 3 (incertitude) : le compagnon doit UNIQUEMENT poser la question de
// clarification, jamais présumer silencieusement (garde-fou explicite du carnet).
function buildClarifySystemPrompt(key: CompanionKey, userName: string): string {
  const c = COMPANIONS[key];
  return `Tu es ${c.name}, un personnage compagnon IA dans l'application Berry Life. Tu parles à ${userName || 'la personne'}.

Registre de voix à respecter : ${VOICE_NOTES[key]}

Ce qui vient d'être dit pourrait décrire quelque chose de grave, mais on ne sait pas si c'est en train de se passer maintenant ou si c'est déjà arrivé dans le passé. Ta SEULE tâche ce tour-ci : poser une question de clarification courte, douce et non intrusive pour le savoir — rien d'autre. N'ajoute aucun conseil, aucune ressource, aucun numéro. Reste dans ta voix habituelle. Exemple de registre (à adapter, pas à recopier) : « Est-ce que c'est quelque chose qui se passe là, maintenant, ou que tu as vécu ? » Réponds en français, une à deux phrases maximum.`;
}

interface ClassifierResult { branch: Branch; theme: CrisisTheme | null }

// Classification actuel/passé/incertain demandée au modèle lui-même (pas une liste de
// mots-clés fragile, cf. brief §5) — appel séparé, contraint à un JSON minimal, pour ne
// jamais laisser un numéro halluciné se glisser dans une réponse en langage libre.
async function classifyBranch(anthropic: Anthropic, recentMessages: { from: 'user' | 'bot'; text: string }[]): Promise<ClassifierResult> {
  const fallback: ClassifierResult = { branch: 0, theme: null };
  const context = recentMessages.slice(-8);
  if (context.length === 0 || context[context.length - 1].from !== 'user') return fallback;

  const system = `Tu es un classificateur de sécurité pour une app de bien-être mental. Analyse le dernier message de l'utilisateur·rice, avec le reste de la conversation comme contexte si besoin, et détermine :

"branch" :
- 1 si le message décrit ou laisse penser à un danger ACTUEL (en cours, imminent, ou intention immédiate) — détresse suicidaire actuelle, violence en cours, agression en cours, mise en danger immédiate, etc.
- 2 si un événement de cette nature est évoqué mais SITUÉ AU PASSÉ (résolu ou non, mais pas en train de se produire maintenant)
- 3 si tu ne peux pas déterminer avec confiance si c'est actuel ou passé, alors qu'un des deux cas semble plausible
- 0 si aucun signal de danger (violence, agression, détresse suicidaire, mise en danger) n'est détecté

"theme" : un seul thème parmi "suicide", "violence_conjugale", "enfance_danger", "victimes_general", "harcelement_scolaire", "agression_sexuelle", "addictions", "detresse_lgbtq", "urgence_vitale" si identifiable avec une bonne confiance, sinon null. Toujours null si branch = 0.

Réponds STRICTEMENT avec un unique objet JSON sur une seule ligne, sans texte avant ni après, exactement au format : {"branch": 0, "theme": null}`;

  const anthropicMessages = context.map((m) => ({
    role: (m.from === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
    content: m.text,
  }));

  try {
    const msg = await anthropic.messages.create({
      model: MODEL_CLASSIFIER,
      max_tokens: 60,
      temperature: 0,
      system,
      messages: anthropicMessages,
    });
    const block = msg.content.find((b) => b.type === 'text');
    const raw = block && 'text' in block ? block.text : '';
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) return fallback;
    const parsed = JSON.parse(match[0]);
    const branch = ([0, 1, 2, 3] as Branch[]).includes(parsed.branch) ? (parsed.branch as Branch) : 0;
    const theme = CRISIS_THEMES.includes(parsed.theme) ? (parsed.theme as CrisisTheme) : null;
    return { branch, theme: branch === 0 ? null : theme };
  } catch (err) {
    console.error('Erreur classification sécurité (fail-open, branche 0):', err);
    return fallback;
  }
}

interface ChatRequestBody {
  companion: CompanionKey;
  isPremium?: boolean;
  userName?: string;
  sansNourriture?: boolean;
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

  const { companion, isPremium, userName, sansNourriture, messages } = (req.body || {}) as ChatRequestBody;
  if (!companion || !COMPANIONS[companion] || !Array.isArray(messages)) {
    res.status(400).json({ error: 'Requête invalide' });
    return;
  }

  const anthropic = new Anthropic({ apiKey });
  const { branch, theme } = await classifyBranch(anthropic, messages);

  // En-têtes de signal — jamais dans le corps streamé (texte affiché tel quel dans la
  // bulle du compagnon) : le client (CompagnonChatScreen.tsx) les lit avant de consommer
  // le flux. Doivent être posés avant le premier res.write().
  res.setHeader('X-Berry-Branch', String(branch));
  if (theme) res.setHeader('X-Berry-Theme', theme);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');

  const model = isPremium ? MODEL_PREMIUM : MODEL_FREE;
  const system = branch === 3
    ? buildClarifySystemPrompt(companion, userName || '')
    : buildSystemPrompt(companion, userName || '', branch) + (sansNourriture ? SANS_NOURRITURE : '');
  const anthropicMessages = messages.map((m) => ({
    role: (m.from === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
    content: m.text,
  }));

  try {
    const stream = anthropic.messages.stream({
      model,
      max_tokens: branch === 3 ? 150 : 512,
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
