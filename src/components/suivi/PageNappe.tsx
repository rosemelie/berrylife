import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, ScrollView, View } from '../../nuit/rn';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { imageNette } from '../boutons/imageNette';
import { ReglagesPage } from '../entree';
import { Bulle } from '../matin/Bulle';
import { DESSINS } from '../quetes/dessins';

/** Les pages de suivi du Journal : fond rose uni comme les Quêtes, la bulle, les objets posés dessus. */
export function PageNappe({ titre, texte, children }: { titre: string; texte: string; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const { calm } = useBerryStyle();
  return (
    <View style={[s.page, { backgroundColor: calm ? '#FFF6F1' : '#FFEEF3' }]}>
      <ScrollView contentContainerStyle={[s.contenu, { paddingTop: insets.top + 60 }]}>
        <Bulle titre={titre} texte={texte} />
        <View style={s.espace} />
        {children}
      </ScrollView>
      <ReglagesPage />
    </View>
  );
}

/** Le coussin à nappe de la page Quêtes. */
export function Coussin({ h, children }: { h: number; children: React.ReactNode }) {
  const { calm } = useBerryStyle();
  return (
    <View style={[s.coussin, { height: h }]}>
      <Image source={imageNette(DESSINS.boite)} resizeMode="stretch" style={s.fond} />
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden' },
  contenu: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 12, paddingBottom: 8, gap: 5 },
  espace: { flexGrow: 1 },
  coussin: { width: 356, maxWidth: '100%', alignItems: 'center', justifyContent: 'center' },
  fond: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
});
