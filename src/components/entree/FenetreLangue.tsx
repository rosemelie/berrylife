import React from 'react';
import { useTexteEntree } from '../../hooks/useTexteEntree';
import { AppLanguage, useStore } from '../../store/useStore';
import { BoutonPrincipal, ReponseSecondaire } from '../boutons';
import { Fenetre } from './Fenetre';

const LANGUES: { code: AppLanguage; nom: string }[] = [
  { code: 'fr', nom: 'Français' },
  { code: 'en', nom: 'English' },
  { code: 'es', nom: 'Español' },
];

/** La première page existe en trois langues, dans les deux modes. */
export function FenetreLangue({ visible, onFermer }: { visible: boolean; onFermer: () => void }) {
  const { appLanguage, setAppLanguage } = useStore();
  const t = useTexteEntree();
  return (
    <Fenetre titre={t.langue} visible={visible} onFermer={onFermer}>
      {LANGUES.map(({ code, nom }) => (
        <ReponseSecondaire key={code} label={nom} selected={code === appLanguage} onPress={() => setAppLanguage(code)} />
      ))}
      <BoutonPrincipal label={t.ok} onPress={onFermer} />
    </Fenetre>
  );
}
