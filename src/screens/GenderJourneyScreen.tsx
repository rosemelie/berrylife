import React, { useState } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, Text, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { spacing } from '../theme';

const PRONOUNS = [
  { v: 'iel', l: 'Iel / Iels' },
  { v: 'elle', l: 'Elle / Elles' },
  { v: 'il', l: 'Il / Ils' },
  { v: 'mixte', l: 'Mélange-moi ! ✨' },
  { v: 'autre', l: 'Demandez-moi' },
];

// Échelle rapide dysphorie ↔ euphorie de genre — distincte de l'humeur générale du Journal
const CHECKIN_SCALE = [
  { v: 1, emoji: '😞', label: 'Dysphorie forte' },
  { v: 2, emoji: '😕', label: 'Un peu difficile' },
  { v: 3, emoji: '😐', label: 'Neutre' },
  { v: 4, emoji: '🙂', label: 'Plutôt bien' },
  { v: 5, emoji: '🥰', label: 'Euphorie de genre' },
];

const MONTHS_SHORT = ['jan','fév','mar','avr','mai','juin','juil','août','sep','oct','nov','déc'];
function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

export function GenderJourneyScreen() {
  const nav = useNavigation() as any;
  const {
    userName, userPronouns, setUserName, setUserPronouns,
    genderCheckins, addGenderCheckin,
    hrtLogs, addHrtLog,
    transitionEntries, addTransitionEntry,
  } = useStore();
  const th = useTheme();

  const todayStr = new Date().toISOString().split('T')[0];
  const todayCheckin = genderCheckins.find(c => c.date === todayStr)?.value;

  const [name, setName] = useState(userName);
  const [hrtMed, setHrtMed] = useState('');
  const [hrtDose, setHrtDose] = useState('');
  const [note, setNote] = useState('');

  return (
    <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        <View style={[s.header, { backgroundColor: th.headerBg }]}>
          <TouchableOpacity onPress={() => nav.goBack()} style={s.backBtn} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Retour">
            <Ionicons name="arrow-back" size={20} color={th.textMain} />
          </TouchableOpacity>
          <Text style={[s.title, { color: th.textMain, fontFamily: th.heading }]}>🌈 Transition & genre</Text>
        </View>
        <Text style={[s.introTxt, { color: th.textSub }]}>
          Un espace à toi pour ton identité, ton suivi médical si tu en as un, et tes jalons — à ton rythme, sans pression.
        </Text>

        {/* Identité */}
        <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <Text style={[s.cardTitle, { color: th.textMain, fontFamily: th.heading }]}>Mon identité</Text>
          <Text style={[s.label, { color: th.textSub }]}>Prénom</Text>
          <TextInput
            style={[s.input, { backgroundColor: th.inputBg, borderColor: th.cardBorder, color: th.textMain, fontFamily: th.body }]}
            value={name}
            onChangeText={setName}
            onBlur={() => setUserName(name.trim() || userName)}
            placeholder="Ton prénom"
            placeholderTextColor={th.textSub}
          />
          <Text style={[s.label, { color: th.textSub, marginTop: 12 }]}>Pronoms</Text>
          <View style={s.chipsRow}>
            {PRONOUNS.map(p => (
              <TouchableOpacity
                key={p.v}
                style={[s.chip, { borderColor: th.cardBorder }, userPronouns === p.v && s.chipActive]}
                onPress={() => setUserPronouns(p.v)}
              >
                <Text style={[s.chipTxt, { color: th.textSub }, userPronouns === p.v && s.chipTxtActive]}>{p.l}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Check-in dysphorie/euphorie */}
        <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <Text style={[s.cardTitle, { color: th.textMain, fontFamily: th.heading }]}>Comment tu te sens dans ton genre aujourd'hui ?</Text>
          <View style={s.checkinRow}>
            {CHECKIN_SCALE.map(c => (
              <TouchableOpacity
                key={c.v}
                style={[s.checkinBtn, todayCheckin === c.v && { borderColor: '#DE7CCB', backgroundColor: '#FDE1F9' }]}
                onPress={() => addGenderCheckin(c.v)}
              >
                <Text style={{ fontSize: 22 }}>{c.emoji}</Text>
                <Text style={[s.checkinLbl, { color: th.textSub }]}>{c.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Suivi HRT */}
        <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <Text style={[s.cardTitle, { color: th.textMain, fontFamily: th.heading }]}>Suivi HRT (facultatif)</Text>
          <Text style={[s.label, { color: th.textSub, fontWeight: '400', marginBottom: 10 }]}>
            Note tes prises pour garder un historique — utile pour toi ou ton suivi médical.
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              style={[s.input, { flex: 1, backgroundColor: th.inputBg, borderColor: th.cardBorder, color: th.textMain, fontFamily: th.body }]}
              placeholder="Médicament (ex: œstrogènes)"
              placeholderTextColor={th.textSub}
              value={hrtMed}
              onChangeText={setHrtMed}
            />
            <TextInput
              style={[s.input, { width: 90, backgroundColor: th.inputBg, borderColor: th.cardBorder, color: th.textMain, fontFamily: th.body }]}
              placeholder="Dose"
              placeholderTextColor={th.textSub}
              value={hrtDose}
              onChangeText={setHrtDose}
            />
          </View>
          <TouchableOpacity
            style={s.addBtn}
            onPress={() => {
              if (!hrtMed.trim()) return;
              addHrtLog(hrtMed.trim(), hrtDose.trim());
              setHrtMed(''); setHrtDose('');
            }}
          >
            <Ionicons name="add-circle" size={18} color="#DE7CCB" />
            <Text style={s.addBtnTxt}>Ajouter une prise</Text>
          </TouchableOpacity>
          {hrtLogs.slice(0, 8).map((log, i) => (
            <View key={i} style={[s.logRow, { borderColor: th.cardBorder }]}>
              <Text style={[s.logDate, { color: th.textSub }]}>{formatDate(log.date)}</Text>
              <Text style={[s.logTxt, { color: th.textMain }]}>{log.medication}{log.dose ? ` · ${log.dose}` : ''}</Text>
            </View>
          ))}
        </View>

        {/* Journal de transition */}
        <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <Text style={[s.cardTitle, { color: th.textMain, fontFamily: th.heading }]}>Mes jalons</Text>
          <Text style={[s.label, { color: th.textSub, fontWeight: '400', marginBottom: 10 }]}>
            Un coming-out, une démarche administrative, un petit pas qui compte — note-le ici.
          </Text>
          <TextInput
            style={[s.input, { minHeight: 70, textAlignVertical: 'top', backgroundColor: th.inputBg, borderColor: th.cardBorder, color: th.textMain, fontFamily: th.body }]}
            placeholder="Ce que tu veux garder en mémoire..."
            placeholderTextColor={th.textSub}
            multiline
            value={note}
            onChangeText={setNote}
          />
          <TouchableOpacity
            style={s.addBtn}
            onPress={() => {
              if (!note.trim()) return;
              addTransitionEntry(note.trim());
              setNote('');
            }}
          >
            <Ionicons name="add-circle" size={18} color="#DE7CCB" />
            <Text style={s.addBtnTxt}>Ajouter ce jalon</Text>
          </TouchableOpacity>
          {transitionEntries.slice(0, 10).map((entry, i) => (
            <View key={i} style={[s.logRow, { borderColor: th.cardBorder, flexDirection: 'column', alignItems: 'flex-start', gap: 2 }]}>
              <Text style={[s.logDate, { color: th.textSub }]}>{formatDate(entry.date)}</Text>
              <Text style={[s.logTxt, { color: th.textMain }]}>{entry.note}</Text>
            </View>
          ))}
          {transitionEntries.length === 0 && (
            <Text style={[s.emptyTxt, { color: th.textSub }]}>Aucun jalon noté pour l'instant.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: 10, paddingBottom: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 20 },
  introTxt: { fontSize: 12, lineHeight: 17, marginHorizontal: spacing.lg, marginBottom: 4 },

  card: { margin: spacing.md, borderRadius: 18, padding: 16, borderWidth: 1.5 },
  cardTitle: { fontSize: 15, marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6 },

  input: { borderWidth: 1.5, borderRadius: 12, padding: 10, fontSize: 13 },

  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1.5, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 12 },
  chipActive: { backgroundColor: '#DE7CCB', borderColor: '#DE7CCB' },
  chipTxt: { fontSize: 12, fontWeight: '600' },
  chipTxtActive: { color: '#FEEEFC' },

  checkinRow: { flexDirection: 'row', justifyContent: 'space-between' },
  checkinBtn: { flex: 1, alignItems: 'center', borderRadius: 12, borderWidth: 1.5, borderColor: '#FCDAF8', paddingVertical: 8, gap: 3, marginHorizontal: 2 },
  checkinLbl: { fontSize: 8, textAlign: 'center' },

  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, alignSelf: 'flex-start' },
  addBtnTxt: { color: '#DE7CCB', fontWeight: '700', fontSize: 12 },

  logRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, paddingVertical: 8, gap: 8 },
  logDate: { fontSize: 11 },
  logTxt: { fontSize: 12, fontWeight: '600', flex: 1 },
  emptyTxt: { fontSize: 12, fontStyle: 'italic', opacity: 0.6, marginTop: 6 },
});
