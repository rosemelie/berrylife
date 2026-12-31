import React, { useState } from 'react';
import { Text } from '../../nuit/rn';
import { ALL_QUESTS, INDISPENSABLES, PETIT_REPAS, VRAI_REPAS } from '../../data/quetes';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, LienDiscret } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { Ligne } from '../entree/FenetreReglages';
import { lavande } from './bonbons';
import { BoutonLavande } from './BoutonsLavande';
import { CALME } from './dessins';

/** Les repas restent automatiques : un vrai, ou un petit quelque chose selon l'énergie. */
const ROUTINES = ALL_QUESTS.filter(q => q.type === 'routine' && q.id !== VRAI_REPAS && q.id !== PETIT_REPAS);

export function FenetreRoutines({ onFermer }: { onFermer: () => void }) {
  const { calm, text } = useBerryStyle();
  const Bouton = calm ? BoutonLavande : BoutonPrincipal;
  const { mesRoutines, setMesRoutines } = useStore();
  const [choix, setChoix] = useState<number[]>(mesRoutines ?? INDISPENSABLES);
  const basculer = (id: number) => setChoix(avant => (avant.includes(id) ? avant.filter(x => x !== id) : [...avant, id]));
  return (
    <Fenetre titre="Mes routines" visible onFermer={onFermer}>
      <Text style={[text(15, berryFonts.bouton), { color: c.secondaire, textAlign: 'center' }]}>
        Elles seront proposées à chaque point du matin, si tu as assez d’énergie.
      </Text>
      <>{ROUTINES.map(q => <Ligne key={q.id} label={q.label} actif={choix.includes(q.id)} onChange={() => basculer(q.id)} />)}</>
      <Bouton label="Garder ces routines" onPress={() => { setMesRoutines(choix); onFermer(); }} />
      {!!mesRoutines && <LienDiscret label="Revenir au hasard" onPress={() => { setMesRoutines(null); onFermer(); }} {...(calm && { vague: CALME.vague, couleur: lavande.lien })} />}
    </Fenetre>
  );
}
