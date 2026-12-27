import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { BoutonPrincipal, BoutonSecondaire, Etiquette, LienDiscret } from '../components/boutons';
import { ReglagesPage } from '../components/entree';
import { Fenetre } from '../components/entree/Fenetre';
import { SANS_CONTOUR } from '../components/parcours/Champs';
import { aujourdhui, direLeJour, estEcrit } from '../components/journal/jours';
import { EMOS } from '../data/emotions';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { JournalEntry, useStore } from '../store/useStore';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

const NAPPE = require('../../assets/dessins/pn-nappe.webp');
const CRAYON = require('../../assets/journal/crayon.webp');
const HUMEURS = [
  { mot: 'Très dure', dessin: require('../../assets/journal/hu0.webp') },
  { mot: 'Dure', dessin: require('../../assets/journal/hu1.webp') },
  { mot: 'Moyenne', dessin: require('../../assets/journal/hu2.webp') },
  { mot: 'Bien', dessin: require('../../assets/journal/hu3.webp') },
  { mot: 'Très bien', dessin: require('../../assets/journal/hu4.webp') },
];
// Enregistrées telles quelles depuis le début : le petit dessin fait partie du nom.
const EMOTIONS = ['😊 Joie', '😢 Tristesse', '😰 Peur', '😤 Colère', '😴 Fatigue', '😶 Vide', '🥰 Amour', '😬 Stress'];
const direEmotion = (id: string) => EMOS.find(e => e.id === id)?.label ?? id.replace(/^\P{L}+/u, '');
const VIDE: Omit<JournalEntry, 'date'> = { note: '', mood: 0, emotions: [], questsDone: 0 };

function Chevron({ sens, label, onPress, disabled }: { sens: 1 | -1; label: string; onPress: () => void; disabled: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={[styles.chevron, disabled && styles.pale]}>
      <Svg width={30} height={30} viewBox="0 0 24 24"><Path d={sens > 0 ? 'M9 5l7 7l-7 7' : 'M15 5l-7 7l7 7'} fill="none" stroke={disabled ? '#E8AEB8' : '#CF1F3A'} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" /></Svg>
    </Pressable>
  );
}

