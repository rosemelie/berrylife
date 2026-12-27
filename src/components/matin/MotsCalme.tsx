import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, Etiquette, Fleche, LienDiscret } from '../boutons';
import { Question } from './ressentis';

interface Props {
  haut: number;
  bas: number;
  questions: Question[];
  choisis: string[];
  toucher: (id: string) => void;
  finir: () => void;
  passer: () => void;
  retour: () => void;
}

/** Tous les ressentis sur une seule page, sans nourriture. */
export function MotsCalme({ haut, bas, questions, choisis, toucher, finir, passer, retour }: Props) {
  const { text } = useBerryStyle();
  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.colonne, { paddingTop: haut + 62 }]}>
        <Text accessibilityRole="header" style={[text(25, berryFonts.titre), { color: c.titre }]}>Et là, tu te sens…</Text>
        {questions.map(q => (
          <View key={q.id} accessibilityLabel={q.question} style={styles.groupe}>
            <Text accessibilityRole="header" style={[text(18, berryFonts.titre), { color: q.couleur }]}>{q.court}</Text>
            <View style={styles.mots}>
              {q.mots.map(({ id, mot }) => <Etiquette key={id} label={mot} selected={choisis.includes(id)} onPress={() => toucher(id)} />)}
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={[styles.retour, { top: haut + 8 }]}><Fleche sens="gauche" forme="trait" label="Revenir à la nuit" onPress={retour} /></View>
      <View style={[styles.boutons, { paddingBottom: bas + 10 }]}>
        <BoutonPrincipal label="C’est prêt" onPress={finir} style={styles.bouton} />
        {!choisis.length && <LienDiscret label="Je passe" onPress={passer} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  colonne: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 18, paddingBottom: 18, gap: 14 },
  groupe: { gap: 8 },
  mots: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  retour: { position: 'absolute', left: 8 },
  boutons: { alignItems: 'center', paddingTop: 8 },
  bouton: { width: 245 },
});
