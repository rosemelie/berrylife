import React from 'react';
import { useTexteEntree } from '../../hooks/useTexteEntree';
import { AppLanguage, useStore } from '../../store/useStore';
import { BoutonPrincipal, ReponseSecondaire } from '../boutons';
import { Fenetre } from './Fenetre';

const LANGUES: { code: AppLanguage; nom: string; bientot: string }[] = [
  { code: 'fr', nom: 'Français', bientot: 'Français' },
  { code: 'en', nom: 'English', bientot: 'English, bientôt' },
  { code: 'es', nom: 'Español', bientot: 'Español, pronto' },
];

/** La page Overstimulated existe en trois langues. En Normal, seul le français est prêt. */
export function FenetreLangue({ visible, onFermer }: { visible: boolean; onFermer: () => void }) {
  const { appLanguage, setAppLanguage, overstimulatedMode } = useStore();
  const t = useTexteEntree();
  const actuelle = overstimulatedMode ? appLanguage : 'fr';
  const valider = () => { setAppLanguage(actuelle); onFermer(); };
  return (
    <Fenetre titre={t.langue} visible={visible} onFermer={onFermer}>
      {LANGUES.map(({ code, nom, bientot }) => {
        const prete = overstimulatedMode || code === 'fr';
        return (
          <ReponseSecondaire
            key={code} label={prete ? nom : bientot} selected={code === actuelle} disabled={!prete}
            onPress={() => setAppLanguage(code)}
          />
        );
      })}
      <BoutonPrincipal label={t.ok} onPress={valider} />
    </Fenetre>
  );
}
