import { useStore } from '../../store/useStore';
import { CORPS_EXEMPLE, CORPS_MAX, DOULEUR_EXEMPLE, DOULEURS } from './exemples';

export type NomJauge = 'tete' | 'corps' | 'douleur';
export const NOMS: Record<NomJauge, string> = { tete: 'Ma tête', corps: 'Mon corps', douleur: 'Ma douleur' };

export interface EtatJauge {
  nom: NomJauge;
  /** Ce qui est écrit : « 8 sur 12 », « gênante ». */
  valeur: string;
  pleines: number;
  total: number;
  /** « Masquer si trop bas » : le mot remplace les cases. */
  cache?: boolean;
}

const sur = (n: number, max: number) => `${n}\u00A0sur\u00A0${max}`;

/** La tête est le grand bocal, lu dans le store. Au-delà de 20 bonbons, dix cases le résument. */
function jaugeTete(reste: number, max: number, masquer: boolean): EtatJauge {
  const cache = masquer && reste <= 2;
  const total = max > 20 ? 10 : Math.max(1, max);
  const plein = Math.max(0, Math.min(reste, max));
  const pleines = max > 20 ? Math.max(plein ? 1 : 0, Math.round((plein / max) * 10)) : plein;
  return { nom: 'tete', valeur: cache ? 'doucement' : sur(reste, max), pleines, total, cache };
}

export function useJauges(corps = CORPS_EXEMPLE, douleur = DOULEUR_EXEMPLE): Record<NomJauge, EtatJauge> {
  const reste = useStore(s => s.bonbonsCurrent);
  const max = useStore(s => s.bonbonsMax);
  const masquer = useStore(s => s.hideIfLow);
  return {
    tete: jaugeTete(reste, max, masquer),
    corps: { nom: 'corps', valeur: sur(corps, CORPS_MAX), pleines: corps, total: CORPS_MAX },
    douleur: { nom: 'douleur', valeur: DOULEURS[douleur], pleines: douleur, total: DOULEURS.length - 1 },
  };
}
