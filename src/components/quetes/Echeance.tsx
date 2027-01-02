import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { View } from '../../nuit/rn';
import { ecartJours, nomEcheance } from '../../data/echeance';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { effectiveDateStr, useStore } from '../../store/useStore';
import { MoinsPlus, ReponseSecondaire } from '../boutons';
import { ReponseLavande } from './BoutonsLavande';

/** « Pour quand ? » : pas de date, aujourd'hui, demain, ou un autre jour. `valeur` vide : pas de date. */
export function ChoixEcheance({ valeur, onChange }: { valeur: string; onChange: (v: string) => void }) {
  const { calm } = useBerryStyle();
  const heure = useStore(s => s.bonbonResetHour);
  const jour = (n: number) => effectiveDateStr(heure, n);
  const dans = valeur ? ecartJours(valeur, jour(0)) : null;
  const [autre, setAutre] = useState(dans !== null && dans !== 0 && dans !== 1);
  const Reponse = calm ? ReponseLavande : ReponseSecondaire;
  const choix = (label: string, coche: boolean, onPress: () => void) => <Reponse compact label={label} selected={coche} onPress={onPress} style={styles.choix} />;
  return (
    <View style={styles.bloc}>
      <View style={styles.rangee} accessibilityRole="radiogroup" accessibilityLabel="Pour quand ?">
        {choix('Pas de date', !valeur && !autre, () => { setAutre(false); onChange(''); })}
        {choix('Aujourd’hui', dans === 0 && !autre, () => { setAutre(false); onChange(jour(0)); })}
        {choix('Demain', dans === 1 && !autre, () => { setAutre(false); onChange(jour(1)); })}
        {choix('Un autre jour', autre, () => { setAutre(true); onChange(jour(Math.max(2, dans ?? 7))); })}
      </View>
      {autre && !!valeur && (
        <MoinsPlus nom="Jour d’échéance" valeur={dans ?? 7} min={0} max={365} affichage={nomEcheance(valeur, jour(0))} onChange={n => onChange(jour(n))} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: 8 },
  rangee: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choix: { flexGrow: 1, flexBasis: '45%' },
});
