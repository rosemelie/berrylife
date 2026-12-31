import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Text, View } from '../nuit/rn';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal, BoutonRond, LienDiscret, Pastille } from '../components/boutons';
import { BoutonLavande, ReponseLavande } from '../components/quetes/BoutonsLavande';
import { CALME } from '../components/quetes/dessins';
import { lavande } from '../components/quetes/bonbons';
import { useTaillePage } from '../hooks/useTaillePage';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

const PRIX = [{ id: 'm', label: '5,99 € / mois' }, { id: 'a', label: '59,90 € / an' }];
const FOND = require('../../assets/entree/fond-matin.webp');
const CHERIE = require('../../assets/entree/cherie-normal.webp');
const RATIO = 1086 / 762;

/** La page Premium. Le paiement n'est pas branché : le bouton le dit, rien n'est activé. */
export function PremiumScreen() {
  const nav = useNavigation<any>();
  const { text, calm } = useBerryStyle();
  const { width, height } = useTaillePage();
  const haut = useSafeAreaInsets().top;
  const [formule, setFormule] = useState('m');
  const [dit, setDit] = useState(false);
  const fermer = () => (nav.canGoBack() ? nav.goBack() : nav.navigate('Main'));
  const prendre = () => setDit(true);
  const feuille = 320;
  // Sur un petit écran, Chérie rétrécit pour que son visage reste au-dessus de la feuille.
  const large = Math.min(width * 1.08, Math.max(240, (height - feuille - haut) * 0.95));
  return (
    <View style={{ flex: 1, overflow: 'hidden', backgroundColor: calm ? '#FFF6F1' : '#FFEEF3' }}>
      {!calm && <Image source={FOND} resizeMode="cover" accessible={false} style={{ position: 'absolute', top: 0, left: 0, width, height: height - feuille + 70 }} />}
      <Image source={CHERIE} accessibilityLabel="Chérie" resizeMode="contain"
        style={{ position: 'absolute', width: large, height: large * RATIO, left: (width - large) / 2, top: haut + 168 }} />
      <View style={[styles.feuille, { height: feuille, backgroundColor: calm ? '#E9E1F5' : '#FFD3E0' }]}>
        <Text accessibilityRole="header" style={[text(30, berryFonts.titre), { color: calm ? lavande.titre : c.titre }]}>Premium</Text>
        <Text accessibilityLiveRegion="polite" style={[text(16.5, berryFonts.bouton), styles.texte]}>
          {dit ? 'Le paiement n’est pas encore prêt. Rien n’est débité.' : 'Plus de messages, des réponses plus fines, d’autres thèmes.'}
        </Text>
        {calm ? (
          <>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {PRIX.map(p => <ReponseLavande key={p.id} label={p.label} selected={formule === p.id} onPress={() => setFormule(p.id)} style={{ width: 150 }} />)}
            </View>
            <BoutonLavande label="Prendre le Premium" onPress={prendre} style={{ width: 300 }} />
            <LienDiscret label="Pas maintenant" onPress={fermer} vague={CALME.vague} couleur={lavande.lien} />
          </>
        ) : (
          <>
            <Pastille label="Formule" options={PRIX} actif={formule} onChange={setFormule} egales style={{ width: 320 }} />
            <BoutonPrincipal label="Choisir le Premium" onPress={prendre} style={{ width: 300 }} />
            <LienDiscret label="Pas maintenant" onPress={fermer} />
          </>
        )}
      </View>
      <BoutonRond petit icone="fermer" label="Fermer" onPress={fermer} style={{ position: 'absolute', right: 14, top: haut + 14, zIndex: 9 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  feuille: { position: 'absolute', left: -20, right: -20, bottom: 0, borderTopLeftRadius: 60, borderTopRightRadius: 60, alignItems: 'center', paddingTop: 30, gap: 10 },
  texte: { color: c.texte, textAlign: 'center', width: 320 },
});
