import React, { useEffect, useState } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, Text, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { colors, spacing } from '../theme';
import { COMPANIONS, getCompanionMsg } from '../data/companions';
import { EMOS } from '../data/emotions';
import { EnergyGauges } from '../components';
import { Garden } from '../components/Garden';
import { isJeuneDay, isWithinFastingHours } from '../data/jeune';
import { hasSignificantVariation, isQuestBurst } from '../data/accalmie';

// Outils — raccourcis vers les autres écrans, en rangée défilante
const TOOLS = [
  { icon: '🕊️', label: 'Safe\nPlace',      screen: 'Safe Place' },
  { icon: '🎡', label: 'Roue des\némotions', screen: 'RoueEmotions' },
  { icon: '💜', label: 'Ma\ncompagnonne',    screen: 'Compagnon' },
  { icon: '📓', label: 'Mon\njournal',       screen: 'Journal' },
  { icon: '🛍️', label: 'Boutique',          screen: 'Shop' },
  { icon: '⚙️', label: 'Paramètres',        screen: 'Paramètres' },
] as const;

// Conseils du jour — un par jour (déterministe), avec possibilité d'en piocher un autre.
// foodRelated : masqué pendant les heures de jeûne (Mode Jeûne) — voir data/jeune.ts.
const TIPS = [
  { text: "Boire un verre d'eau change plus de choses qu'on ne le pense sur l'énergie et la concentration.", foodRelated: true },
  { text: "Une tâche qui te semble énorme peut souvent être coupée en 3 petites étapes plus faciles à démarrer." },
  { text: "Le repos n'est pas une récompense à mériter — c'est un besoin, comme manger ou dormir.", foodRelated: true },
  { text: "Si tu procrastines, essaie la règle des 2 minutes : commence, juste 2 minutes, sans pression de finir." },
  { text: "Respirer profondément 3 fois avant une tâche difficile peut calmer le système nerveux." },
  { text: "Un environnement rangé n'est pas obligatoire pour bien travailler — fais ce qui te convient à toi." },
  { text: "Dire non à une sollicitation ne fait pas de toi une mauvaise personne." },
  { text: "Les journées où tu fais 'juste le minimum' comptent aussi comme des journées réussies." },
  { text: "Bouger 5 minutes (marcher, s'étirer) peut débloquer une pensée qui tourne en rond." },
  { text: "Se comparer aux autres n'aide presque jamais — compare-toi à toi, hier." },
  { text: "Un rappel doux : tu as le droit de changer d'avis en cours de route." },
  { text: "Écrire ce qui stresse, même en vrac, aide souvent à y voir plus clair." },
  { text: "La lumière naturelle le matin aide à réguler l'énergie et le sommeil." },
  { text: "Se fixer une seule priorité pour la journée suffit largement certains jours." },
  { text: "Ce n'est pas grave de recommencer une routine après une pause — il n'y a pas de compteur remis à zéro." },
];

function getTipIndex(count: number) {
  const start = new Date(new Date().getFullYear(), 0, 0);
  const diff = Date.now() - start.getTime();
  const dayOfYear = Math.floor(diff / 86400000);
  return dayOfYear % count;
}

// Rappels bien-être — raccourcis rapides vers des petites actions d'auto-soin.
// foodRelated : masqué pendant les heures de jeûne (Mode Jeûne) — voir data/jeune.ts.
const WELLBEING = [
  { icon: '💧', label: 'Boire de l\'eau', foodRelated: true },
  { icon: '🌬️', label: 'Respirer', screen: 'Safe Place' },
  { icon: '🧘', label: 'Faire une pause' },
  { icon: '🤍', label: "S'étirer" },
] as const;

