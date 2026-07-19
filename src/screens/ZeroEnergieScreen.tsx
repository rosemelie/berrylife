import React, { useState } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { fonts } from '../theme';
import { COMPANIONS } from '../data/companions';

// Pool dédié Mode Zéro Énergie (carnet — 25 quêtes, plafond -1 bonbon maximum, jamais plus,
// quel que soit le geste. Répartition : 9 bonifiées (repos actif), 8 neutres (geste minimal,
// sans impact), 8 à -1 (le plafond maximal de ce pool). "Prendre son traitement"/"Se brosser
// les dents" sont coûtés à -1 malgré leur apparente banalité : ils demandent une charge mentale
// réelle (se souvenir, s'organiser, initier le geste) précisément le jour où c'est le plus dur.
const SURVIVAL_QUESTS = [
  { id: 1,  icon: '🛌', name: 'Rester allongée, sans rien faire d\'autre',            value: 1 },
  { id: 2,  icon: '🌫️', name: 'Se laisser exister sans objectif',                    value: 1 },
  { id: 3,  icon: '😴', name: 'Faire une sieste',                                     value: 2 },
  { id: 4,  icon: '♨️', name: 'S\'allonger avec une bouillotte',                      value: 1 },
  { id: 5,  icon: '🧸', name: 'Câliner une peluche ou un animal',                     value: 1 },
  { id: 6,  icon: '🌸', name: 'Regarder quelque chose de doux',                       value: 1 },
  { id: 7,  icon: '🎵', name: 'Écouter une berceuse ou musique très douce',           value: 1 },
  { id: 8,  icon: '🎮', name: 'Jouer à un jeu réconfortant',                          value: 1 },
  { id: 9,  icon: '⏸️', name: 'Faire une pause',                                      value: 1 },
  { id: 10, icon: '🌧️', name: 'Écouter un son apaisant (pluie, playlist)',           value: 0 },
  { id: 11, icon: '🖼️', name: 'Regarder une photo qui rassure',                      value: 0 },
  { id: 12, icon: '🧣', name: 'Se couvrir d\'une couverture',                         value: 0 },
  { id: 13, icon: '🥪', name: 'Manger quelque chose déjà prêt',                       value: 0 },
  { id: 14, icon: '🛏️', name: 'Changer de position dans le lit',                     value: 0 },
  { id: 15, icon: '📱', name: 'Traîner sur internet',                                 value: 0 },
  { id: 16, icon: '🧺', name: 'Jeter un mouchoir/déchet à portée de main',            value: 0 },
  { id: 17, icon: '🧻', name: 'Lingette pour le visage',                              value: 0 },
  { id: 18, icon: '🪟', name: 'Ouvrir les rideaux ou une fenêtre',                     value: -1 },
  { id: 19, icon: '🧎', name: 'S\'asseoir dans le lit quelques instants',              value: -1 },
  { id: 20, icon: '🐈', name: 'Toilette de chat (visage, aisselles)',                  value: -1 },
  { id: 21, icon: '🤝', name: 'Demander de l\'aide à quelqu\'un',                      value: -1 },
  { id: 22, icon: '💊', name: 'Prendre son traitement habituel',                       value: -1 },
  { id: 23, icon: '🪥', name: 'Se brosser les dents',                                  value: -1 },
  { id: 24, icon: '💧', name: 'Prendre une bouteille d\'eau à côté du lit',            value: -1 },
  { id: 25, icon: '🐾', name: 'Nourrir ses animaux',                                   value: -1 },
];

