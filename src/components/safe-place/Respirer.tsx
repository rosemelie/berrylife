import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, Platform, StyleSheet, Text, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useMouvementReduit } from '../../hooks/useSansAnimation';
import { berryFonts } from '../../theme/berry';
import { BoutonPrincipal, ReponseSecondaire } from '../boutons';
import { imageNette } from '../boutons/imageNette';
import { useMesures } from '../mondes/Cadre';
import { BONBONS } from '../quetes/dessins';
import { BMODES, BmodeKey } from './donneesRespirer';
import { NUIT, PageViolette } from './PageViolette';
import { SCENE_RESPIRER, SceneRespirer } from './Scene';

const CHOIX: { id: BmodeKey; nom: string; phrase: string }[] = [
  { id: 'carre', nom: 'Carré', phrase: 'Quatre temps égaux, contre le stress.' },
  { id: 'q478', nom: '4-7-8', phrase: 'Pour calmer l’angoisse ou s’endormir.' },
  { id: 'coherence', nom: '5-5', phrase: 'Cinq secondes par temps, régulier.' },
];
const AIDE: Record<string, string> = { Inspire: 'Laisse l’air entrer doucement.', Expire: 'Souffle lentement.', Retiens: 'Reste immobile.', Pause: 'Reste immobile.' };
const TAILLE: Record<string, number> = { in: 1.12, out: 0.92 };

/** 4. Respirer. Quitter la page arrête tout. */
export function Respirer({ retour }: { retour: () => void }) {
  const { text } = useBerryStyle();
  const { width } = useMesures();
  // Duvet respire aussi en Overstimulated : c'est l'exercice. Il s'arrête seulement avec « Sans animation ».
  const immobile = useMouvementReduit();
  const [mode, setMode] = useState<BmodeKey>('carre');
  /** Le temps en cours, ou `null` avant de commencer. */
  const [temps, setTemps] = useState<number | null>(null);
  const [reste, setReste] = useState(0);
  const souffle = useRef(new Animated.Value(1)).current;
  const steps = BMODES[mode].steps;
  const pas = temps === null ? undefined : steps[temps % steps.length];

  useEffect(() => {
    if (!pas) return;
    setReste(pas.d);
    const secondes = setInterval(() => setReste(r => Math.max(1, r - 1)), 1000);
    const suite = setTimeout(() => setTemps(t => (t === null ? t : t + 1)), pas.d * 1000);
    return () => { clearInterval(secondes); clearTimeout(suite); };
  }, [temps, mode]);

  useEffect(() => {
    if (immobile) { souffle.setValue(1); return; }
    const cible = pas ? TAILLE[pas.cls] : 1;
    if (!cible) return;
    const a = Animated.timing(souffle, { toValue: cible, duration: pas ? pas.d * 900 : 500, useNativeDriver: Platform.OS !== 'web' });
    a.start();
    return () => a.stop();
  }, [temps, mode, immobile, souffle]);

  const choisir = (id: BmodeKey) => { if (id !== mode) { setTemps(null); setMode(id); } };
  const e = Math.min(1.35, width / SCENE_RESPIRER.l);
  return (
    <PageViolette titre="Respirer" retour={retour}>
      <View style={styles.colonne}>
        <View accessibilityRole="radiogroup" accessibilityLabel="Quelle respiration ?" style={styles.choix}>
          {CHOIX.map(({ id, nom }) => <ReponseSecondaire key={id} compact taille={14.8} label={nom} selected={id === mode} onPress={() => choisir(id)} style={styles.reponse} />)}
        </View>
        <Text style={[text(15.3, berryFonts.bouton), styles.phrase]}>{CHOIX.find(x => x.id === mode)!.phrase}</Text>
        <SceneRespirer e={e} souffle={souffle} />
        <View aria-hidden={!!pas} style={styles.mots}>
          <Text style={[text(32, berryFonts.titre), styles.temps]}>{pas ? (immobile ? `${pas.t} · ${reste || pas.d}` : pas.t) : 'Prêt·e ?'}</Text>
          <Text style={[text(15.8, berryFonts.bouton), styles.aide]}>{pas ? AIDE[pas.t] : 'Appuie pour commencer.'}</Text>
        </View>
        {/* Annonce chaque temps, mais pas chaque seconde. */}
        <Text accessibilityLiveRegion="polite" style={styles.annonce}>{pas ? `${pas.t}. ${AIDE[pas.t]}` : ''}</Text>
        <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={[styles.etoiles, !pas && styles.cache]}>
          {steps.map((s, i) => {
            const ici = !!pas && temps! % steps.length === i;
            return (
              <View key={i} style={styles.etoile}>
                <View style={styles.dessin}><Image source={imageNette(ici ? BONBONS.jaune : BONBONS.gris)} accessible={false} style={ici ? styles.grande : styles.petite} /></View>
                <Text style={[text(13.8, berryFonts.bouton), { color: ici ? NUIT.accent : NUIT.aide }]}>{s.t}</Text>
              </View>
            );
          })}
        </View>
        <BoutonPrincipal taille={16.5} label={pas ? 'Arrêter' : 'Commencer'} onPress={() => setTemps(pas ? null : 0)} style={styles.bouton} />
        <Text style={[text(13.6, berryFonts.bouton), styles.gene]}>Si ça te gêne, reprends ta respiration normale.</Text>
      </View>
    </PageViolette>
  );
}

const styles = StyleSheet.create({
  colonne: { paddingHorizontal: 0, paddingTop: 7 },
  choix: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, paddingHorizontal: 18 },
  reponse: { flexGrow: 1, flexBasis: 96, maxWidth: 160, minWidth: 0, minHeight: 51, paddingHorizontal: 8, paddingTop: 7, paddingBottom: 12 },
  phrase: { color: NUIT.aide, textAlign: 'center', paddingHorizontal: 16, marginTop: 14, marginBottom: 6 },
  mots: { alignItems: 'center', paddingHorizontal: 16 },
  temps: { color: NUIT.titre, textAlign: 'center' },
  aide: { color: NUIT.aide, textAlign: 'center' },
  annonce: { position: 'absolute', width: 1, height: 1, opacity: 0, overflow: 'hidden' },
  etoiles: { flexDirection: 'row', justifyContent: 'center', paddingHorizontal: 22, marginTop: 12 },
  cache: { opacity: 0 },
  etoile: { flexGrow: 1, flexBasis: 0, maxWidth: 104, alignItems: 'center' },
  dessin: { height: 38, justifyContent: 'center' },
  grande: { width: 38, height: 38 },
  petite: { width: 29, height: 29 },
  bouton: { width: 302, maxWidth: '90%', alignSelf: 'center', marginTop: 14 },
  gene: { color: NUIT.aide, textAlign: 'center', marginTop: 11, paddingHorizontal: 12 },
});