// Étoiles dans la bonbonnière — positions fixes pour un éparpillement organique (pas une grille)
const STAR_COLORS = ['#F8CB62','#F7BD36','#DE7CCB','#6240BF','#77C23D','#DE7CCB','#6240BF','#A8D883'];
const STAR_POSITIONS = [
  { top: 8,   left: 22, rotate: '-8deg' },  { top: 4,   left: 68, rotate: '10deg' },
  { top: 28,  left: 8,  rotate: '6deg' },   { top: 24,  left: 48, rotate: '-12deg' },
  { top: 20,  left: 88, rotate: '4deg' },   { top: 50,  left: 26, rotate: '-5deg' },
  { top: 48,  left: 65, rotate: '9deg' },   { top: 46,  left: 6,  rotate: '-10deg' },
  { top: 72,  left: 42, rotate: '7deg' },   { top: 76,  left: 12, rotate: '-6deg' },
  { top: 70,  left: 82, rotate: '-4deg' },  { top: 96,  left: 30, rotate: '8deg' },
  { top: 98,  left: 60, rotate: '-9deg' },  { top: 4,   left: 10, rotate: '5deg' },
];

function StarJar({ bonbons, max }: { bonbons: number; max: number }) {
  const stars = Math.max(0, Math.round((bonbons / max) * 14));
  return (
    <View style={jar.wrap}>
      {/* Couvercle vissé */}
      <View style={jar.lidTop} />
      <View style={jar.lidBand} />
      {/* Corps en verre */}
      <View style={jar.body}>
        {STAR_POSITIONS.map((p, i) => {
          const filled = i < stars;
          return (
            <Text
              key={i}
              style={[
                jar.star,
                {
                  top: `${p.top}%` as any, left: `${p.left}%` as any,
                  transform: [{ rotate: p.rotate }],
                  color: filled ? STAR_COLORS[i % STAR_COLORS.length] : 'rgba(200,180,220,0.35)',
                  fontSize: filled ? 22 : 15,
                },
              ]}
            >
              ★
            </Text>
          );
        })}
      </View>
    </View>
  );
}

