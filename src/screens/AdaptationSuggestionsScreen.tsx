import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../store/useStore';
import { ADAPTATION_SUGGESTIONS, SUGGESTION_TOGGLE_KEY } from '../data/adaptationSuggestions';
import { fonts } from '../theme';

// Suggestions groupées (carnet — "Suggestion d'adaptation") : dérivées des
// particularités cochées à la création de compte (CreationCompte) et du
// compagnon obtenu au Questionnaire de connaissance. Chaque réglage reste
// opt-in, activé en un tap — jamais appliqué automatiquement.
export function AdaptationSuggestionsScreen() {
  const store = useStore();
  const suggested = ADAPTATION_SUGGESTIONS.filter(s =>
    s.neurodivIds.some(id => store.userNeurodivergences.includes(id))
  );

  const isActive = (id: string): boolean => {
    if (id === 'dyslexieFont') return store.dyslexiaFont && store.textSize !== 'S';
    const key = SUGGESTION_TOGGLE_KEY[id];
    return key ? Boolean((store as any)[key]) : false;
  };

  const applySuggestion = (id: string) => {
    if (id === 'dyslexieFont') {
      if (!store.dyslexiaFont) store.toggleDyslexia();
      if (store.textSize === 'S' || store.textSize === 'M') store.setTextSize('L');
      return;
    }
    const key = SUGGESTION_TOGGLE_KEY[id];
    if (!key) return;
    if (key === 'overstimulatedMode') { if (!store.overstimulatedMode) store.toggleOverstimulated(); return; }
    store.toggle(key as any);
  };

  const finish = () => store.setHasSeenAdaptationSuggestions(true);

  return (
    <SafeAreaView style={s.root} edges={['top', 'bottom']}>
      <Image source={require('../../assets/fond fruit.png')} style={s.fruitBg} resizeMode="repeat" />

      <View style={s.header}>
        <Text style={s.headTitle}>Options de confort</Text>
        <Text style={s.headSub}>
          {suggested.length > 0
            ? 'Voici des réglages qui pourraient t\'aider, selon ce que tu nous as partagé. Active ceux que tu veux.'
            : 'Aucun réglage particulier suggéré pour l\'instant — tu peux tout retrouver dans Paramètres plus tard.'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {/* Divulgation détection de sécurité (brief dédié §4) — avant le premier message
            échangé avec un compagnon, pas seulement dans les CGU. Message honnête, pas
            anxiogène : explique ce qui se passe sans jamais prétendre alerter quelqu'un
            à la place de l'utilisateur·rice. */}
        <View style={s.safetyCard}>
          <Text style={s.safetyIcon}>💜</Text>
          <Text style={s.safetyTxt}>
            Une précision avant de discuter avec ta compagnonne : si un signal de danger actuel
            apparaît dans ce que tu écris, l'app t'affichera des ressources d'aide capables
            d'agir tout de suite. Elle ne prévient jamais quelqu'un à ta place — c'est toujours
            toi qui décides d'appeler ou non.
          </Text>
        </View>

        {suggested.map(sg => {
          const active = isActive(sg.id);
          return (
            <View key={sg.id} style={[s.card, active && s.cardActive]}>
              <Text style={s.icon}>{sg.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.cardLabel}>{sg.label}</Text>
                <Text style={s.cardDesc}>{sg.desc}</Text>
              </View>
              <TouchableOpacity
                style={[s.activateBtn, active && s.activateBtnOn]}
                onPress={() => applySuggestion(sg.id)}
                activeOpacity={0.85}
              >
                <Text style={[s.activateTxt, active && s.activateTxtOn]}>{active ? '✓' : 'Activer'}</Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </ScrollView>

      <View style={s.footer}>
        <TouchableOpacity style={s.btnNext} onPress={finish} activeOpacity={0.85}>
          <Text style={s.btnNextTxt}>Continuer</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────

const BD = '#470002';
const BORDER = '#FCDAF8';

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FDE1F9' },
  fruitBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.4 },

  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 },
  headTitle: { fontFamily: fonts.heading, fontSize: 22, color: BD, marginBottom: 6, textAlign: 'center' },
  headSub: { fontFamily: fonts.body, fontSize: 13, color: '#5E1750', textAlign: 'center', lineHeight: 19 },

  content: { paddingHorizontal: 20, paddingBottom: 20, gap: 12 },

  safetyCard: {
    flexDirection: 'row', gap: 10, alignItems: 'flex-start',
    backgroundColor: 'rgba(70,21,28,0.06)', borderRadius: 16,
    borderWidth: 1.5, borderColor: BORDER, padding: 14,
  },
  safetyIcon: { fontSize: 18 },
  safetyTxt: { flex: 1, fontFamily: fonts.body, fontSize: 11.5, color: '#5E1750', lineHeight: 17 },

  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: 18,
    borderWidth: 1.5, borderColor: BORDER, padding: 14,
  },
  cardActive: { borderColor: '#77C23D', backgroundColor: 'rgba(119,194,61,0.08)' },
  icon: { fontSize: 26 },
  cardLabel: { fontFamily: fonts.bodyBold, fontSize: 14, color: BD, marginBottom: 2 },
  cardDesc: { fontFamily: fonts.body, fontSize: 11.5, color: '#5E1750', lineHeight: 16 },

  activateBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5, borderColor: '#DE7CCB' },
  activateBtnOn: { backgroundColor: '#77C23D', borderColor: '#77C23D' },
  activateTxt: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#DE7CCB' },
  activateTxtOn: { color: '#FEEEFC' },

  footer: { padding: 20, paddingTop: 4 },
  btnNext: { paddingVertical: 15, backgroundColor: BD, borderRadius: 16, alignItems: 'center' },
  btnNextTxt: { fontFamily: fonts.heading, fontSize: 16, color: '#FEEEFC' },
});
