import React, { useState } from 'react';
import { Modal, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonSecondaire } from './boutons';

/** La Mure en volume (public/mure-3d.html, autonome). Sur le web seulement : ailleurs, rien. */
export function Mure3D() {
  const [ouverte, setOuverte] = useState(false);
  const insets = useSafeAreaInsets();
  if (Platform.OS !== 'web') return null;
  return (
    <View style={styles.bouton}>
      <BoutonSecondaire compact label="Voir en 3D" onPress={() => setOuverte(true)} />
      <Modal visible={ouverte} animationType="fade" onRequestClose={() => setOuverte(false)}>
        <View style={[styles.page, { paddingTop: insets.top, paddingBottom: insets.bottom + 12 }]}>
          {React.createElement('iframe', { src: '/mure-3d.html', title: 'Mure en 3D', style: { flex: 1, width: '100%', border: 0 } })}
          <View style={styles.bouton}><BoutonSecondaire label="Fermer" onPress={() => setOuverte(false)} /></View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  bouton: { alignItems: 'center' },
  page: { flex: 1, backgroundColor: '#efe3fb' },
});