export function HomeScreen() {
  const nav = useNavigation() as any;
  const {
    bonbonsCurrent, bonbonsMax, userName, totalQuestsCompleted,
    overstimulatedMode, newDayRefill, companion,
    todayBasket, todayDoneIds, todaySkippedIds, reglesModeActive, toggle, tracksPeriods,
    hideIfLow, journalEntries, toggleTodayEmotion, separateGaugesEnabled,
    jeuneModeActive, jeuneStartDate, jeuneEndDate, jeuneWakeTime, jeuneBreakTime,
    accalmieModeActive, scoreHistory, accalmieDailyQuestAdds, recordAccalmieVariationDetected,
  } = useStore();
  const th = useTheme();
  // Mode Jeûne — omission silencieuse des suggestions repas/hydratation pendant les heures de
  // jeûne (ni tip, ni rappel bien-être) ; aucun autre effet ici, voir data/jeune.ts.
  const jeuneFasting = jeuneModeActive && isJeuneDay(jeuneStartDate, jeuneEndDate) && isWithinFastingHours(jeuneWakeTime, jeuneBreakTime);
  const visibleTips = jeuneFasting ? TIPS.filter(t => !t.foodRelated) : TIPS;
  const visibleWellbeing = jeuneFasting ? WELLBEING.filter(w => !('foodRelated' in w && w.foodRelated)) : WELLBEING;
  const [tipIdx, setTipIdx] = useState(getTipIndex(TIPS.length));
  const [doneWellbeing, setDoneWellbeing] = useState<string[]>([]);

  // Recharge les bonbons si c'est un nouveau jour
  useEffect(() => { newDayRefill(); }, []);

  // Mode Accalmie — signal doux du compagnon, jamais une alerte : déclenché par une variation
  // d'énergie marquée sur la courbe OU des quêtes ajoutées en masse aujourd'hui (voir
  // data/accalmie.ts). Aucun blocage, aucun détail affiché ici — juste un renvoi au journal.
  const accalmieVariation = accalmieModeActive && hasSignificantVariation(scoreHistory);
  const todayDateStr = new Date().toISOString().slice(0, 10);
  const todayQuestAdds = accalmieDailyQuestAdds.find(d => d.date === todayDateStr)?.count ?? 0;
  const last7QuestAdds = accalmieDailyQuestAdds.filter(d => d.date !== todayDateStr).slice(-7).map(d => d.count);
  const accalmieBurst = accalmieModeActive && isQuestBurst(todayQuestAdds, last7QuestAdds);
  const accalmieSignal = accalmieVariation || accalmieBurst;

  // Réamorce le compteur des 60 jours dès qu'une variation réelle est observée — pas sur une
  // simple rafale de quêtes ajoutées, qui n'est pas un signal d'énergie en soi.
  useEffect(() => { if (accalmieVariation) recordAccalmieVariationDetected(); }, [accalmieVariation]);

  const toggleWellbeing = (label: string) => {
    setDoneWellbeing(prev => prev.includes(label) ? prev.filter(x => x !== label) : [...prev, label]);
  };

  const pct = Math.round((bonbonsCurrent / bonbonsMax) * 100);
  // "Masquer si trop bas" (Paramètres) — évite la culpabilité les jours difficiles,
  // même seuil que l'alerte de la bonbonnière (≤ 25%).
  const isLowEnergy = bonbonsMax > 0 && bonbonsCurrent / bonbonsMax <= 0.25;
  const maskEnergy = hideIfLow && isLowEnergy;
  const monsters = Math.floor(totalQuestsCompleted / 5);
  const comp = COMPANIONS[companion];
  const remainingQuests = todayBasket.filter(q => !todaySkippedIds.includes(q.id) && !todayDoneIds.includes(q.id));
  const teaserMsg = accalmieSignal
    ? (accalmieVariation
      ? "J'ai remarqué que ton énergie bouge pas mal ces derniers jours — pas d'inquiétude à avoir, juste une observation."
      : "Tu as ajouté pas mal de quêtes d'un coup aujourd'hui — aucune obligation d'aller vite, à ton rythme.")
    : getCompanionMsg(companion, 'morning', userName || 'toi');
  const todayStr = new Date().toISOString().split('T')[0];
  const todayEmotions = journalEntries.find(e => e.date === todayStr)?.emotions ?? [];

  return (
    <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
      {!th.dark && <LinearGradient colors={['#FDE1F9','#FCE8BA','#F1F9EC']} style={StyleSheet.absoluteFill} />}
      {/* Illustration fruits fournie par la graphiste, en fond */}
      {!overstimulatedMode && (
        <Image source={require('../../assets/fond fruit.png')} style={s.fruitBg} resizeMode="repeat" />
      )}

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Bonbonnière illustrée */}
        <View style={s.jarSection}>
          <StarJar bonbons={bonbonsCurrent} max={bonbonsMax} />
        </View>

        {/* Stats + CTA test énergétique */}
        <View style={[s.statsCard, th.dark && { backgroundColor: th.cardBg }]}>
          {maskEnergy ? (
            <Text style={[s.statPctSub, { fontFamily: th.body, color: th.dark ? th.textSub : 'rgba(255,255,255,0.85)' }]}>
              Prends soin de toi aujourd'hui 💜 chaque petit pas compte
            </Text>
          ) : (
            <Text style={[s.statPct, { fontFamily: th.heading, color: th.dark ? th.textMain : '#FEEEFC' }]}>{pct}%</Text>
          )}
          <Text style={[s.statLine, { fontFamily: th.body, fontSize: th.fs(12), color: th.dark ? th.textSub : 'rgba(255,255,255,0.9)' }]}>📋 Tâches réalisées cette semaine : <Text style={[s.statBold, { fontFamily: th.bodyBold, color: th.dark ? th.textMain : '#FCE8BA' }]}>{totalQuestsCompleted}</Text></Text>
          <Text style={[s.statLine, { fontFamily: th.body, fontSize: th.fs(12), color: th.dark ? th.textSub : 'rgba(255,255,255,0.9)' }]}>👾 Nombre de monstres vaincus : <Text style={[s.statBold, { fontFamily: th.bodyBold, color: th.dark ? th.textMain : '#FCE8BA' }]}>{monsters}</Text></Text>
          <TouchableOpacity style={s.testBtn} onPress={() => nav.navigate('Quête')} activeOpacity={0.85}>
            <View style={s.testBtnArrow}><Ionicons name="chevron-forward" size={14} color="#5E1750" /></View>
            <Text style={[s.testBtnTxt, { fontFamily: th.bodyBold, fontSize: th.fs(13) }]}>
              {todayBasket.length === 0 ? 'faire le test énergétique' : `${remainingQuests.length} quête${remainingQuests.length>1?'s':''} restante${remainingQuests.length>1?'s':''} aujourd'hui`}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Jauges séparées mental / physique / douleur (option Paramètres) */}
        {separateGaugesEnabled && <EnergyGauges />}

        {/* Greeting */}
        <View style={s.greetRow}>
          <Text style={[s.greeting, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(24) }]}>Bonjour {userName || 'toi'} !</Text>
        </View>

        {/* Jardin — déplacé ici, retiré de la Safe Place (décision cahier des charges) */}
        <View style={{ marginHorizontal: spacing.lg }}>
          <Garden />
        </View>

        {/* Conseil du jour */}
        <View style={[s.tipCard, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <View style={s.tipHeaderRow}>
            <Text style={s.tipEmoji}>💡</Text>
            <Text style={[s.tipHash, { color: th.textSub }]}>CONSEIL DU JOUR</Text>
            <TouchableOpacity onPress={() => setTipIdx(i => (i + 1) % TIPS.length)} activeOpacity={0.6} style={s.tipRefreshBtn}>
              <Ionicons name="refresh-outline" size={16} color={th.textSub} />
            </TouchableOpacity>
          </View>
          <Text style={[s.tipTxt, { color: th.textMain, fontFamily: th.body }]}>{visibleTips[tipIdx % visibleTips.length].text}</Text>
        </View>

        {/* Outils — rangée défilante */}
        <Text style={[s.widgetTitle, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(16) }]}>Mes outils</Text>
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

        {/* Rappels bien-être — petites cases à cocher qui se réinitialisent chaque jour */}
        <Text style={[s.widgetTitle, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(16) }]}>Petits rappels</Text>
        <View style={s.wellbeingRow}>
          {visibleWellbeing.map(w => {
            const done = doneWellbeing.includes(w.label);
            return (
              <TouchableOpacity
                key={w.label}
                style={[s.wellbeingChip, { backgroundColor: done ? '#D9EEC9' : th.cardBg, borderColor: done ? '#77C23D' : th.cardBorder }]}
                onPress={() => { toggleWellbeing(w.label); if ('screen' in w && w.screen) nav.navigate(w.screen as never); }}
                activeOpacity={0.8}
              >
                <Text style={{ fontSize: 18 }}>{done ? '✅' : w.icon}</Text>
                <Text style={[s.wellbeingLabel, { color: done ? '#77C23D' : th.textMain, fontFamily: th.bodyBold }]}>{w.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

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
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Bocal styles ──────────────────────────────────────────────────────────────
const jar = StyleSheet.create({
  wrap: { alignItems: 'center' },
  lidTop: { width: 92, height: 14, backgroundColor: '#F8CB62', borderTopLeftRadius: 10, borderTopRightRadius: 10, borderWidth: 2, borderColor: '#F7BD36', zIndex: 2 },
  lidBand: { width: 100, height: 18, backgroundColor: '#DE7CCB', borderWidth: 2, borderColor: '#D558BC', marginTop: -2 },
  body: {
    width: 160, height: 175, position: 'relative',
    backgroundColor: 'rgba(255,255,255,0.55)', borderWidth: 2.5, borderColor: '#2D1D58',
    borderTopLeftRadius: 14, borderTopRightRadius: 14,
    borderBottomLeftRadius: 60, borderBottomRightRadius: 60, overflow: 'hidden',
  },
  star: { position: 'absolute', fontWeight: '700' },
});

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1 },
  fruitBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.35, zIndex: 0 },

  greetRow: { alignItems: 'flex-start', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, zIndex: 1 },
  greeting: { fontFamily: 'Fredoka_400Regular', fontSize: 24, color: '#D558BC' },

  jarSection: { alignItems: 'center', paddingTop: spacing.lg + 20, paddingBottom: spacing.lg, zIndex: 2 },

  statsCard: { backgroundColor: 'rgba(138,90,122,0.92)', marginHorizontal: spacing.lg, marginTop: -28, borderRadius: 20, padding: 16, paddingTop: 36, marginBottom: 14, zIndex: 1, alignItems: 'center' },
  statPct: { fontSize: 34, color: '#FEEEFC', marginBottom: 8 },
  statPctSub: { fontSize: 13, textAlign: 'center', marginBottom: 8, lineHeight: 18 },
  statLine: { fontSize: 12, color: 'rgba(255,255,255,0.9)', fontFamily: 'Quicksand_400Regular', marginBottom: 4, alignSelf: 'flex-start' },
  statBold: { fontFamily: 'Quicksand_700Bold', color: '#FCE8BA' },

  testBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F9B0F0', borderRadius: 20, paddingVertical: 12, paddingHorizontal: 14, gap: 8, marginTop: 10, alignSelf: 'stretch' },
  testBtnArrow: { width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(90,50,80,0.18)', alignItems: 'center', justifyContent: 'center' },
  testBtnTxt: { color: '#5E1750' },

  tipCard: { marginHorizontal: spacing.lg, borderRadius: 16, padding: 14, borderWidth: 1.5, zIndex: 1 },
  tipHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  tipEmoji: { fontSize: 15 },
  tipHash: { fontSize: 10, fontWeight: '700', letterSpacing: 1, flex: 1 },
  tipRefreshBtn: { padding: 2 },
  tipTxt: { fontSize: 12.5, lineHeight: 19 },

  wellbeingRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: spacing.lg, zIndex: 1 },
  wellbeingChip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 14, borderWidth: 1.5, paddingVertical: 9, paddingHorizontal: 12 },
  wellbeingLabel: { fontSize: 11.5 },

  widgetTitle: { fontFamily: 'Fredoka_400Regular', fontSize: 16, color: colors.chocolateKisses, marginLeft: spacing.lg, marginTop: spacing.lg, marginBottom: 10, zIndex: 1 },
  widgetsRow: { paddingHorizontal: spacing.lg, gap: 10, zIndex: 1 },
  widget: { width: 88, backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 18, padding: 14, alignItems: 'center', borderWidth: 1.5, borderColor: '#FCDAF8' },
  widgetEmoji: { fontSize: 26, marginBottom: 6 },
  widgetLabel: { fontSize: 10, fontFamily: 'Quicksand_700Bold', color: colors.chocolateKisses, textAlign: 'center' },

  moodboardCard: { backgroundColor: '#DE7CCB', marginHorizontal: spacing.lg, marginTop: spacing.lg, borderRadius: 20, padding: 18, zIndex: 1 },
  moodboardHash: { fontFamily: 'Quicksand_700Bold', fontSize: 11, color: 'rgba(255,255,255,0.65)', letterSpacing: 1.5, marginBottom: 6 },
  moodboardTitle: { fontSize: 17, color: '#FEEEFC', marginBottom: 14 },
  moodboardRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  moodboardDotHit: { padding: 2 },
  moodboardDot: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)' },
  moodboardDotActive: { borderColor: '#FEEEFC', borderWidth: 2.5 },
  moodboardLink: { color: 'rgba(255,255,255,0.85)', fontFamily: 'Quicksand_700Bold', fontSize: 12, textDecorationLine: 'underline' },

  moodCard: { marginHorizontal: spacing.lg, marginTop: spacing.lg, borderRadius: 18, padding: 18, zIndex: 1 },
  moodHash: { fontFamily: 'Quicksand_700Bold', fontSize: 11, color: 'rgba(255,255,255,0.7)', letterSpacing: 1.5, marginBottom: 4 },
  moodSub: { fontFamily: 'Fredoka_400Regular', fontSize: 17, color: '#FEEEFC', marginBottom: 12 },
  moodBtn: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14, alignSelf: 'flex-start' },
  compTeaserAva: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  moodBtnTxt: { color: '#FEEEFC', fontFamily: 'Quicksand_700Bold', fontSize: 12 },
});
