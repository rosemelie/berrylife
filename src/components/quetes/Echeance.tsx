import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Pressable, Text, View } from '../../nuit/rn';
import { ecartJours, nomEcheance } from '../../data/echeance';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { effectiveDateStr, useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { MoinsPlus } from '../boutons';

/** « Pour quand ? » : pas de date, aujourd'hui, demain, ou un autre jour. `valeur` vide : pas de date. */
export function ChoixEcheance({ valeur, onChange }: { valeur: string; onChange: (v: string) => void }) {
  const { text } = useBerryStyle();
  const heure = useStore(s => s.bonbonResetHour);
  const jour = (n: number) => effectiveDateStr(heure, n);
  const dans = valeur ? ecartJours(valeur, jour(0)) : null;
  const [autre, setAutre] = useState(dans !== null && dans !== 0 && dans !== 1);
  const choix = (label: string, coche: boolean, onPress: () => void) => (
    <Pressable key={label} accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: coche }} aria-checked={coche} onPress={onPress} style={[styles.choix, coche && styles.choisi]}>
      <Text style={[text(14.5, berryFonts.bouton), styles.centre, { color: coche ? c.blanc : c.texte }]}>{label}</Text>
    </Pressable>
  );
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
  rangee: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  choix: { minHeight: 44, paddingHorizontal: 12, borderRadius: 14, borderWidth: 2, borderColor: '#D9254A', backgroundColor: c.blanc, alignItems: 'center', justifyContent: 'center' },
  choisi: { backgroundColor: '#D9254A' },
  centre: { textAlign: 'center' },
});
