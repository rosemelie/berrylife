import React from 'react';
import { Linking, Modal, StyleSheet } from 'react-native';
import { Pressable, ScrollView, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal } from '../boutons';

const NUMEROS = [
  { numero: '3114', quand: 'Si tu as des idées suicidaires ou que tu souffres trop. Gratuit, jour et nuit.', lien: 'tel:3114' },
  { numero: '15 ou 112', quand: 'Si tu es en danger ou blessé·e.', lien: 'tel:15' },
  { numero: '114', quand: 'Les urgences par SMS, si tu ne peux pas parler.', lien: 'sms:114' },
  { numero: '09 69 32 59 00', lien: 'tel:0969325900', quand: 'Troubles alimentaires : Anorexie Boulimie Info Écoute. Lundi, mardi, jeudi et vendredi, de 16 h à 18 h.' },
];

/** Qui appeler : ouverte par « Besoin d'aide ? », à tout moment. Ne remplace pas CrisisInterruptCard. */
export function FeuilleAide({ visible, nom, onFermer }: { visible: boolean; nom: string; onFermer: () => void }) {
  const { text } = useBerryStyle();
  const sansAnimation = useSansAnimation();
  return (
    <Modal visible={visible} transparent animationType={sansAnimation ? 'none' : 'fade'} onRequestClose={onFermer}>
      <View style={styles.voile}>
        <View style={styles.feuille} accessibilityViewIsModal>
          <ScrollView contentContainerStyle={styles.contenu}>
            <Text accessibilityRole="header" style={[text(24, berryFonts.titre), styles.centre, { color: c.texte }]}>Tu n’es pas seul·e</Text>
            {NUMEROS.map(({ numero, quand, lien }) => (
              <Pressable
                key={numero}
                accessibilityRole="link"
                accessibilityLabel={`${numero}. ${quand}`}
                onPress={() => Linking.openURL(lien)}
                style={({ pressed }) => [styles.numero, pressed && styles.appuye]}
              >
                <Text style={[text(21, berryFonts.titre), { color: c.titre }]}>{numero}</Text>
                <Text style={[text(16, berryFonts.bouton), { color: c.texte }]}>{quand}</Text>
              </Pressable>
            ))}
            <Text style={[text(14.5, berryFonts.bouton), styles.centre, { color: c.secondaire }]}>
              {nom} est une IA, pas une personne ni un médecin.
            </Text>
            <BoutonPrincipal label="Fermer" onPress={onFermer} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  voile: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: 'rgba(70,21,28,0.5)' },
  feuille: { width: '100%', maxWidth: 420, maxHeight: '100%', borderRadius: 28, backgroundColor: c.papier, overflow: 'hidden' },
  contenu: { padding: 18, gap: 12 },
  centre: { textAlign: 'center' },
  numero: { minHeight: 60, paddingVertical: 12, paddingHorizontal: 16, gap: 2, borderRadius: 20, borderWidth: 2.5, borderColor: c.ombre, backgroundColor: c.blanc },
  appuye: { opacity: 0.7 },
});
