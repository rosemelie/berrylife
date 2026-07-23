import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { LangAccessIcons } from '../components';

const BG_JOUR = require('../../assets/fonds/fond-jour-maximalist.png');
const BG_NUIT = require('../../assets/fonds/fond-nuit-maximalist.png');

// Écran affiché à chaque lancement pour les comptes déjà connectés et configurés
// (onboarding + profil déjà faits) — un tap suffit pour rejoindre le panier du jour.
// Les nouveaux utilisateurs passent directement par AuthScreen (voir App.tsx). Même
// habillage que AuthScreen (fond fraise, logo complet) pour rester cohérent — seule
// la partie "connexion" change, puisqu'il n'y a rien à (re)connecter ici.
export function SplashScreen({ onContinue }: { onContinue: () => void }) {
  const { userName, overstimulatedMode } = useStore();
  const th = useTheme();

  return (
    <TouchableOpacity style={[s.root, { backgroundColor: th.bg }]} activeOpacity={1} onPress={onContinue}>
      <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
        {!overstimulatedMode && (
          <Image
            source={th.dark ? BG_NUIT : BG_JOUR}
            resizeMode="cover"
            style={[s.bgImg, { width: '100%', height: '100%', objectFit: 'cover' } as any]}
          />
        )}
        <LangAccessIcons />

        <View style={s.center}>
          <Image source={require('../../assets/logocomplet.png')} style={s.logo} resizeMode="contain" />
          <Text style={[s.greeting, { color: th.textMain, fontFamily: th.bodyBold }]}>
            Bonjour {userName || 'toi'}, raconte-moi ta journée !
          </Text>
        </View>

        <View style={s.hintPill}>
          <Text style={[s.hint, { fontFamily: th.bodyBold }]}>Touchez l'écran pour continuer</Text>
        </View>
      </SafeAreaView>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 60 },
  bgImg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0 },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 20 },
  logo: { width: 300, height: 140 },
  greeting: { fontSize: 16, textAlign: 'center', lineHeight: 23 },

  hintPill: {
    marginBottom: 8, paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 16,
  },
  hint: { fontSize: 13, color: '#470002' },
});
