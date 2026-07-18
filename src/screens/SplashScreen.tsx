import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../store/useStore';
import { LangAccessIcons } from '../components';
import { colors, fonts } from '../theme';

// Écran affiché à chaque lancement pour les comptes déjà connectés et configurés
// (onboarding + profil déjà faits) — un tap suffit pour rejoindre le panier du jour.
// Les nouveaux utilisateurs passent directement par AuthScreen (voir App.tsx).
export function SplashScreen({ onContinue }: { onContinue: () => void }) {
  const { userName } = useStore();

  return (
    <TouchableOpacity style={s.root} activeOpacity={1} onPress={onContinue}>
      <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
        <Image source={require('../../assets/fond fruit.png')} style={s.fruitBg} resizeMode="repeat" />
        <View style={s.overlay} />
        <LangAccessIcons />

        <View style={s.center}>
          <Image source={require('../../assets/logojp.png')} style={s.logo} resizeMode="contain" />
          <Text style={s.greeting}>Bonjour {userName || 'toi'}, raconte-moi ta journée !</Text>
        </View>

        <Text style={s.hint}>Touchez l'écran pour continuer</Text>
      </SafeAreaView>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FDE1F9' },
  safe: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 60 },
  fruitBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.55 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(252,232,244,0.35)' },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 20 },
  logo: { width: 260, height: 80 },
  greeting: { fontFamily: fonts.body, fontSize: 15, color: colors.chocolateKisses, textAlign: 'center', lineHeight: 22 },

  hint: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#DE7CCB', marginBottom: 8 },
});
