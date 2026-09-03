import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { spacing } from '../theme';
import { COMPANIONS, getCompanionMsg } from '../data/companions';
import { EMOS } from '../data/emotions';
import { GardenProgress } from '../components/Garden';
import { hasSignificantVariation, isQuestBurst } from '../data/accalmie';
import { StatDomainCard } from '../components/StatDomainCard';
import { STAT_KEYS } from '../data/stats';
import { STATS_TEXT } from '../i18n/stats';

// Outils — raccourcis vers les autres écrans, en rangée défilante. Déplacés ici depuis
// Accueil (qui ne garde que les 4 blocs : Jardin / jauges / statut / bannière Crise).
const TOOLS = [
  { icon: '🕊️', label: 'Safe\nPlace',      screen: 'Safe Place' },
  { icon: '🎡', label: 'Roue des\némotions', screen: 'RoueEmotions' },
  { icon: '💜', label: 'Ma\ncompagnonne',    screen: 'Compagnon' },
  { icon: '📓', label: 'Mon\njournal',       screen: 'Journal' },
  { icon: '🛍️', label: 'Boutique',          screen: 'Shop' },
  { icon: '⚙️', label: 'Paramètres',        screen: 'Paramètres' },
] as const;

export function ParcoursScreen() {
  const nav = useNavigation() as any;
  const th = useTheme();
  const {
    userName, userPronouns, companion, authEmail,
    totalQuestsCompleted, journalEntries, toggleTodayEmotion,
    reglesModeActive, tracksPeriods, toggle,
    accalmieModeActive, scoreHistory, accalmieDailyQuestAdds,
    appLanguage,
  } = useStore();
  const t = STATS_TEXT[appLanguage];

  const monsters = Math.floor(totalQuestsCompleted / 5);
  const comp = COMPANIONS[companion];

  // Mode Accalmie — même signal doux que l'ancien teaser d'Accueil, jamais une alerte.
  const accalmieVariation = accalmieModeActive && hasSignificantVariation(scoreHistory);
  const todayDateStr = new Date().toISOString().slice(0, 10);
  const todayQuestAdds = accalmieDailyQuestAdds.find(d => d.date === todayDateStr)?.count ?? 0;
  const last7QuestAdds = accalmieDailyQuestAdds.filter(d => d.date !== todayDateStr).slice(-7).map(d => d.count);
  const accalmieBurst = accalmieModeActive && isQuestBurst(todayQuestAdds, last7QuestAdds);
  const accalmieSignal = accalmieVariation || accalmieBurst;
  const teaserMsg = accalmieSignal
    ? (accalmieVariation
      ? "J'ai remarqué que ton énergie bouge pas mal ces derniers jours — pas d'inquiétude à avoir, juste une observation."
      : "Tu as ajouté pas mal de quêtes d'un coup aujourd'hui — aucune obligation d'aller vite, à ton rythme.")
    : getCompanionMsg(companion, 'morning', userName || 'toi');

  const todayStr = new Date().toISOString().split('T')[0];
  const todayEmotions = journalEntries.find(e => e.date === todayStr)?.emotions ?? [];

  return (
    <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <Text style={[s.headerTitle, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(24) }]}>Mon Parcours</Text>
          <Text style={[s.headerSub, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(12) }]}>Ta progression et ton profil</Text>
        </View>

        {/* Mes domaines — progression permanente par stat, jamais remise à zéro (contrairement
            à la Bonbonnière). Passe AVANT le jardin : c'est désormais le cœur du produit, le
            jardin est une récompense visuelle (brief stats phase 2). */}
        <Text style={[s.sectionTitle, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(16) }]}>{t.sectionTitle}</Text>
        <View style={s.domainsGrid}>
          {STAT_KEYS.map((key, i) => (
            <StatDomainCard key={key} statKey={key} fullWidth={i === STAT_KEYS.length - 1} />
          ))}
        </View>

        {/* Progression — paliers du jardin + compteurs cumulés (totaux, pas une progression :
            voir Mes domaines ci-dessus pour ça) */}
        <Text style={[s.sectionTitle, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(16) }]}>🌱 Ma progression</Text>
        <View style={{ marginHorizontal: spacing.lg }}>
          <GardenProgress />
        </View>
        <View style={[s.countersRow, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <View style={s.counterItem}>
            <Text style={[s.statValue, { color: th.textMain, fontFamily: th.heading }]}>{totalQuestsCompleted}</Text>
            <Text style={[s.statLabel, { color: th.textSub, fontFamily: th.body }]}>📋 quêtes réalisées</Text>
          </View>
          <View style={s.counterItem}>
            <Text style={[s.statValue, { color: th.textMain, fontFamily: th.heading }]}>{monsters}</Text>
            <Text style={[s.statLabel, { color: th.textSub, fontFamily: th.body }]}>👾 monstres vaincus</Text>
          </View>
        </View>

        {/* Outils — rangée défilante */}
        <Text style={[s.sectionTitle, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(16) }]}>Mes outils</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.widgetsRow}>
          {TOOLS.map(tool => (
            <TouchableOpacity
              key={tool.screen}
              style={[s.widget, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}
              onPress={() => nav.navigate(tool.screen as never)}
              activeOpacity={0.8}
            >
              <Text style={s.widgetEmoji}>{tool.icon}</Text>
              <Text style={[s.widgetLabel, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(10) }]}>{tool.label}</Text>
            </TouchableOpacity>
          ))}
          {tracksPeriods && (
            <TouchableOpacity
              style={[s.widget, { backgroundColor: reglesModeActive ? '#FDE1F9' : th.cardBg, borderColor: reglesModeActive ? '#D70007' : th.cardBorder }]}
              onPress={() => toggle('reglesModeActive')}
              activeOpacity={0.8}
            >
              <Text style={s.widgetEmoji}>🩸</Text>
              <Text style={[s.widgetLabel, { color: reglesModeActive ? '#D70007' : th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(10) }]}>
                {reglesModeActive ? 'Règles\nactif ✓' : 'Mode\nRègles'}
              </Text>
            </TouchableOpacity>
          )}
        </ScrollView>

        {/* Moodboard — tap une émotion pour la noter dans le journal du jour */}
        <View style={s.moodboardCard}>
          <Text style={s.moodboardHash}># MOODBOARD</Text>
          <Text style={[s.moodboardTitle, { fontFamily: th.heading }]}>Quelle palette d'émotions aujourd'hui ?</Text>
          <View style={s.moodboardRow}>
            {EMOS.map(emo => {
              const active = todayEmotions.includes(emo.id);
              return (
                <TouchableOpacity key={emo.id} onPress={() => toggleTodayEmotion(emo.id)} activeOpacity={0.7} style={s.moodboardDotHit}>
                  <View style={[s.moodboardDot, { backgroundColor: emo.color }, active && s.moodboardDotActive]}>
                    {active && <Ionicons name="checkmark" size={14} color="#FEEEFC" />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
          <TouchableOpacity onPress={() => nav.navigate('RoueEmotions')} activeOpacity={0.7} style={{ alignSelf: 'flex-start', marginTop: 10 }}>
            <Text style={s.moodboardLink}>Explorer sur la roue des émotions →</Text>
          </TouchableOpacity>
        </View>

        {/* Teaser compagnonne — en signal Mode Accalmie, renvoie vers le journal de tendance
            plutôt que vers le chat (voir data/accalmie.ts, "Action : renvoi vers le journal"). */}
        <TouchableOpacity onPress={() => nav.navigate(accalmieSignal ? 'ModeAccalmie' as never : 'Compagnon' as never)} activeOpacity={0.9}>
          {!th.dark ? (
            <LinearGradient colors={['#DE7CCB','#A72A8E']} style={s.moodCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <View style={s.compTeaserAva}><Text style={{ fontSize: 20 }}>{comp.emoji}</Text></View>
                <Text style={[s.moodHash, { fontFamily: th.bodyBold }]}>{comp.name.toUpperCase()}</Text>
              </View>
              <Text style={[s.moodSub, { fontFamily: th.heading, fontSize: th.fs(16) }]}>{teaserMsg}</Text>
              <View style={s.moodBtn}>
                <Text style={[s.moodBtnTxt, { fontFamily: th.bodyBold }]}>{accalmieSignal ? 'Voir mon journal de tendance →' : 'Discuter →'}</Text>
              </View>
            </LinearGradient>
          ) : (
            <View style={[s.moodCard, { backgroundColor: th.cardBg, borderWidth: 1.5, borderColor: th.cardBorder }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <View style={s.compTeaserAva}><Text style={{ fontSize: 20 }}>{comp.emoji}</Text></View>
                <Text style={[s.moodHash, { fontFamily: th.bodyBold, color: th.textSub }]}>{comp.name.toUpperCase()}</Text>
              </View>
              <Text style={[s.moodSub, { fontFamily: th.heading, fontSize: th.fs(16), color: th.textMain }]}>{teaserMsg}</Text>
              <View style={[s.moodBtn, { backgroundColor: 'rgba(192,96,192,0.18)' }]}>
                <Text style={[s.moodBtnTxt, { fontFamily: th.bodyBold, color: '#DE7CCB' }]}>{accalmieSignal ? 'Voir mon journal de tendance →' : 'Discuter →'}</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        {/* Profil — premier jet simple : infos déjà existantes (setup + compagnonne), accès Réglages */}
        <Text style={[s.sectionTitle, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(16) }]}>Mon profil</Text>
        <View style={[s.profileCard, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <View style={s.profileRow}>
            <View style={s.profileAva}><Text style={{ fontSize: 26 }}>{comp.emoji}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={[s.profileName, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(16) }]}>{userName || 'toi'}</Text>
              <Text style={[s.profileSub, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(11) }]}>
                {userPronouns} · compagnonne {comp.name}{authEmail ? ` · ${authEmail}` : ' · compte invité'}
              </Text>
            </View>
          </View>
          <TouchableOpacity style={s.profileBtn} onPress={() => nav.navigate('Paramètres')} activeOpacity={0.85}>
            <Ionicons name="settings-outline" size={15} color="#5E1750" />
            <Text style={s.profileBtnTxt}>Modifier dans les réglages</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },

  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg + 10, paddingBottom: spacing.md },
  headerTitle: {},
  headerSub: { marginTop: 2 },

  sectionTitle: { marginLeft: spacing.lg, marginTop: spacing.lg, marginBottom: 10 },

  domainsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: spacing.lg, gap: 10 },

  countersRow: { flexDirection: 'row', marginHorizontal: spacing.lg, borderRadius: 18, borderWidth: 1.5, padding: 16, gap: 12 },
  counterItem: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 22 },
  statLabel: { fontSize: 11, textAlign: 'center' },

  widgetsRow: { paddingHorizontal: spacing.lg, gap: 10 },
  widget: { width: 88, borderRadius: 18, padding: 14, alignItems: 'center', borderWidth: 1.5 },
  widgetEmoji: { fontSize: 26, marginBottom: 6 },
  widgetLabel: { fontSize: 10, textAlign: 'center' },

  moodboardCard: { backgroundColor: '#DE7CCB', marginHorizontal: spacing.lg, marginTop: spacing.lg, borderRadius: 20, padding: 18 },
  moodboardHash: { fontFamily: 'Quicksand_700Bold', fontSize: 11, color: 'rgba(255,255,255,0.65)', letterSpacing: 1.5, marginBottom: 6 },
  moodboardTitle: { fontSize: 17, color: '#FEEEFC', marginBottom: 14 },
  moodboardRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  moodboardDotHit: { padding: 2 },
  moodboardDot: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)' },
  moodboardDotActive: { borderColor: '#FEEEFC', borderWidth: 2.5 },
  moodboardLink: { color: 'rgba(255,255,255,0.85)', fontFamily: 'Quicksand_700Bold', fontSize: 12, textDecorationLine: 'underline' },

  moodCard: { marginHorizontal: spacing.lg, marginTop: spacing.lg, borderRadius: 18, padding: 18 },
  moodHash: { fontFamily: 'Quicksand_700Bold', fontSize: 11, color: 'rgba(255,255,255,0.7)', letterSpacing: 1.5, marginBottom: 4 },
  moodSub: { fontFamily: 'Fredoka_400Regular', fontSize: 17, color: '#FEEEFC', marginBottom: 12 },
  moodBtn: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14, alignSelf: 'flex-start' },
  compTeaserAva: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  moodBtnTxt: { color: '#FEEEFC', fontFamily: 'Quicksand_700Bold', fontSize: 12 },

  profileCard: { marginHorizontal: spacing.lg, borderRadius: 18, borderWidth: 1.5, padding: 16, gap: 14 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  profileAva: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#F9B0F0', alignItems: 'center', justifyContent: 'center' },
  profileName: {},
  profileSub: { marginTop: 2 },
  profileBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#F9B0F0', borderRadius: 16, paddingVertical: 10 },
  profileBtnTxt: { color: '#5E1750', fontFamily: 'Quicksand_700Bold', fontSize: 12.5 },
});
