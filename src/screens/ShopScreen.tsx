import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { spacing } from '../theme';

const ITEMS = [
  { id: 'pot-lune', emoji: '🌙', title: 'Pot lunaire', desc: 'Un pot scintillant pour tes plantes', cost: 30 },
  { id: 'pot-etoile', emoji: '⭐', title: 'Pot étoilé', desc: 'Décore ta serre de paillettes', cost: 25 },
  { id: 'theme-ocean', emoji: '🌊', title: 'Thème Océan', desc: 'Une palette bleu apaisant pour l’app', cost: 50 },
  { id: 'theme-sunset', emoji: '🌅', title: 'Thème Coucher de soleil', desc: 'Des tons chauds et doux', cost: 50 },
  { id: 'avatar-cadre', emoji: '🖼️', title: 'Cadre doré', desc: 'Un cadre spécial pour ta compagnonne', cost: 40 },
  { id: 'sticker-pack', emoji: '✨', title: 'Pack de stickers', desc: 'Des autocollants pour ton Journal', cost: 20 },
  { id: 'pot-kiwi', emoji: '🥝', title: 'Pot kiwi', desc: 'Un pot fruité et pétillant', cost: 25 },
  { id: 'pot-nuage', emoji: '☁️', title: 'Pot nuage', desc: 'Douceur et légèreté pour ta serre', cost: 25 },
];

// Diamant plutôt qu'étoile — évite la confusion avec les étoiles de la bonbonnière
const CURRENCY = '💎';

export function ShopScreen() {
  const nav = useNavigation() as any;
  const { bonbonsCurrent } = useStore();
  const th = useTheme();

  return (
    <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
      <View style={[s.header, { backgroundColor: th.headerBg }]}>
        <TouchableOpacity onPress={() => nav.goBack()} style={s.backBtn}>
          <Text style={{ fontSize: 20, color: th.textMain }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={[s.title, { color: th.textMain, fontFamily: th.heading }]}>🛍️ Boutique</Text>
          <Text style={[s.sub, { color: th.textSub, fontFamily: th.subtitle }]}>personnalise ton expérience</Text>
        </View>
        <View style={s.balance}>
          <Text style={{ fontSize: 14 }}>{CURRENCY}</Text>
          <Text style={[s.balanceTxt, { color: th.textMain, fontFamily: th.bodyBold }]}>{bonbonsCurrent}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: 40 }}>
        {/* Premium — tout en haut, priorité */}
        <TouchableOpacity
          style={s.premiumCard}
          activeOpacity={0.9}
          onPress={() => Alert.alert('✨ Berry Life Premium', 'Bientôt disponible : messages illimités avec ta compagnonne, thèmes exclusifs et plus encore.')}
        >
          <Text style={{ fontSize: 26 }}>✨</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.premiumTitle}>Passer Premium</Text>
            <Text style={s.premiumDesc}>Messages illimités, thèmes exclusifs et plus encore</Text>
          </View>
          <Text style={{ color: '#FEEEFC', fontSize: 18 }}>›</Text>
        </TouchableOpacity>

        <View style={[s.banner, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <Text style={{ fontSize: 22 }}>🚧</Text>
          <Text style={[s.bannerTxt, { color: th.textSub, fontFamily: th.body }]}>
            La boutique arrive bientôt ! Voici un aperçu de ce qui t'attendra.
          </Text>
        </View>

        <View style={s.grid}>
          {ITEMS.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}
              activeOpacity={0.85}
              onPress={() => Alert.alert('🛍️ Bientôt disponible', `${item.title} sera disponible dans une prochaine mise à jour.`)}
            >
              <Text style={{ fontSize: 22 }}>{item.emoji}</Text>
              <Text style={[s.cardTitle, { color: th.textMain, fontFamily: th.bodyBold }]} numberOfLines={2}>{item.title}</Text>
              <View style={s.costChip}>
                <Text style={{ fontSize: 9 }}>{CURRENCY}</Text>
                <Text style={s.costTxt}>{item.cost}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, gap: 10 },
  backBtn: { padding: 4 },
  title: { fontSize: 20 },
  sub: { fontSize: 11, marginTop: 2 },
  balance: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(192,96,192,0.12)', borderRadius: 14, paddingVertical: 5, paddingHorizontal: 10 },
  balanceTxt: { fontSize: 13 },

  premiumCard: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, padding: 14, marginBottom: 12, backgroundColor: '#DE7CCB' },
  premiumTitle: { fontSize: 14, fontWeight: '700', color: '#FEEEFC', marginBottom: 2 },
  premiumDesc: { fontSize: 11, color: 'rgba(255,255,255,0.85)', lineHeight: 15 },

  banner: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, borderWidth: 1.5, padding: 12, marginBottom: 14 },
  bannerTxt: { flex: 1, fontSize: 12, lineHeight: 17 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  card: { width: '23%', borderRadius: 14, borderWidth: 1.5, paddingVertical: 10, paddingHorizontal: 6, alignItems: 'center', gap: 3 },
  cardTitle: { fontSize: 9, textAlign: 'center' },
  costChip: { flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: 'rgba(90,160,220,0.18)', borderRadius: 8, paddingVertical: 2, paddingHorizontal: 6, marginTop: 2 },
  costTxt: { fontSize: 9, fontWeight: '700', color: '#50349D' },
});
