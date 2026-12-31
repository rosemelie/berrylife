import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, Text, TextInput, View } from '../nuit/rn';
import { useNavigation } from '@react-navigation/native';
import { BoutonDessin, BoutonPrincipal, LienDiscret, ReponseSecondaire } from '../components/boutons';
import { Fenetre } from '../components/entree/Fenetre';
import { SANS_CONTOUR } from '../components/parcours/Champs';
import { Coussin, PageNappe } from '../components/suivi/PageNappe';
import { useStore } from '../store/useStore';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

const CRAYON = require('../../assets/journal/crayon.webp');
const CAL = require('../../assets/dessins/calend.webp');
const PRONOMS = [['iel', 'Iel'], ['elle', 'Elle'], ['il', 'Il'], ['mixte', 'Mélange-moi'], ['autre', 'Demandez-moi']];
const ECHELLE = [
  { v: 1, mot: 'Dysphorie forte', d: require('../../assets/journal/hu0.webp') },
  { v: 2, mot: 'Un peu difficile', d: require('../../assets/journal/hu1.webp') },
  { v: 3, mot: 'Neutre', d: require('../../assets/journal/hu2.webp') },
  { v: 4, mot: 'Plutôt bien', d: require('../../assets/journal/hu3.webp') },
  { v: 5, mot: 'Euphorie de genre', d: require('../../assets/journal/hu4.webp') },
];
const MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const dire = (x: string) => { const d = new Date(x); return `${d.getDate()} ${MOIS[d.getMonth()]}`; };
type Onglet = 'jour' | 'jalons' | 'suivi';

