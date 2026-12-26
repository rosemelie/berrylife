import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../store/useStore';
import {
  ChoiceLabel, PicnicBackground, SoftCard, SpeechBubble, StitchedButton, TextField, ToggleRow, UiText,
} from '../components/ui';

const TAILLES = [['S', 'Petit'], ['M', 'Normal'], ['L', 'Grand'], ['XL', 'Très grand']] as const;

// Planche de style : tous les éléments de base réunis sur une page, pour les vérifier
// ensemble. Accessible uniquement depuis le menu QA (?qa=1).
export function StyleScreen() {
  const store = useStore();
  const [prenom, setPrenom] = useState('');
  const [choix, setChoix] = useState('Lentement');
  const rien = () => {};

  return (
    <PicnicBackground>
      <SafeAreaView style={styles.fill} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
          <SpeechBubble name="Chérie">{'Coucou !\nOn commence doucement ?'}</SpeechBubble>

          <View style={styles.row}>
            <StitchedButton label="Retour" variant="secondary" onPress={rien} style={styles.back} />
            <StitchedButton label="Suivant" onPress={rien} style={styles.next} />
          </View>

          <SoftCard style={styles.card}>
            <TextField
              label="Comment tu t’appelles ?"
              placeholder="Prénom ou pseudo"
              value={prenom}
              onChangeText={setPrenom}
            />
          </SoftCard>

          <View style={styles.sizes}>
            {['Lentement', 'À fond'].map(label => (
              <ChoiceLabel
                key={label}
                label={label}
                selected={choix === label}
                onPress={() => setChoix(label)}
                style={styles.size}
              />
            ))}
          </View>
          <ChoiceLabel
            label="Je ne sais pas encore"
            selected={choix === 'Je ne sais pas encore'}
            onPress={() => setChoix('Je ne sais pas encore')}
          />

          <SpeechBubble name="Berry" variant="cloud" nameColor="#3B2A8C">
            Moi, c’est Berry. Je ne te mentirai jamais.
          </SpeechBubble>

          <SoftCard stitched>
            <UiText variant="subtitle">Mon confort</UiText>
            <ToggleRow
              label="Overstimulated"
              hint="Moins de décor, moins de couleurs"
              value={store.overstimulatedMode}
              onChange={store.toggleOverstimulated}
            />
            <ToggleRow label="Police dyslexie" value={store.dyslexiaFont} onChange={store.toggleDyslexia} />
            <UiText style={styles.sizeTitle}>Taille du texte</UiText>
            <View style={styles.sizes}>
              {TAILLES.map(([key, label]) => (
                <ChoiceLabel
                  key={key}
                  label={label}
                  selected={store.textSize === key}
                  onPress={() => store.setTextSize(key)}
                  style={styles.size}
                />
              ))}
            </View>
          </SoftCard>

          <StitchedButton label="C’est parti !" onPress={rien} />
          <StitchedButton label="Pas encore disponible" onPress={rien} disabled />
        </ScrollView>
      </SafeAreaView>
    </PicnicBackground>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { width: '100%', maxWidth: 480, alignSelf: 'center', padding: 16, paddingBottom: 40, gap: 18 },
  row: { flexDirection: 'row', gap: 12 },
  back: { flex: 1 },
  next: { flex: 1.5 },
  card: { paddingBottom: 24 },
  sizeTitle: { marginTop: 8, marginBottom: 10 },
  sizes: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  size: { minWidth: '45%', flexGrow: 1 },
});
