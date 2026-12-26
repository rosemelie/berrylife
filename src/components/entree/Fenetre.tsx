import React from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';

interface Props {
  titre: string;
  visible: boolean;
  onFermer: () => void;
  children: React.ReactNode;
}

/** Fenêtre de papier posée sur la page. Toucher à côté la referme. */
export function Fenetre({ titre, visible, onFermer, children }: Props) {
  const { text } = useBerryStyle();
  const sansAnimation = useSansAnimation();
  return (
    <Modal visible={visible} transparent animationType={sansAnimation ? 'none' : 'fade'} onRequestClose={onFermer}>
      <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={[StyleSheet.absoluteFill, styles.voile]} onPress={onFermer} accessible={false} tabIndex={-1} />
        <View style={styles.papier} accessibilityViewIsModal>
          <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
            <Text accessibilityRole="header" style={[text(24, berryFonts.titre), styles.titre]}>{titre}</Text>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  voile: { backgroundColor: 'rgba(70,21,28,0.38)' },
  papier: { width: '100%', maxWidth: 420, maxHeight: '96%', borderRadius: 32, backgroundColor: c.papier, boxShadow: `0px 5px 0px ${c.ombre}` },
  contenu: { padding: 20, gap: 12 },
  titre: { textAlign: 'center', color: c.texte },
});
