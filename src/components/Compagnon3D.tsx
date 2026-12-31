import React, { useState } from 'react';
import { Modal, Platform, StyleSheet } from 'react-native';
import { View } from '../nuit/rn';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNuit } from '../nuit/useNuit';
import { BoutonSecondaire } from './boutons';

/** Les compagnons qui existent en volume (une page autonome dans public/ pour chaque). */
const EN_3D: Record<string, { page: string; titre: string }> = {
  cherry: { page: '/cherie-3d.html', titre: 'Chérie en 3D' },
  berry: { page: '/berry-3d.html', titre: 'Berry en 3D' },
  memelou: { page: '/memelou-3d.html', titre: 'Meme-lou en 3D' },
  malika: { page: '/malika-3d.html', titre: 'Malika en 3D' },
  mure: { page: '/mure-3d.html', titre: 'Mure en 3D' },
  aline: { page: '/aline-3d.html', titre: 'Aline en 3D' },
  olive: { page: '/olive-3d.html', titre: 'Olive en 3D' },
  aki: { page: '/aki-3d.html', titre: 'Aki en 3D' },
};

/** Bouton « Voir en 3D ». Sur le web seulement : ailleurs, ou sans modèle, rien. */
export function Compagnon3D({ cle }: { cle: string }) {
  const modele = EN_3D[cle];
  const [ouverte, setOuverte] = useState(false);
  const nuit = useNuit();
  const insets = useSafeAreaInsets();
  if (Platform.OS !== 'web' || !modele) return null;
  return (
    <View style={styles.bouton}>
      <BoutonSecondaire compact label="Voir en 3D" onPress={() => setOuverte(true)} />
      <Modal visible={ouverte} animationType="fade" onRequestClose={() => setOuverte(false)}>
        <View style={[styles.page, nuit && styles.nuit, { paddingTop: insets.top, paddingBottom: insets.bottom + 12 }]}>
          {React.createElement('iframe', { src: modele.page + (nuit ? '#nuit' : ''), title: modele.titre, style: { flex: 1, width: '100%', border: 0 } })}
          <View style={styles.bouton}><BoutonSecondaire label="Fermer" onPress={() => setOuverte(false)} /></View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  bouton: { alignItems: 'center' },
  page: { flex: 1, backgroundColor: '#efe3fb' },
  nuit: { backgroundColor: '#3d2a63' },
});