export function ZeroEnergieScreen() {
  const {
    companion, toggle: toggleStoreFlag, bonbonsMax,
    todayBasket, todayDoneIds, todaySkippedIds, markTodayQuestDone, unmarkTodayQuestDone,
    restoreBonbons, consumeBonbons, addQuestCompleted, addGrowthPoints,
  } = useStore();
  const th = useTheme();
  const comp = COMPANIONS[companion];
  const navigation = useNavigation();
  const [done, setDone] = useState<number[]>([]);

  // Quêtes du panier du jour encore ouvertes (dont celles ajoutées manuellement) — restent visibles
  // et faisables ici si l'utilisateur en a la force, sans jamais être imposées.
  const remainingBasketQuests = todayBasket.filter(q => !todayDoneIds.includes(q.id) && !todaySkippedIds.includes(q.id));

  const exitZeroEnergie = () => {
    toggleStoreFlag('zeroEnergieMode');
    // Sortie à 20% de la capacité max (carnet) — restoreBonbons plafonne déjà à bonbonsMax.
    restoreBonbons(Math.round(bonbonsMax * 0.2));
    // navigation.goBack() peut renvoyer vers n'importe quel onglet visité avant (historique des tabs) —
    // on veut toujours revenir sur Quête, d'où on vient systématiquement ici.
    (navigation as any).navigate('Quête');
  };

  // Applique l'effet bonbon de la quête (borné à -1 côté carnet, jamais plus) — symétrique à
  // l'annulation, sur le même principe que handleDone/handleUndo du Panier du jour.
  const toggleQuest = (id: number) => {
    const q = SURVIVAL_QUESTS.find(x => x.id === id);
    if (!q) return;
    const isDone = done.includes(id);
    if (isDone) {
      setDone(prev => prev.filter(x => x !== id));
      if (q.value > 0) consumeBonbons(q.value);
      else if (q.value < 0) restoreBonbons(-q.value);
    } else {
      setDone(prev => [...prev, id]);
      if (q.value > 0) restoreBonbons(q.value);
      else if (q.value < 0) consumeBonbons(-q.value);
    }
  };

  // Alimente la réserve commune du Jardin (Accueil) — même barème que le Panier du jour.
  const GROWTH_REWARD_MAP: Record<string, number> = { repos: 2, routine: 2, mission: 3, attaque: 5 };
  const growthReward = (q: { type: string }) => GROWTH_REWARD_MAP[q.type] ?? 2;

  // Récompense en bonbons d'une quête repos — même barème que getReward() dans QuetesScreen.tsx :
  // priorité au montant propre à la quête (q.reward, présent à l'exécution même si absent du type
  // todayBasket), sinon le montant fixe par type (REWARD_MAP).
  const REWARD_MAP: Record<string, number> = { repos: 2, routine: 2, mission: 3, attaque: 5 };
  const getReward = (q: { type: string; reward?: number }) => (q.reward ?? REWARD_MAP[q.type] ?? 2);

  const toggleBasketQuest = (q: typeof todayBasket[0]) => {
    if (todayDoneIds.includes(q.id)) {
      unmarkTodayQuestDone(q.id);
      if (q.type === 'repos') consumeBonbons(getReward(q));
      else restoreBonbons(q.cost);
      addQuestCompleted(-1);
      addGrowthPoints(-growthReward(q));
    } else {
      markTodayQuestDone(q.id);
      if (q.type === 'repos') restoreBonbons(getReward(q));
      else consumeBonbons(q.cost);
      addQuestCompleted();
      addGrowthPoints(growthReward(q));
    }
  };

  const ZERO_MSG: Record<string, string> = {
    cherry: "Hey. Aujourd'hui c'est une journée pause. Aucune vraie quête. Ton seul objectif : traverser ça doucement. Je suis là. 💜",
    memelou: "Oh non !! Mais c'est ok !! On met tout en pause aujourd'hui, promis !! Reste au chaud et laisse-toi être 🌸",
    berry: "Zéro énergie détecté. Aucune quête normale aujourd'hui. Options de survie uniquement. C'est suffisant. 🫐",
    mure: "JOURNÉE REPOS FORCÉE, ordre de la Mure !! Même pas le droit de culpabiliser, compris ?! (•̀ ω •́)y 🍇",
    malika: "chut... c'est une journée pause. aucune vraie quête ne t'attend. ton seul objectif est de survivre avec douceur. 🥝",
    olive: "tu n'as rien à faire aujourd'hui. vraiment rien. juste exister — c'est déjà beaucoup. je suis là. 🫒",
  };

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        {/* Header */}
        <View style={s.header}>
          <Text style={[s.title, { fontFamily: th.heading, fontSize: th.fs(20) }]}>🪫 Mode Zéro Énergie</Text>
        </View>

        {/* Jar status */}
        <View style={s.jarStatus}>
          <Text style={s.jarIcon}>🫙💤</Text>
          <Text style={s.jarText}>Ta bonbonnière est vide aujourd'hui.</Text>
        </View>

        {/* Compagnon */}
        <View style={s.compBox}>
          <View style={s.compAva}>
            <Text style={{ fontSize: 28 }}>{comp.emoji}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[s.compName, { fontFamily: th.heading, fontSize: th.fs(14) }]}>{comp.name} murmure :</Text>
            <Text style={[s.compText, { fontFamily: th.body, fontSize: th.fs(13) }]}>{ZERO_MSG[companion] || ZERO_MSG.memelou}</Text>
          </View>
        </View>

        {/* Quêtes de survie */}
        <Text style={[s.questTitle, { fontFamily: th.heading, fontSize: th.fs(16) }]}>Options de survie bienveillantes :</Text>
        <View style={s.questList}>
          {SURVIVAL_QUESTS.map(q => {
            const isDone = done.includes(q.id);
            return (
              <TouchableOpacity
                key={q.id}
                style={[s.questItem, isDone && s.questDone]}
                onPress={() => toggleQuest(q.id)}
                activeOpacity={0.8}
              >
                <View style={[s.checkbox, isDone && s.checkboxDone]}>
                  {isDone && <Text style={{ color: '#FEEEFC', fontSize: 13, fontWeight: 'bold' }}>✓</Text>}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[s.qName, { fontFamily: th.bodyBold, fontSize: th.fs(14) }, isDone && s.qNameDone]}>{q.icon} {q.name}</Text>
                  <Text style={[s.qDesc, { fontFamily: th.body, fontSize: th.fs(12) }]}>
                    {q.value > 0 ? `+${q.value}⭐` : q.value < 0 ? `${q.value}⭐` : 'neutre'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Panier du jour — reste visible et faisable, jamais imposé (dont les quêtes ajoutées à la main) */}
        {remainingBasketQuests.length > 0 && (
          <>
            <Text style={[s.questTitle, { fontFamily: th.heading, fontSize: th.fs(16) }]}>Ta liste du jour (si tu en as la force) :</Text>
            <View style={s.questList}>
              {remainingBasketQuests.map(q => (
                <TouchableOpacity
                  key={q.id}
                  style={s.questItem}
                  onPress={() => toggleBasketQuest(q)}
                  activeOpacity={0.8}
                >
                  <View style={s.checkbox} />
                  <View style={{ flex: 1 }}>
                    <Text style={[s.qName, { fontFamily: th.bodyBold, fontSize: th.fs(14) }]}>{q.label}</Text>
                    <Text style={[s.qDesc, { fontFamily: th.body, fontSize: th.fs(12) }]}>
                      {q.type === 'repos' ? `restaure ${getReward(q)}⭐` : `coûte ${q.cost}⭐`}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {/* Bouton retour */}
        <TouchableOpacity style={s.btnRestore} onPress={exitZeroEnergie}>
          <Text style={[s.btnRestoreText, { fontFamily: th.heading, fontSize: th.fs(14) }]}>J'ai retrouvé un peu d'énergie...</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1B1236' },

  header: { paddingVertical: 24, paddingHorizontal: 20, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  title: { fontFamily: fonts.heading, fontSize: 20, color: '#FDE1F9' },

  jarStatus: { alignItems: 'center', marginTop: 10, marginBottom: 20 },
  jarIcon: { fontSize: 40, marginBottom: 5, opacity: 0.7 },
  jarText: { fontSize: 13, color: '#DE7CCB' },

  compBox: { flexDirection: 'row', gap: 12, marginHorizontal: 20, backgroundColor: '#2D1D58', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', marginBottom: 24 },
  compAva: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(0,0,0,0.2)', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  compName: { fontFamily: fonts.heading, fontSize: 14, color: '#F9B0F0', marginBottom: 4 },
  compText: { fontSize: 13, color: '#FDE1F9', lineHeight: 20 },

  questTitle: { fontFamily: fonts.heading, fontSize: 16, color: '#FDE1F9', marginHorizontal: 20, marginBottom: 12, paddingBottom: 5, borderBottomWidth: 1, borderBottomColor: '#6240BF', borderStyle: 'dashed' },
  questList: { paddingHorizontal: 20, gap: 10 },
  questItem: { backgroundColor: '#2D1D58', borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: 'transparent' },
  questDone: { opacity: 0.5, borderColor: '#77C23D', backgroundColor: 'rgba(108,138,110,0.1)' },

  checkbox: { width: 24, height: 24, borderRadius: 8, borderWidth: 2, borderColor: '#6240BF', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  checkboxDone: { backgroundColor: '#77C23D', borderColor: '#77C23D' },
  qName: { fontSize: 14, fontWeight: '600', color: '#FDE1F9', marginBottom: 2 },
  qNameDone: { textDecorationLine: 'line-through' },
  qDesc: { fontSize: 12, color: '#DE7CCB', lineHeight: 18 },

  btnRestore: { marginHorizontal: 20, marginTop: 30, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: '#6240BF', alignItems: 'center' },
  btnRestoreText: { fontFamily: fonts.heading, fontSize: 14, color: '#DE7CCB' },
});