/** Une page du carnet. Aujourd'hui s'écrit et se garde tout seul ; les autres jours se relisent. */
export function JournalEntryScreen() {
  const nav = useNavigation() as any;
  const demande = (useRoute().params as { date?: string } | undefined)?.date;
  const insets = useSafeAreaInsets();
  const { calm, text } = useBerryStyle();
  const { journalEntries, addJournalEntry } = useStore();
  const [jourLu, setJourLu] = useState(demande);
  const [emotions, setEmotions] = useState(false);
  const [zone, setZone] = useState(0);
  const [hauteur, setHauteur] = useState(0);

  const auj = aujourdhui();
  const jour = jourLu ?? auj;
  const ecriture = jour === auj;
  const entree = journalEntries.find(e => e.date === jour) ?? VIDE;
  const jours = [...journalEntries.filter(e => e.date < auj && estEcrit(e)).map(e => e.date), auj].sort();
  const rang = jours.indexOf(jour);
  const garder = (suite: Partial<JournalEntry>) => {
    const { note, mood, emotions: mots, questsDone } = entree;
    addJournalEntry({ note, mood, emotions: mots, questsDone, ...suite });
  };
  const tourner = (pas: number) => { setHauteur(0); setJourLu(jours[rang + pas]); };

  const police = text(17, berryFonts.bouton);
  const ligne = Math.round((police.lineHeight ?? 24) * 1.45);
  const place = Math.max(ligne * 4, zone, hauteur);

  return (
    <KeyboardAvoidingView style={[styles.page, calm && styles.calme]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {!calm && <Image source={NAPPE} accessible={false} resizeMode="cover" style={styles.nappe} />}
      {!calm && <View style={[styles.jardin, { height: insets.top + 98 }]}>{Array.from({ length: 40 }, (_, i) => <View key={i} style={styles.latte} />)}</View>}
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.contenu, { paddingTop: insets.top + (calm ? 66 : 74), paddingBottom: 14 }]}>
        <View style={[styles.papier, calm ? styles.papierCalme : styles.papierNormal]}>
          {!calm && <View style={styles.anneaux}>{Array.from({ length: 9 }, (_, i) => <View key={i} style={styles.anneau} />)}</View>}
          <View style={styles.tete}>
            <Chevron sens={-1} label="La page d’avant" onPress={() => tourner(-1)} disabled={rang <= 0} />
            <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[text(18.5, berryFonts.titre), styles.date]}>{direLeJour(jour)}</Text>
            <Chevron sens={1} label="La page d’après" onPress={() => tourner(1)} disabled={rang >= jours.length - 1} />
          </View>
          <View accessibilityRole="radiogroup" accessibilityLabel="Ma journée était" style={styles.humeurs}>
            {HUMEURS.map(({ mot, dessin }, i) => {
              const choisie = entree.mood === i + 1;
              return (
                <Pressable
                  key={mot} accessibilityRole="radio" accessibilityLabel={mot} accessibilityState={{ checked: choisie, disabled: !ecriture }} aria-checked={choisie}
                  disabled={!ecriture} onPress={() => garder({ mood: choisie ? 0 : i + 1 })}
                  style={[styles.humeur, choisie && styles.choisie, entree.mood > 0 && !choisie && styles.pale]}
                >
                  <Image source={dessin} accessible={false} resizeMode="contain" style={styles.visage} />
                </Pressable>
              );
            })}
          </View>
          {(ecriture || entree.emotions.length > 0) && (
            <View style={styles.mots}>
              {entree.emotions.length > 0 && <Text style={[text(15.5, berryFonts.bouton), styles.mot]}>{entree.emotions.map(direEmotion).join(', ')}</Text>}
              {ecriture && <LienDiscret label={entree.emotions.length ? 'Changer' : 'Mettre un mot dessus'} onPress={() => setEmotions(true)} />}
            </View>
          )}
          <View style={styles.zone} onLayout={({ nativeEvent: { layout } }) => { if (!zone) setZone(Math.floor(layout.height / ligne) * ligne); }}>
            <View style={styles.lignes}>{Array.from({ length: Math.floor(place / ligne) }, (_, i) => <View key={i} style={[styles.ligne, { height: ligne }]} />)}</View>
            {ecriture ? (
              <TextInput
                multiline maxLength={4000} value={entree.note} onChangeText={note => garder({ note })}
                accessibilityLabel="Ma journée" placeholder="Ce que tu veux garder d’aujourd’hui…" placeholderTextColor="#7A4352"
                onContentSizeChange={e => setHauteur(e.nativeEvent.contentSize.height)}
                style={[police, styles.saisie, { lineHeight: ligne, minHeight: place }]}
              />
            ) : (
              <Text style={[police, styles.saisie, { lineHeight: ligne }]}>{entree.note || 'Rien d’écrit ce jour-là.'}</Text>
            )}
          </View>
          {!ecriture && entree.questsDone > 0 && (
            <Text style={[text(15.5, berryFonts.bouton), styles.mot]}>{entree.questsDone} quête{entree.questsDone > 1 ? 's' : ''} ce jour-là</Text>
          )}
        </View>
      </ScrollView>
      {!calm && <View style={styles.pot}><Image source={CRAYON} accessible={false} resizeMode="contain" style={styles.crayon} /></View>}
      <View style={[styles.boutons, { paddingBottom: insets.bottom + 14 }]}>
        {ecriture ? (
          <>
            <BoutonSecondaire label="Plus tard" onPress={() => nav.goBack()} />
            <BoutonPrincipal label="C’est écrit" onPress={() => nav.goBack()} style={styles.fini} />
          </>
        ) : <BoutonPrincipal label="Fermer le carnet" onPress={() => nav.goBack()} style={styles.fini} />}
      </View>
      <ReglagesPage />

      <Fenetre titre="Je ressens…" visible={emotions} onFermer={() => setEmotions(false)}>
        <View style={styles.etiquettes}>
          {EMOTIONS.map(mot => {
            const mis = entree.emotions.includes(mot);
            return <Etiquette key={mot} label={direEmotion(mot)} selected={mis} onPress={() => garder({ emotions: mis ? entree.emotions.filter(e => e !== mot) : [...entree.emotions, mot] })} />;
          })}
        </View>
        <BoutonPrincipal label="C’est bon" onPress={() => setEmotions(false)} />
      </Fenetre>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden', backgroundColor: '#F79A9E' },
  calme: { backgroundColor: '#FFF6F1' },
  nappe: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  // Le jardin, derrière le carnet : de l'herbe et une barrière.
  jardin: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', alignItems: 'flex-end', gap: 12, paddingLeft: 6, overflow: 'hidden', backgroundColor: '#A8DB7C', borderBottomWidth: 12, borderColor: '#FFFDFB', pointerEvents: 'none' },
  latte: { width: 26, height: 46, borderTopLeftRadius: 13, borderTopRightRadius: 13, backgroundColor: '#FFFDFB' },
  pot: { height: 0, width: '100%', maxWidth: 620, alignSelf: 'center', zIndex: 1, pointerEvents: 'none' },
  crayon: { position: 'absolute', right: 16, bottom: -16, width: 66, height: 160, transform: [{ rotate: '14deg' }] },
  chevron: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  contenu: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 14 },
  papier: { flexGrow: 1, width: '100%', maxWidth: 620, paddingHorizontal: 18, paddingBottom: 14, backgroundColor: c.papier },
  papierNormal: { borderWidth: 9, borderColor: '#E583B8', borderRadius: 26, paddingTop: 22, boxShadow: '0px 7px 0px rgba(150,40,80,0.28)' },
  papierCalme: { borderRadius: 26, paddingTop: 12, backgroundColor: c.blanc },
  anneaux: { position: 'absolute', left: 24, right: 24, top: -26, flexDirection: 'row', justifyContent: 'space-between', pointerEvents: 'none' },
  anneau: { width: 9, height: 34, borderRadius: 5, backgroundColor: '#C98A52', boxShadow: '0px 0px 0px 2px #F6CFE1' },
  tete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  date: { flex: 1, textAlign: 'center', color: c.titre },
  humeurs: { flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'center', width: '100%', maxWidth: 420, marginTop: 6 },
  humeur: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  choisie: { backgroundColor: '#FFE3EC', boxShadow: `0px 0px 0px 3px ${c.titre}` },
  pale: { opacity: 0.55 },
  visage: { width: 44, height: 42 },
  mots: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 10, marginTop: 4 },
  mot: { textAlign: 'center', color: c.secondaire, flexShrink: 1 },
  zone: { flexGrow: 1, marginTop: 6 },
  lignes: { position: 'absolute', left: 0, right: 0, top: 0, pointerEvents: 'none' },
  ligne: { borderBottomWidth: 2, borderColor: '#F4BFD6' },
  saisie: { padding: 0, color: c.texte, textAlignVertical: 'top', ...SANS_CONTOUR, backgroundColor: 'transparent' },
  boutons: { flexDirection: 'row', justifyContent: 'center', gap: 10, paddingHorizontal: 14, paddingTop: 4 },
  fini: { flexGrow: 1, maxWidth: 260 },
  etiquettes: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
});
