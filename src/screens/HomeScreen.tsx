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
import { EnergyGauges } from '../components';
import { GardenGreenhouse } from '../components/Garden';
import { isJeuneDay, isWithinFastingHours } from '../data/jeune';
import { hasSignificantVariation } from '../data/accalmie';

// Fonds "maximalist" jour/nuit — remplacent le fond fraises/gradient précédent, basculent
// selon th.dark. width/height 100% + objectFit explicites : sur web, RN Image applique
// parfois sa taille native au lieu de la taille du conteneur sans ce forçage.
const BG_JOUR = require('../../assets/fonds/fond-jour-maximalist.png');
const BG_NUIT = require('../../assets/fonds/fond-nuit-maximalist.png');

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
                  fontSize: filled ? 14 : 10,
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
    overstimulatedMode, newDayRefill,
    todayBasket, todayDoneIds, todaySkippedIds, hideIfLow,
    separateGaugesEnabled,
    jeuneModeActive, jeuneStartDate, jeuneEndDate, jeuneWakeTime, jeuneBreakTime,
    accalmieModeActive, scoreHistory, recordAccalmieVariationDetected,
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

  // Mode Accalmie — réamorce le compteur des 60 jours dès qu'une variation d'énergie réelle
  // est observée sur la courbe (voir data/accalmie.ts). Le teaser de la compagnonne qui
  // exploitait ce signal a migré vers l'onglet Parcours ; ce bookkeeping reste ici car
  // Accueil est l'écran le plus visité, donc le plus fiable pour ne pas manquer une variation.
  const accalmieVariation = accalmieModeActive && hasSignificantVariation(scoreHistory);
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
  const remainingQuests = todayBasket.filter(q => !todaySkippedIds.includes(q.id) && !todayDoneIds.includes(q.id));

  const questSummary = todayBasket.length === 0
    ? "Tu n'as pas encore fait ton test énergétique aujourd'hui."
    : remainingQuests.length > 0
      ? `Il te reste ${remainingQuests.length} quête${remainingQuests.length > 1 ? 's' : ''} à faire aujourd'hui.`
      : 'Toutes tes quêtes du jour sont terminées, bravo !';

  return (
    <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
      {/* Fond jour/nuit maximalist — masqué en Mode Overstimulé, comme l'ancien fond fraises. */}
      {!overstimulatedMode && (
        <Image
          source={th.dark ? BG_NUIT : BG_JOUR}
          resizeMode="cover"
          style={[s.fruitBg, { width: '100%', height: '100%', objectFit: 'cover' } as any]}
        />
      )}

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* 1. Jardin — zone visuelle principale, pleine largeur. Les icônes overstimulé/réglages
            déjà flottantes en haut à droite sur tout l'app (App.tsx, GlobalTopIcons) se
            superposent naturellement ici puisque le Jardin est désormais le tout premier bloc. */}
        <GardenGreenhouse />

        {/* 2. Jauges séparées mental / physique / douleur — masquées si l'option est désactivée */}
        {separateGaugesEnabled && <EnergyGauges />}

        {/* 3. Bloc statut — titre + résumé du jour */}
        <View style={[s.statusBlock, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <Text style={[s.statusTitle, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(22) }]}>Bonjour {userName || 'toi'} !</Text>
          <Text style={[s.statusLine, { color: th.textSub, fontFamily: th.body }]}>{questSummary}</Text>
          {!maskEnergy && (
            <Text style={[s.statusLine, { color: th.textSub, fontFamily: th.body }]}>Énergie à {pct}% aujourd'hui.</Text>
          )}
        </View>

        {/* 4. Bannière Crise — raccourci vers l'onglet Crise de la Safe Place */}
        {!th.dark ? (
          <LinearGradient colors={['#DE7CCB', '#A72A8E']} style={s.crisisBanner}>
            <View style={s.crisisTextWrap}>
              <Ionicons name="chatbubble-ellipses" size={18} color="#FEEEFC" />
              <Text style={s.crisisTxt}>Besoin de parler maintenant ?</Text>
            </View>
            <TouchableOpacity
              style={s.crisisBtn}
              onPress={() => nav.navigate('Safe Place', { initialTab: 'crise' })}
              activeOpacity={0.85}
            >
              <Text style={s.crisisBtnTxt}>Voir</Text>
            </TouchableOpacity>
          </LinearGradient>
        ) : (
          <View style={[s.crisisBanner, { backgroundColor: th.cardBg, borderWidth: 1.5, borderColor: th.cardBorder }]}>
            <View style={s.crisisTextWrap}>
              <Ionicons name="chatbubble-ellipses" size={18} color={th.textMain} />
              <Text style={[s.crisisTxt, { color: th.textMain }]}>Besoin de parler maintenant ?</Text>
            </View>
            <TouchableOpacity
              style={[s.crisisBtn, { backgroundColor: 'rgba(222,124,203,0.22)' }]}
              onPress={() => nav.navigate('Safe Place', { initialTab: 'crise' })}
              activeOpacity={0.85}
            >
              <Text style={[s.crisisBtnTxt, { color: '#DE7CCB' }]}>Voir</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Bonbonnière illustrée + stats + CTA test énergétique — masquée si les jauges
            séparées sont actives : le bocal "Mental" de la rangée ci-dessus montre déjà
            la même valeur (bonbonsCurrent/bonbonsMax), pas besoin des deux. */}
        {!separateGaugesEnabled && (
          <View style={s.jarSection}>
            <StarJar bonbons={bonbonsCurrent} max={bonbonsMax} />
          </View>
        )}
        <View style={[s.statsCard, th.dark && { backgroundColor: th.cardBg }, separateGaugesEnabled && { marginTop: spacing.lg }]}>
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
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Bocal styles ──────────────────────────────────────────────────────────────
// Gabarit réduit, aligné sur le petit bocal compact de jauges_triple.html
// (l'ancien format 160×175 était disproportionné à côté du nouveau Jardin plein cadre).
const jar = StyleSheet.create({
  wrap: { alignItems: 'center' },
  lidTop: { width: 58, height: 9, backgroundColor: '#F8CB62', borderTopLeftRadius: 6, borderTopRightRadius: 6, borderWidth: 1.5, borderColor: '#F7BD36', zIndex: 2 },
  lidBand: { width: 62, height: 11, backgroundColor: '#DE7CCB', borderWidth: 1.5, borderColor: '#D558BC', marginTop: -1 },
  body: {
    width: 100, height: 110, position: 'relative',
    backgroundColor: 'rgba(255,255,255,0.55)', borderWidth: 2, borderColor: '#2D1D58',
    borderTopLeftRadius: 9, borderTopRightRadius: 9,
    borderBottomLeftRadius: 38, borderBottomRightRadius: 38, overflow: 'hidden',
  },
  star: { position: 'absolute', fontWeight: '700' },
});

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1 },
  fruitBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0 },

  statusBlock: { marginHorizontal: spacing.lg, marginTop: spacing.lg, borderRadius: 18, borderWidth: 1.5, padding: 16, gap: 6, zIndex: 1 },
  statusTitle: { marginBottom: 2 },
  statusLine: { fontSize: 13, lineHeight: 18 },

  crisisBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: spacing.lg, marginTop: spacing.lg, borderRadius: 16, padding: 16, zIndex: 1 },
  crisisTextWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, marginRight: 10 },
  crisisTxt: { color: '#FEEEFC', fontSize: 13.5, fontWeight: '600', flex: 1, fontFamily: 'Quicksand_700Bold' },
  crisisBtn: { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 14, paddingVertical: 9, paddingHorizontal: 18 },
  crisisBtnTxt: { color: colors.raspberry, fontSize: 12.5, fontFamily: 'Quicksand_700Bold' },

  jarSection: { alignItems: 'center', paddingTop: spacing.md, paddingBottom: spacing.md, zIndex: 2 },

  statsCard: { backgroundColor: 'rgba(138,90,122,0.92)', marginHorizontal: spacing.lg, marginTop: -14, borderRadius: 20, padding: 16, paddingTop: 22, marginBottom: 14, zIndex: 1, alignItems: 'center' },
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
});
