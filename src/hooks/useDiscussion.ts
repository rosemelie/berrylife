import { useMemo, useRef, useState } from 'react';
import { phraseBonjour } from '../data/dessinsCompagnons';
import type { CrisisTheme } from '../data/crisisResources';
import { useStore } from '../store/useStore';

// Backend proxy (api/chat.ts, Vercel serverless) — jamais d'appel direct à l'API Anthropic
// depuis le client, la clé n'existe que côté serveur. Vide = chemin relatif /api/chat (le
// déploiement web sert l'app et l'API depuis le même domaine) ; à renseigner uniquement
// pour un futur build natif ou pour pointer vers une instance `vercel dev` locale.
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || '';

export const DAILY_MSG_LIMIT = 20;

/** Sans réponse après ce délai, on abandonne pour ne pas bloquer la discussion. */
const DELAI_MAX_MS = 60_000;

// resourceTheme : posé sur un message bot précis quand la détection à 3 branches
// (api/chat.ts) classe le tour en branche 2 (événement passé) — affiche une suggestion
// de ressource ciblée sous CE message, jamais un numéro écrit par le modèle lui-même.
export interface ChatMsg {
  from: 'user' | 'bot';
  text: string;
  resourceTheme?: CrisisTheme | null;
  /** Réponse à un signal de détresse (branches 1, 2 et 3) : jamais coupée en plusieurs bulles. */
  entier?: boolean;
}

/** Messages, limite du jour et détection de détresse pour la page « Parler à son compagnon ». */
export function useDiscussion() {
  const { companion, userName, isPremium } = useStore();
  const bonjour = useMemo<ChatMsg>(() => ({ from: 'bot', text: phraseBonjour(companion, userName) }), [companion, userName]);
  const [echanges, setEchanges] = useState<ChatMsg[]>([]);
  const [sentCount, setSentCount] = useState(0);
  const [attente, setAttente] = useState(false);
  const occupe = useRef(false);

  // Détection de contenu sensible à 3 branches (brief dédié) — branche 1 déclenche la
  // carte d'interruption, épinglée pour le reste de la session une fois apparue (jamais
  // remise à zéro silencieusement, cf. brief : "reste visible/épinglée").
  const [crisisActive, setCrisisActive] = useState(false);
  const [crisisTheme, setCrisisTheme] = useState<CrisisTheme | null>(null);

  const limitReached = sentCount >= DAILY_MSG_LIMIT;
  const messages = useMemo(() => [bonjour, ...echanges], [bonjour, echanges]);

  /** Renvoie faux si le message n'est pas parti (vide, limite atteinte, réponse en cours). */
  const envoyer = (brut: string): boolean => {
    const text = brut.trim();
    if (!text || limitReached || occupe.current) return false;
    occupe.current = true;
    setAttente(true);
    const history: ChatMsg[] = [...messages, { from: 'user', text }];
    setEchanges(e => [...e, { from: 'user', text }]);
    setSentCount(c => c + 1);
    demander(history).then(reponse => {
      setEchanges(e => [...e, reponse]);
      occupe.current = false;
      setAttente(false);
    });
    return true;
  };

  const demander = async (history: ChatMsg[]): Promise<ChatMsg> => {
    const abandon = new AbortController();
    const minuteur = setTimeout(() => abandon.abort(), DELAI_MAX_MS);
    try {
      const res = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companion, isPremium, userName, sansNourriture: !!useStore.getState().tcaModeDepuis, messages: history.map(({ from, text }) => ({ from, text })) }),
        signal: abandon.signal,
      });
      // Le serveur de dev Metro (npm run web) n'exécute pas les fonctions serverless Vercel :
      // une route /api inconnue y répond en 200 avec le HTML de l'app (fallback SPA), pas une
      // vraie 404 — sans ce garde-fou, ce HTML s'afficherait tel quel dans la bulle du
      // compagnon. Un vrai backend renvoie toujours text/plain (voir api/chat.ts).
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !res.body || !contentType.includes('text/plain')) {
        throw new Error(`Réponse inattendue (HTTP ${res.status}, ${contentType})`);
      }

      // Signal de sécurité — jamais dans le corps du message (voir api/chat.ts), lu ici
      // avant de consommer le flux : la carte s'affiche tout de suite, sans attendre la
      // réponse. branch=1 épingle la carte d'interruption ; branch=2 accroche une
      // suggestion de ressource ciblée sous CE message une fois reçu.
      const branch = Number(res.headers.get('X-Berry-Branch') || '0');
      const theme = (res.headers.get('X-Berry-Theme') as CrisisTheme | null) || null;
      if (branch === 1) {
        setCrisisActive(true);
        setCrisisTheme(theme);
        // Fire-and-forget — ne bloque jamais l'affichage, aucune conséquence si ça échoue.
        fetch(`${API_BASE_URL}/api/crisis-log`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ branch: 1 }),
        }).catch(() => {});
      }

      // La réponse arrive petit à petit ; on ne l'affiche qu'une fois complète, pour
      // pouvoir la couper en bulles et pour que rien ne bouge en mode Overstimulated.
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
      }
      if (!acc.trim()) throw new Error('Réponse vide');
      return { from: 'bot', text: acc.trim(), entier: branch !== 0, ...(branch === 2 && { resourceTheme: theme }) };
    } catch {
      return { from: 'bot', text: "Désolée, je n'ai pas pu répondre — réessaie dans un instant 💜" };
    } finally {
      clearTimeout(minuteur);
    }
  };

  return { messages, envoyer, attente, reste: DAILY_MSG_LIMIT - sentCount, limitReached, crisisActive, crisisTheme };
}
