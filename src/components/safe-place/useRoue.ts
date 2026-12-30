import { useState } from 'react';
import { EmotionRoue, resultatRoue } from '../../data/roue-emotions';

const DEPART = 2;

/** La roue des émotions : une ou deux émotions, leur niveau de 1 à 5, et le mot qui en sort. */
export function useRoue() {
  const [wSel1, setWSel1] = useState<EmotionRoue | null>(null);
  const [wSel2, setWSel2] = useState<EmotionRoue | null>(null);
  const [wInt1, setInt1] = useState(DEPART);
  const [wInt2, setWInt2] = useState(DEPART);
  const eclipse = wSel1 !== null && wSel1 === wSel2;

  const wTap = (id: EmotionRoue) => {
    if (!wSel1) { setWSel1(id); return; }
    if (!wSel2) {
      setWSel2(id);
      // Deux fois la même : une seule jauge à l'écran, donc un seul niveau.
      if (id === wSel1) setWInt2(wInt1);
      return;
    }
    setWSel1(id); setWSel2(null);
  };
  const setWInt1 = (niveau: number) => {
    setInt1(niveau);
    if (eclipse) setWInt2(niveau);
  };
  const wReset = () => { setWSel1(null); setWSel2(null); setInt1(DEPART); setWInt2(DEPART); };

  const resultat = wSel1 ? resultatRoue(wSel1, wInt1, wSel2, wInt2) : null;
  return { wSel1, wSel2, wInt1, wInt2, setWInt1, setWInt2, eclipse, resultat, wTap, wReset };
}

export type Roue = ReturnType<typeof useRoue>;
