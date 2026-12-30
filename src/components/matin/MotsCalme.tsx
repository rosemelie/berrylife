import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonsPage, Etiquette } from '../boutons';
import { Question } from './ressentis';

interface Props {
  haut: number;
  questions: Question[];
  choisis: string[];
  avis: string | null;
  toucher: (id: string) => void;
  finir: () => void;
  passer: () => void;
  retour: () => void;
}

/** Tous les ressentis sur une seule page, sans nourriture. */
export function MotsCalme({ haut, questions, choisis, avis, toucher, finir, passer, retour }: Props) {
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
      {avis && <Text accessibilityLiveRegion="polite" style={[text(16, berryFonts.bouton), styles.avis]}>{avis}</Text>}
      <BoutonsPage gauche={{ label: 'Retour', onPress: retour }} droite={choisis.length ? { label: 'C’est prêt', onPress: finir } : { label: 'Je passe', onPress: passer }} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  colonne: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 18, paddingBottom: 18, gap: 14 },
  avis: { marginHorizontal: 14, marginTop: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, textAlign: 'center', color: c.texte, backgroundColor: c.papier, borderWidth: 2, borderColor: '#DDD2EA' },
  groupe: { gap: 8 },
  mots: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
