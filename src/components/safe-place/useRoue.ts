import { useState } from 'react';
import { WHEEL_BG, WHEEL_DESCS, WHEEL_EMOS, WHEEL_MEANING, WHEEL_MX, WHEEL_TIP } from './donneesEmotions';

/**
 * La roue des émotions : une ou deux émotions, leur intensité, et le mot qui en sort.
 * `wDefinition`, `wBerryTip` et `wBgColor` sont gardés, mais ne sont pas affichés dans le nouveau dessin.
 */
export function useRoue() {
  const [wSel1, setWSel1] = useState<string | null>(null);
  const [wSel2, setWSel2] = useState<string | null>(null);
  const [wInt1, setWInt1] = useState(2);
  const [wInt2, setWInt2] = useState(2);

  // Règle : l'émotion à l'intensité la plus haute (1-5) donne le mot principal ;
  // la plus faible devient une simple nuance textuelle, jamais un mot à part entière.
  // Si les intensités sont égales → résultat "moyenne + moyenne" de la matrice.
  const wIsEclipse = wSel1 !== null && wSel1 === wSel2;
  const wIsTie = !!(wSel1 && wSel2 && !wIsEclipse && wInt1 === wInt2);
  const wDominantId = wSel1 && wSel2 && !wIsEclipse && !wIsTie ? (wInt1 > wInt2 ? wSel1 : wSel2) : null;
  const wWeakId = wDominantId ? (wDominantId === wSel1 ? wSel2 : wSel1) : null;
  const wDominantVal = wDominantId ? (wDominantId === wSel1 ? wInt1 : wInt2) : null;

  const wResult = wSel1 && wSel2
    ? ((wIsEclipse || wIsTie) ? WHEEL_MX[wSel1]?.[wSel2] ?? null : WHEEL_EMOS.find(e => e.id === wDominantId)?.label ?? null)
    : null;

  // Échelle d'intensité 1-5 uniquement (jamais sur 10)
  const wIntensityValue = wIsEclipse ? Math.min(5, Math.max(wInt1, wInt2) + 1) : wIsTie ? wInt1 : (wDominantVal ?? 1);
  const wDescIdx = wIntensityValue <= 2 ? 0 : wIntensityValue === 3 ? 1 : 2;
  const wIntensity = wIntensityValue <= 2 ? 'légère' : wIntensityValue === 3 ? 'modérée' : wIntensityValue === 4 ? 'intense' : 'très intense';
  const wDesc = wResult && WHEEL_DESCS[wResult] ? WHEEL_DESCS[wResult][wDescIdx] : null;
  const wBgColor = wResult ? (WHEEL_BG[wResult] || '#FEEEFC') : '#FEEEFC';

  // Émotion de référence pour le sens/tip/genre : la dominante, ou celle de l'éclipse/égalité
  const wMeaningId = wIsEclipse || !wDominantId ? wSel1 : wDominantId;

  // Accord de genre — nécessaire depuis que le résultat peut être une émotion de base masculine
  // (dégoût, ennui, embarras, calme) et pas seulement un mot composé féminin de la matrice.
  const WHEEL_MASC = new Set(['degout', 'ennui', 'embarras', 'calme']);
  const wIsMasc = wMeaningId ? WHEEL_MASC.has(wMeaningId) : false;
  const wIntensityAdj = (word: string | null) => {
    if (!word) return word;
    if (wIsEclipse) return `Éclipse de ${word.toLowerCase()}`;
    if (wIntensity === 'légère') return `${wIsMasc ? 'Léger' : 'Légère'} ${word.toLowerCase()}`;
    if (wIntensity === 'modérée') return word;
    if (wIntensity === 'intense') return `${word} ${wIsMasc ? 'profond' : 'profonde'}`;
    return `${word} ${wIsMasc ? 'total' : 'totale'}`;
  };

  const wWeakLabel = wWeakId ? WHEEL_EMOS.find(e => e.id === wWeakId)?.label : null;
  const wDisplayResult = wIntensityAdj(wResult);
  const wNoteText = wWeakLabel && wResult ? `avec une note de ${wWeakLabel.toLowerCase()}` : null;

  // Définition accessible + Berry Tip — construites à partir des émotions de base, jamais du mot
  // composé seul, pour rester compréhensible même sans connaître la roue de Plutchik.
  // Ordre : définition du terme → contexte de la combinaison → signal corporel → nuance d'intensité.
  const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
  const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const wDefinition: string[] = [];
  if (wResult && wSel1 && wSel2) {
    // Définition du terme obtenu, indépendante de l'intensité choisie
    if (WHEEL_DESCS[wResult]) wDefinition.push(`${wResult} désigne ${lowerFirst(WHEEL_DESCS[wResult][1])}`);

    const dominantLabel = wIsEclipse ? WHEEL_EMOS.find(e => e.id === wSel1)?.label : wIsTie ? null : WHEEL_EMOS.find(e => e.id === wDominantId)?.label;
    if (dominantLabel) {
      wDefinition.push(`Ton émotion principale est ${dominantLabel.toLowerCase()}${wWeakLabel ? `, colorée par un léger voile de ${wWeakLabel.toLowerCase()}` : ''}.`);
    } else if (wIsEclipse) {
      wDefinition.push(`${WHEEL_EMOS.find(e => e.id === wSel1)?.label} est si présente qu'elle occupe tout l'espace, sans aucune autre émotion pour la nuancer.`);
    } else {
      const l1 = WHEEL_EMOS.find(e => e.id === wSel1)?.label?.toLowerCase();
      const l2 = WHEEL_EMOS.find(e => e.id === wSel2)?.label?.toLowerCase();
      wDefinition.push(upperFirst(`${l1} et ${l2} cohabitent ici à égalité, sans que l'un ne prenne le dessus sur l'autre.`));
    }
    if (wMeaningId && WHEEL_MEANING[wMeaningId]) wDefinition.push(WHEEL_MEANING[wMeaningId]);
    if (wDesc && wDescIdx !== 1) wDefinition.push(wDesc);
  }
  const wBerryTip = wMeaningId ? WHEEL_TIP[wMeaningId] : null;

  const wTap = (id: string) => {
    if (!wSel1) { setWSel1(id); return; }
    if (!wSel2) { setWSel2(id); return; }
    setWSel1(id); setWSel2(null);
  };

  const wReset = () => { setWSel1(null); setWSel2(null); setWInt1(2); setWInt2(2); };

  return { wSel1, wSel2, wInt1, wInt2, setWInt1, setWInt2, wDisplayResult, wNoteText, wDesc, wDefinition, wBerryTip, wBgColor, wTap, wReset };
}

export type Roue = ReturnType<typeof useRoue>;
