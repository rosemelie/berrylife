import { AppLanguage } from '../store/useStore';

// Textes de l'écran "Mes domaines" (Parcours) et du retour éphémère au moment
// du gain d'XP (QuetesScreen) — brief stats phase 2, 3 sept 2026. Gabarits à
// accolades ({amount}, {stat}, {rank}, {n}) remplacés via .replace(), même
// convention que welcomeGreeting dans OnboardingScreen.
export const STATS_TEXT: Record<AppLanguage, {
  sectionTitle: string;
  xpSuffix: string;
  nextRankHint: string; // "Encore {n} XP avant rang {rank}"
  maxRankHint: string;
  dormantLabel: string;
  gain: string; // "+{amount} {stat}"
  rankUp: string; // "{stat} passe rang {rank}"
}> = {
  fr: {
    sectionTitle: 'Mes domaines',
    xpSuffix: 'XP',
    nextRankHint: 'Encore {n} XP avant rang {rank}',
    maxRankHint: 'Rang S atteint',
    dormantLabel: 'au repos',
    gain: '+{amount} {stat}',
    rankUp: '{stat} passe rang {rank}',
  },
  en: {
    sectionTitle: 'My domains',
    xpSuffix: 'XP',
    nextRankHint: '{n} XP to rank {rank}',
    maxRankHint: 'Rank S reached',
    dormantLabel: 'resting',
    gain: '+{amount} {stat}',
    rankUp: '{stat} reaches rank {rank}',
  },
  es: {
    sectionTitle: 'Mis dominios',
    xpSuffix: 'XP',
    nextRankHint: 'Faltan {n} XP para el rango {rank}',
    maxRankHint: 'Rango S alcanzado',
    dormantLabel: 'en reposo',
    gain: '+{amount} {stat}',
    rankUp: '{stat} alcanza el rango {rank}',
  },
};
