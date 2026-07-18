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

const SURVIVAL_QUESTS = [
  { id: 1, icon: '💧', name: "Boire une gorgée d'eau", desc: 'Même si tu es dans ton lit, une gorgée suffit.' },
  { id: 2, icon: '🥨', name: 'Manger un truc rapide', desc: 'Directement dans la boîte, sans cuisiner ni vaisselle.' },
  { id: 3, icon: '🧻', name: 'Toilette de chat', desc: "Une lingette sur le visage ou un peu d'eau fraîche." },
  { id: 4, icon: '☁️', name: 'Regarder le plafond', desc: "S'autoriser à ne absolument rien faire. Sans culpabiliser." },
  { id: 5, icon: '🛏️', name: 'Changer de position', desc: "Si tu es couché·e, tourne-toi de l'autre côté pour soulager ton dos." },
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
    // Ajoute 15% de la capacité max à la réserve actuelle (restoreBonbons plafonne déjà à bonbonsMax).
    restoreBonbons(Math.round(bonbonsMax * 0.15));
    // navigation.goBack() peut renvoyer vers n'importe quel onglet visité avant (historique des tabs) —
    // on veut toujours revenir sur Quête, d'où on vient systématiquement ici.
    (navigation as any).navigate('Quête');
  };

  const toggleQuest = (id: number) => {
    setDone(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  // Alimente la réserve commune du Jardin (Accueil) — même barème que le Panier du jour.
  const GROWTH_REWARD_MAP: Record<string, number> = { repos: 2, routine: 2, mission: 3, attaque: 5 };
  const growthReward = (q: { type: string }) => GROWTH_REWARD_MAP[q.type] ?? 2;

  const toggleBasketQuest = (q: typeof todayBasket[0]) => {
    if (todayDoneIds.includes(q.id)) {
      unmarkTodayQuestDone(q.id);
      if (q.type === 'repos') consumeBonbons(q.reward ?? 2);
      else restoreBonbons(q.cost);
      addQuestCompleted(-1);
      addGrowthPoints(-growthReward(q));
    } else {
      markTodayQuestDone(q.id);
      if (q.type === 'repos') restoreBonbons(q.reward ?? 2);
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
                  <Text style={[s.qDesc, { fontFamily: th.body, fontSize: th.fs(12) }]}>{q.desc}</Text>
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
                      {q.type === 'repos' ? `restaure ${q.reward ?? 2}⭐` : `coûte ${q.cost}⭐`}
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
