import React, { useState } from 'react';
import { Modal, StyleSheet } from 'react-native';
import { Image, Pressable, ScrollView, Text, View } from '../../nuit/rn';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, LienDiscret } from '../boutons';
import { FenetreAide } from './FenetreAide';

const LIT = { source: require('../../../assets/pages/lit.webp'), l: 1200, h: 848 };

/** La pause : rien à faire. Chérie dort, et la page d'avant attend dessous. */
export function Pause({ visible, onFermer }: { visible: boolean; onFermer: () => void }) {
  const { calm, text } = useBerryStyle();
  const sansAnimation = useSansAnimation();
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState({ l: 0, h: 0 });
  const [aide, setAide] = useState(false);
  const k = Math.max(page.h / LIT.h, page.l / LIT.l);
  const encre = { color: calm ? c.titre : c.blanc };
  const petit = { color: calm ? c.secondaire : c.blanc };
  return (
    <Modal visible={visible} animationType={sansAnimation ? 'none' : 'fade'} onRequestClose={onFermer}>
      <View style={[styles.page, calm && styles.calme]} onLayout={({ nativeEvent: { layout } }) => setPage({ l: layout.width, h: layout.height })}>
        {!calm && page.l > 0 && (
          <Image source={LIT.source} accessible={false} resizeMode="stretch" style={[styles.lit, { width: LIT.l * k, height: LIT.h * k, left: (page.l - LIT.l * k) / 2, top: page.h - LIT.h * k }]} />
        )}
        {!calm && [18, 24, 32].map((t, i) => <Text key={t} aria-hidden style={[styles.z, { fontFamily: berryFonts.titre, fontSize: t, left: page.l / 2 + (152 - i * 17) * k, top: page.h - LIT.h * k + (302 + i * 28) * k }]}>z</Text>)}
        <ScrollView contentContainerStyle={[styles.contenu, { paddingTop: insets.top + 50, paddingBottom: insets.bottom + 20 }]}>
          {calm && <><View style={styles.espace} /><Svg width={120} height={120} viewBox="0 0 120 120"><Path d="M74 14A48 48 0 1 0 106 82A40 40 0 1 1 74 14Z" fill="#F6E3B4" /></Svg></>}
          <Text accessibilityRole="header" style={[text(32, berryFonts.titre), styles.centre, encre]}>Repose-toi</Text>
          <Text style={[text(19, berryFonts.bouton), styles.centre, petit]}>Il n’y a rien à faire ici.</Text>
          <Text style={[text(17, berryFonts.bouton), styles.centre, petit]}>Tes réponses sont gardées.</Text>
          <View style={calm ? styles.sous : styles.espace} />
          {calm ? <BoutonPrincipal label="Je reprends" onPress={onFermer} style={styles.bouton} /> : (
            <Pressable accessibilityRole="button" accessibilityLabel="Je reprends" onPress={onFermer} style={({ pressed }) => [styles.reprendre, pressed && styles.appui]}>
              <Text style={[text(19, berryFonts.bouton), { color: c.texte }]}>Je reprends</Text>
            </Pressable>
          )}
          <LienDiscret taille={16.5} couleur={calm ? undefined : c.blanc} label="Besoin de parler à quelqu’un ?" onPress={() => setAide(true)} />
        </ScrollView>
        <FenetreAide visible={aide} onFermer={() => setAide(false)} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden', backgroundColor: '#53646F' },
  calme: { backgroundColor: '#FDEFF5' },
  lit: { position: 'absolute', pointerEvents: 'none' },
  contenu: { flexGrow: 1, alignItems: 'center', gap: 6, paddingHorizontal: 20 },
  centre: { textAlign: 'center' },
  espace: { flexGrow: 1 },
  sous: { flexGrow: 1.6 },
  z: { position: 'absolute', color: c.blanc, pointerEvents: 'none' },
  reprendre: { width: '78%', maxWidth: 340, minHeight: 62, alignItems: 'center', justifyContent: 'center', borderRadius: 32, backgroundColor: c.blanc, boxShadow: '0px 5px 0px #F2B8D4' },
  appui: { transform: [{ translateY: 3 }], boxShadow: '0px 2px 0px #F2B8D4' },
  bouton: { minWidth: 230 },
});
