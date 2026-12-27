import React from 'react';
import {
  View, StyleSheet, TouchableOpacity, Text, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { colors } from '../theme';

const DAYS = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const MONTHS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];

function formatToday() {
  const d = new Date();
  return `aujourd'hui, ${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function JournalScreen() {
  const nav = useNavigation() as any;
  const th = useTheme();

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <LinearGradient colors={['#DE7CCB', '#DE7CCB', '#F9B0F0']} style={StyleSheet.absoluteFill} />
      <Image source={require('../../assets/fond fruit.png')} style={s.fruitBg} resizeMode="repeat" />

      <Text style={s.dateTxt}>{formatToday()}</Text>

      {/* Carnet illustré — ouvre l'écriture du jour */}
      <TouchableOpacity style={s.notebookWrap} onPress={() => nav.navigate('JournalEntry')} activeOpacity={0.85}>
        <View style={s.notebookSpiral}>
          {Array.from({ length: 9 }, (_, i) => <View key={i} style={s.spiralRing} />)}
        </View>
        <View style={s.notebook}>
          <View style={s.notebookAva}><Text style={{ fontSize: 30 }}>🫐</Text></View>
        </View>
      </TouchableOpacity>

      {/* Raccourcis */}
      <View style={s.shortcutsRow}>
        <TouchableOpacity style={s.shortcut} onPress={() => nav.navigate('CycleTracking')} activeOpacity={0.85}>
          <View style={[s.shortcutIcon, { backgroundColor: '#FEEEFC' }]}>
            <Text style={{ fontSize: 26 }}>💧</Text>
          </View>
          <Text style={s.shortcutLbl}>suivis de cycle et{'\n'}de contraceptif</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.shortcut} onPress={() => nav.navigate('GenderJourney')} activeOpacity={0.85}>
          <View style={[s.shortcutIcon, { backgroundColor: '#FEEEFC' }]}>
            <Text style={{ fontSize: 26 }}>🌈</Text>
          </View>
          <Text style={s.shortcutLbl}>transition et{'\n'}genre</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.shortcut} onPress={() => nav.navigate('Parcours')} activeOpacity={0.85}>
          <View style={[s.shortcutIcon, { backgroundColor: '#FEEEFC' }]}>
            <Text style={{ fontSize: 26 }}>🌱</Text>
          </View>
          <Text style={s.shortcutLbl}>mon{'\n'}parcours</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  fruitBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.4 },

  dateTxt: { color: colors.chocolateKisses, fontFamily: 'Quicksand_700Bold', fontSize: 14, marginTop: 46, marginLeft: 24, zIndex: 1 },

  notebookWrap: { alignItems: 'center', marginTop: 40, zIndex: 1 },
  notebookSpiral: { position: 'absolute', left: '18%', top: 10, bottom: 10, justifyContent: 'space-between', zIndex: 2 },
  spiralRing: { width: 16, height: 16, borderRadius: 8, borderWidth: 2.5, borderColor: '#402A7E', backgroundColor: '#FBDE9C' },
  notebook: {
    width: '64%', aspectRatio: 0.78, backgroundColor: '#F9B0F0', borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#0A0613', shadowOpacity: 0.25, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6,
  },
  notebookAva: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#FEEEFC', alignItems: 'center', justifyContent: 'center' },

  shortcutsRow: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 36, zIndex: 1 },
  shortcut: { alignItems: 'center', width: 100 },
  shortcutIcon: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  shortcutLbl: { color: '#5E1750', fontFamily: 'Quicksand_700Bold', fontSize: 12, textAlign: 'center', lineHeight: 16 },
});
