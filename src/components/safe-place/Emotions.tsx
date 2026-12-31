import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Pastille } from '../boutons';
import { MotJuste } from './MotJuste';
import { PageViolette } from './PageViolette';
import { RoueEmotions } from './RoueEmotions';
import type { Aller } from './pages';
import { Roue } from './useRoue';

const VUES = [{ id: 'roue', label: 'La roue' }, { id: 'mot', label: 'Le mot juste' }] as const;

/** 5 et 6. Mes émotions. */
export function Emotions({ roue, aller, retour }: { roue: Roue; aller: Aller; retour: () => void }) {
  const [vue, setVue] = useState<'roue' | 'mot'>('roue');
  return (
    <PageViolette titre="Mes émotions" retour={retour} sansEtoiles={vue === 'roue'}>
      <View style={styles.haut}><Pastille egales label="Comment chercher ton émotion" options={VUES} actif={vue} onChange={setVue} style={styles.pastille} /></View>
      {vue === 'roue' ? <RoueEmotions roue={roue} aide={() => aller('aide')} /> : <MotJuste aller={aller} />}
    </PageViolette>
  );
}

const styles = StyleSheet.create({
  haut: { paddingHorizontal: 20, paddingTop: 6 },
  pastille: { width: 326, maxWidth: '100%', alignSelf: 'center', minHeight: 48 },
});
