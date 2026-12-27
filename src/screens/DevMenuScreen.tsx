import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Text, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useStore } from '../store/useStore';

// Menu QA — liste toutes les pages de l'app pour les revoir individuellement,
// sans repasser par tout le parcours (auth → création de compte → questionnaire...)
// à chaque fois. Accessible uniquement via ?qa=1 dans l'URL (web), voir App.tsx.
const SECTIONS: { title: string; routes: { label: string; route: string; params?: object }[] }[] = [
  {
    title: 'Nouvelle version',
    routes: [
      { label: 'Parler à son compagnon', route: 'Main', params: { screen: 'Compagnon' } },
      { label: 'Les nouveaux boutons', route: 'Boutons' },
      { label: 'Planche de style', route: 'Style' },
    ],
  },
  {
    title: 'Onboarding',
    routes: [
      { label: 'Connexion / Auth', route: 'InscriptionConnexion' },
      { label: 'Création de compte', route: 'CreationCompte' },
      { label: 'Questionnaire de connaissance', route: 'QuestionnaireConnaissance' },
      { label: "Suggestion d'adaptation", route: 'SuggestionAdaptation' },
    ],
  },
  {
    title: 'Application principale (5 onglets)',
    routes: [
      { label: 'Accueil / Quête / Safe Place / Journal / IA', route: 'Main' },
      { label: 'Mode Zéro Énergie', route: 'ZeroEnergie' },
    ],
  },
  {
    title: 'Écrans secondaires',
    routes: [
      { label: 'Paramètres', route: 'Paramètres' },
      { label: 'Confidentialité', route: 'Confidentialite' },
      { label: 'Boutique', route: 'Shop' },
      { label: 'Roue des émotions', route: 'RoueEmotions' },
      { label: 'Mes compagnonnes', route: 'Compagnons' },
      { label: 'Dico Doux', route: 'DicoDoux' },
      { label: 'Entrée de journal', route: 'JournalEntry' },
      { label: 'Suivi de cycle', route: 'CycleTracking' },
      { label: 'Parcours de genre', route: 'GenderJourney' },
      { label: 'Mode Jeûne', route: 'ModeJeune' },
      { label: 'Mes hauts et mes bas', route: 'ModeAccalmie' },
    ],
  },
];

export function DevMenuScreen() {
  const navigation = useNavigation<any>();
  const resetAll = useStore(state => state.resetAll);

  const exitQaMode = () => {
    if (Platform.OS === 'web') {
      const url = new URL(window.location.href);
      url.searchParams.delete('qa');
      window.location.href = url.toString();
    }
  };

  // Remet tous les flags (auth, profil, onboarding...) à zéro — repart du tout
  // premier écran (AuthScreen) comme un compte neuf, pour retester le parcours entier.
  const restartEverything = () => {
    resetAll();
    exitQaMode();
  };

  return (
    <SafeAreaView style={s.root} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Text style={s.title}>🗂️ Menu QA — toutes les pages</Text>
        <Text style={s.sub}>Revoir chaque écran directement, sans refaire tout le parcours.</Text>

        <TouchableOpacity style={s.restartBtn} activeOpacity={0.8} onPress={restartEverything}>
          <Text style={s.restartTxt}>🔄 Recommencer tout le parcours (réinitialise les données)</Text>
        </TouchableOpacity>

        {SECTIONS.map(section => (
          <View key={section.title} style={{ marginTop: 20 }}>
            <Text style={s.sectionTitle}>{section.title}</Text>
            {section.routes.map(r => (
              <TouchableOpacity
                key={r.label}
                style={s.btn}
                activeOpacity={0.8}
                onPress={() => navigation.navigate(r.route, r.params)}
              >
                <Text style={s.btnTxt}>{r.label}</Text>
                <Text style={s.btnRoute}>{r.route}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        {Platform.OS === 'web' && (
          <TouchableOpacity style={s.exitBtn} activeOpacity={0.8} onPress={exitQaMode}>
            <Text style={s.exitTxt}>← Quitter le mode QA</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FEEEFC' },
  title: { fontSize: 22, fontWeight: '700', color: '#470002' },
  sub: { fontSize: 13, color: '#83216F', marginTop: 4 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#A72A8E', marginBottom: 8 },
  restartBtn: {
    backgroundColor: '#DE7CCB',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginTop: 16,
  },
  restartTxt: { fontSize: 14, fontWeight: '700', color: '#fff', textAlign: 'center' },
  btn: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#dbb8e8',
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  btnTxt: { fontSize: 14, fontWeight: '600', color: '#470002' },
  btnRoute: { fontSize: 11, color: '#B090B8', marginTop: 2 },
  exitBtn: { marginTop: 24, alignSelf: 'center', padding: 10 },
  exitTxt: { fontSize: 13, color: '#DE7CCB', textDecorationLine: 'underline' },
});
