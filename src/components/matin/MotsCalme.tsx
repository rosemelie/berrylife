import React from 'react';
import { StyleSheet } from 'react-native';
import { ScrollView, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonsPage, Etiquette } from '../boutons';
import { Avis } from './Avis';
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
        <Text accessibilityRole="header" style={[text(25, berryFonts.titre), { color: c.titre }]}>Comment te sens-tu ?</Text>
        {questions.map(q => (
          <View key={q.id} accessibilityLabel={q.question} style={styles.groupe}>
            <Text accessibilityRole="header" style={[text(18, berryFonts.titre), { color: q.couleur }]}>{q.court}</Text>
            <View style={styles.mots}>
              {q.mots.map(({ id, mot }) => <Etiquette key={id} label={mot} selected={choisis.includes(id)} onPress={() => toucher(id)} />)}
            </View>
          </View>
        ))}
      </ScrollView>
      {avis && <Avis>{avis}</Avis>}
      <BoutonsPage gauche={{ label: 'Retour', onPress: retour }} droite={choisis.length ? { label: 'C’est prêt', onPress: finir } : { label: 'Je passe', onPress: passer }} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  colonne: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 18, paddingBottom: 18, gap: 14 },
  groupe: { gap: 8 },
  mots: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