export function GenderJourneyScreen() {
  const nav = useNavigation() as any;
  const { userName, userPronouns, setUserName, setUserPronouns, genderCheckins, addGenderCheckin, hrtLogs, addHrtLog, transitionEntries, addTransitionEntry } = useStore();
  const { text } = useBerryStyle();
  const today = new Date().toISOString().split('T')[0];
  const choix = genderCheckins.find(x => x.date === today)?.value;
  const [onglet, setOnglet] = useState<Onglet>('jour');
  const [moi, setMoi] = useState(false);
  const [name, setName] = useState(userName);
  const [note, setNote] = useState('');
  const [med, setMed] = useState('');
  const [dose, setDose] = useState('');
  const pronom = PRONOMS.find(p => p[0] === userPronouns)?.[1];
  const champ = [text(17, berryFonts.bouton), s.champ];

  return (
    <PageNappe titre="Parcours" texte={'Dans ton genre,\naujourd\u2019hui ?'}>
      <Coussin h={270}>
        <View style={s.visages}>
          {ECHELLE.map(e => (
            <Pressable key={e.v} accessibilityRole="radio" accessibilityLabel={e.mot} accessibilityState={{ checked: choix === e.v }} onPress={() => addGenderCheckin(e.v)} style={[s.rond, choix === e.v && s.choisi]}>
              <Image source={e.d} resizeMode="contain" style={[s.visage, !!choix && choix !== e.v && { opacity: 0.55 }]} />
            </Pressable>
          ))}
        </View>
        <View style={s.mot}><Text style={[text(18, berryFonts.titre), { color: c.titre }]}>{ECHELLE.find(e => e.v === choix)?.mot ?? 'Touche un visage'}</Text></View>
      </Coussin>
      <View style={s.lien}><LienDiscret label={`${userName}${pronom ? ` · ${pronom}` : ''}`} onPress={() => setMoi(true)} /></View>
      <View style={s.deux}>
        <BoutonDessin petit label="Jalons" dessin={CRAYON} onPress={() => setOnglet('jalons')} style={{ minWidth: 164 }} />
        <BoutonDessin petit label="Suivi" dessin={CAL} onPress={() => setOnglet('suivi')} style={{ minWidth: 164 }} />
      </View>
      <BoutonPrincipal label="Retour au journal" onPress={() => nav.navigate('Journal')} style={{ width: 245 }} />
      <Fenetre titre="Mes jalons" visible={onglet === 'jalons'} onFermer={() => setOnglet('jour')}>
        <Text style={[text(15, berryFonts.bouton), s.aide]}>Un coming-out, une démarche, un petit pas qui compte.</Text>
        <TextInput multiline value={note} onChangeText={setNote} placeholder="Ce que tu veux garder…" accessibilityLabel="Ce que tu veux garder…" placeholderTextColor="#7A4352" style={[champ, { minHeight: 88, textAlignVertical: 'top' }]} />
        <BoutonPrincipal label="Garder" disabled={!note.trim()} onPress={() => { addTransitionEntry(note.trim()); setNote(''); }} />
        {transitionEntries.slice(0, 10).map((e, i) => (
          <View key={i} style={s.entree}>
            <Text style={[text(14, berryFonts.titre), { color: c.titre }]}>{dire(e.date)}</Text>
            <Text style={[text(16, berryFonts.bouton), { color: c.texte }]}>{e.note}</Text>
          </View>
        ))}
      </Fenetre>
      <Fenetre titre="Mon suivi" visible={onglet === 'suivi'} onFermer={() => setOnglet('jour')}>
        <Text style={[text(15, berryFonts.bouton), s.aide]}>Suivi HRT, seulement si tu veux.</Text>
        <TextInput value={med} onChangeText={setMed} placeholder="Médicament" accessibilityLabel="Médicament" placeholderTextColor="#7A4352" style={champ} />
        <TextInput value={dose} onChangeText={setDose} placeholder="Dose" accessibilityLabel="Dose" placeholderTextColor="#7A4352" style={champ} />
        <BoutonPrincipal label="Noter la prise" disabled={!med.trim()} onPress={() => { addHrtLog(med.trim(), dose.trim()); setMed(''); setDose(''); }} />
        {hrtLogs.slice(0, 8).map((l, i) => (
          <View key={i} style={s.entree}>
            <Text style={[text(14, berryFonts.titre), { color: c.titre }]}>{dire(l.date)}</Text>
            <Text style={[text(16, berryFonts.bouton), { color: c.texte }]}>{l.medication}{l.dose ? ` · ${l.dose}` : ''}</Text>
          </View>
        ))}
      </Fenetre>
      <Fenetre titre="Moi" visible={moi} onFermer={() => { setUserName(name.trim() || userName); setMoi(false); }}>
        <TextInput value={name} onChangeText={setName} placeholder="Ton prénom" accessibilityLabel="Ton prénom" style={champ} />
        <View style={s.pronoms}>
          {PRONOMS.map(([v, l]) => <ReponseSecondaire key={v} label={l} selected={userPronouns === v} onPress={() => setUserPronouns(v)} />)}
        </View>
        <BoutonPrincipal label="C’est bon" onPress={() => { setUserName(name.trim() || userName); setMoi(false); }} />
      </Fenetre>
    </PageNappe>
  );
}

const s = StyleSheet.create({
  visages: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', width: 280, rowGap: 8, columnGap: 14 },
  rond: { width: 78, height: 74, borderRadius: 39, alignItems: 'center', justifyContent: 'center' },
  mot: { marginTop: 8, paddingHorizontal: 18, paddingVertical: 6, borderRadius: 22, backgroundColor: c.papier },
  lien: { paddingHorizontal: 16, borderRadius: 24, backgroundColor: c.papier },
  deux: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 8 },
  choisi: { backgroundColor: '#FFE3EC', borderColor: c.titre, borderStyle: 'solid' },
  visage: { width: 64, height: 60 },
  aide: { color: c.aide, textAlign: 'center' },
  champ: { minHeight: 52, borderRadius: 18, borderWidth: 2, borderColor: '#F4BFD6', paddingHorizontal: 14, paddingVertical: 12, color: c.texte, ...SANS_CONTOUR },
  entree: { borderBottomWidth: 2, borderColor: '#F4BFD6', paddingBottom: 6 },
  pronoms: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
});
