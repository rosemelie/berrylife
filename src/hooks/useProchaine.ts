import { variationDe } from '../components/commode/preparation';
import { parOuCommencer, ranger } from '../components/quetes/types';
import { pointFait, useStore } from '../store/useStore';

/** La quête par où commencer. Rien avant le questionnaire du matin. */
export function useProchaine() {
  const s = useStore();
  if (!pointFait(s)) return undefined;
  return parOuCommencer(ranger(s.todayBasket, s.todayDoneIds, s.todaySkippedIds).faire, s.bonbonsCurrent, q => variationDe(q, s.reglesModeActive, s.sickModeActive));
}
