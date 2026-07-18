import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '../store/useStore';
import { colors, spacing, fonts } from '../theme';

// Écran Confidentialité réel (carnet page 7) — remplace le toast précédent dans
// Paramètres. Reprend les paliers d'âge et le traitement des données sensibles
// (Plan de crise, cycle) décidés dans le cahier des changes : tout est local,
// chiffré pour les données sensibles, jamais synchronisé sans compte.
function calcAge(dob: string): number | null {
  if (!dob) return null;
  const d = new Date(dob);
  if (isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
}

function ageTier(age: number | null): { label: string; desc: string } {
  if (age === null) return { label: 'Non renseigné', desc: 'Complète ton profil pour activer les protections adaptées à ton âge.' };
  if (age < 13) return { label: 'Moins de 13 ans', desc: 'Accès refusé — Berry Life n\'est pas ouvert aux moins de 13 ans.' };
  if (age < 15) return { label: '13–14 ans · Mode restreint', desc: 'Chat IA libre désactivé, fonctionnalités sociales désactivées. Suivi de cycle sans historique complet.' };
  return { label: '15 ans et plus · Accès complet', desc: 'Toutes les fonctionnalités sont disponibles, y compris le chat IA libre et les fonctionnalités sociales.' };
}

function Section({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <View style={s.card}>
      <View style={s.cardHead}>
        <Text style={{ fontSize: 18 }}>{icon}</Text>
        <Text style={s.cardTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

export function PrivacyScreen() {
  const nav = useNavigation<any>();
  const { userDob, authEmail, hasCompletedAuth } = useStore();
  const age = calcAge(userDob);
  const tier = ageTier(age);
  const isSynced = hasCompletedAuth && !!authEmail;

  return (
    <SafeAreaView style={s.root} edges={['top', 'bottom']}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => nav.goBack()} style={s.backBtn} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={22} color={colors.chocolateKisses} />
        </TouchableOpacity>
        <View>
          <Text style={s.headerTitle}>🔒 Confidentialité</Text>
          <Text style={s.headerSub}>Ce que Berry Life fait — et ne fait pas — de tes données</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <Section icon="📱" title="Stockage local">
          <Text style={s.p}>
            Toutes tes données restent enregistrées sur cet appareil par défaut. Rien n'est envoyé
            à un serveur tant que tu n'as pas créé de compte.
          </Text>
        </Section>

        <Section icon={isSynced ? '☁️' : '🚫'} title="Synchronisation">
          <Text style={s.p}>
            {isSynced
              ? 'Ton compte est connecté — une synchronisation chiffrée entre appareils pourra être activée.'
              : 'Tu utilises Berry Life sans compte : aucune donnée ne quitte cet appareil.'}
          </Text>
        </Section>

        <Section icon="🔐" title="Données sensibles">
          <Text style={s.p}>
            Le Plan de crise et le suivi de cycle & contraception sont toujours stockés localement
            et chiffrés, indépendamment de la synchronisation du reste de l'app — jamais partagés,
            jamais utilisés à des fins de surveillance.
          </Text>
        </Section>

        <Section icon="🎂" title="Ton palier d'âge">
          <View style={s.tierBadge}>
            <Text style={s.tierLabel}>{tier.label}</Text>
          </View>
          <Text style={s.p}>{tier.desc}</Text>
        </Section>

        <Section icon="📋" title="Ce que nous collectons">
          <Text style={s.li}>• Ton prénom, date de naissance, genre et pronoms (facultatifs, modifiables)</Text>
          <Text style={s.li}>• Tes réponses aux questionnaires (compagnon, adaptation)</Text>
          <Text style={s.li}>• Ton historique de quêtes, journal et progression du jardin</Text>
          <Text style={s.li}>• Si activé : suivi de cycle, contraception, transition</Text>
          <Text style={s.p}>Aucune donnée n'est vendue ni partagée avec des tiers.</Text>
        </Section>

        <TouchableOpacity style={s.linkBtn} onPress={() => nav.goBack()} activeOpacity={0.8}>
          <Text style={s.linkBtnTxt}>Gérer mes données (export, suppression) dans Paramètres</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FEEEFC' },
  header: { padding: spacing.lg, flexDirection: 'row', gap: spacing.md, alignItems: 'center', borderBottomWidth: 1.5, borderBottomColor: '#F9B0F0' },
  backBtn: { padding: 4, marginRight: 2 },
  headerTitle: { fontFamily: fonts.heading, fontSize: 20, color: colors.chocolateKisses },
  headerSub: { fontSize: 11, marginTop: 2, color: '#A72A8E', maxWidth: 260 },

  content: { padding: spacing.md, paddingBottom: 60 },

  card: { backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1.5, borderColor: '#F9B0F0', padding: 16, marginBottom: 12 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  cardTitle: { fontFamily: fonts.heading, fontSize: 14, color: colors.chocolateKisses },
  p: { fontFamily: fonts.body, fontSize: 12.5, color: '#5E1750', lineHeight: 19 },
  li: { fontFamily: fonts.body, fontSize: 12.5, color: '#5E1750', lineHeight: 20 },

  tierBadge: { alignSelf: 'flex-start', backgroundColor: '#FDE1F9', borderRadius: 20, paddingVertical: 5, paddingHorizontal: 12, marginBottom: 8 },
  tierLabel: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#A72A8E' },

  linkBtn: { alignSelf: 'center', padding: 10, marginTop: 4 },
  linkBtnTxt: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: '#DE7CCB', textDecorationLine: 'underline', textAlign: 'center' },
});
