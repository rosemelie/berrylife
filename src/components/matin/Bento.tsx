import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated, Easing, Image, ImageSourcePropType, Platform, Pressable, ScrollView, StyleSheet, Text, View, ViewStyle,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire } from '../boutons';
import { clavierWeb } from '../entree/ObjetAGlisser';
import { Page } from './DecorPiqueNique';
import { ALIMENTS, DECORS } from './dessins';
import { deposer, Place, Plateau } from './rangement';
import { MOT_AIDE, Question, Ressenti } from './ressentis';
import { GestesPrise, usePrise } from './usePrise';

// Mesures de la maquette : le plateau, et la première case de ses 7 × 5.
const PLATEAU = { l: 372, h: 283 };
const CASE = { l: 46, h: 43, x: 25, y: 46 };
const SCENE = { h: 408, plateau: 150 };
const REDUIT = 0.8844;
const NAPPE = 1738 / 786;
/** Le doigt cache l'aliment : on le tient un peu plus haut. */
const AU_DESSUS = 14;

interface Props {
  page: Page;
  haut: number;
  bas: number;
  question: Question;
  derniere: boolean;
  choisis: string[];
  plateau: Plateau;
  nomDe: (id: string) => string;
  toucher: (id: string) => void;
  placer: (id: string, place: Place) => void;
  retour: () => void;
  suite: () => void;
  finir: () => void;
  compagnon?: ImageSourcePropType;
  compagnonContent?: ImageSourcePropType;
}

/** On touche ce qu'on ressent, l'aliment va dans le bento. On peut aussi le tenir et le ranger où on veut. */
export function Bento(p: Props) {
  const { page, haut, bas, question, derniere, choisis, plateau, nomDe, toucher, placer } = p;
  const { text } = useBerryStyle();
  const sansAnimation = useSansAnimation();
  const racine = useRef<View>(null);
  const origine = useRef({ x: 0, y: 0 });
  const position = useRef(new Animated.ValueXY()).current;
  const tenue = useRef<{ id: string; t: number; dansLeBento: boolean; cible: Place | null; dehors: boolean } | null>(null);
  const [enMain, setEnMain] = useState<{ id: string; t: number } | null>(null);
  const [ombre, setOmbre] = useState<Place | null>(null);
  const [montre, setMontre] = useState<string | null>(null);
  const [content, setContent] = useState(false);
  const [liste, setListe] = useState({ place: 0, mots: 0 });
  // Si tout tient à l'écran, rien ne défile : on peut prendre un mot tout de suite, sans attendre.
  const defile = liste.mots > liste.place + 1;

  // Le bento prend la place que laissent quatre rangées de mots.
  const largeur = Math.min(page.l, 620);
  const rangee = page.h >= 800 ? 91 : page.h >= 700 ? 84 : 79;
  const f = Math.max(0.52, Math.min((page.h - haut - bas - 84 - 4 * rangee) / SCENE.h, (largeur - 12) / (PLATEAU.l * REDUIT), 1.5));
  const e = REDUIT * f;
  const plaque = { x: (page.l - PLATEAU.l * e) / 2, y: haut + SCENE.plateau * f, l: PLATEAU.l * e, h: PLATEAU.h * e };

  useEffect(() => setMontre(null), [question.id]);

  const dernier = choisis.length;
  const avant = useRef(dernier);
  useEffect(() => {
    const plus = dernier > avant.current;
    avant.current = dernier;
    if (!plus) return;
    setContent(true);
    const m = setTimeout(() => setContent(false), 1100);
    return () => clearTimeout(m);
  }, [dernier]);

  // Le navigateur prendrait sinon le geste pour un défilement ou un appui long.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const bloquer = (ev: Event) => { if (tenue.current) ev.preventDefault(); };
    document.addEventListener('touchmove', bloquer, { passive: false });
    document.addEventListener('contextmenu', bloquer);
    return () => { document.removeEventListener('touchmove', bloquer); document.removeEventListener('contextmenu', bloquer); };
  }, []);

  const gestes: GestesPrise = {
    prendre(id, x, y) {
      const t = plateau[id]?.t ?? 2;
      tenue.current = { id, t, dansLeBento: !!plateau[id], cible: null, dehors: false };
      setMontre(null);
      setEnMain({ id, t });
      gestes.bouger(x, y);
    },
    bouger(ecranX, ecranY) {
      const prise = tenue.current;
      if (!prise) return;
      const x = ecranX - origine.current.x;
      const y = ecranY - origine.current.y - AU_DESSUS;
      position.setValue({ x: x - (prise.t * CASE.l * e) / 2, y: y - (prise.t * CASE.h * e) / 2 });
      prise.dehors = x < plaque.x - 6 || x > plaque.x + plaque.l + 6 || y < plaque.y - 10 || y > plaque.y + plaque.h + 14;
      const cx = ((x - plaque.x) / e - CASE.x) / CASE.l;
      const cy = ((y - plaque.y) / e - CASE.y) / CASE.h;
      prise.cible = prise.dehors ? null : deposer(plateau, prise.id, { x: cx - prise.t / 2, y: cy - prise.t / 2, t: prise.t })?.[prise.id] ?? null;
      const n = prise.cible;
      setOmbre(o => (o && n && o.x === n.x && o.y === n.y && o.t === n.t ? o : n));
    },
    poser() {
      const prise = tenue.current;
      gestes.lacher();
      if (!prise) return;
      if (prise.cible) placer(prise.id, prise.cible);
      else if (prise.dehors && prise.dansLeBento) toucher(prise.id);
    },
    lacher() { tenue.current = null; setEnMain(null); setOmbre(null); },
  };

  const cadre = ({ x, y, t }: Place) => ({ left: (CASE.x + x * CASE.l) * e, top: (CASE.y + y * CASE.h) * e, width: t * CASE.l * e, height: t * CASE.h * e });
  const pleins = choisis.some(id => id !== MOT_AIDE && !plateau[id]);
  const taille = text(14, berryFonts.bouton).fontSize ?? 14;
  const dyslexie = useStore(s => s.dyslexiaFont);
  const colonnes = Math.max(2, Math.min(4, Math.floor(largeur / (taille * (dyslexie ? 9 : 6.9)))));
  const largeurNappe = Math.max(page.l, page.h / NAPPE);

  return (
    <View
      ref={racine} collapsable={false} style={styles.page}
      onLayout={() => racine.current?.measureInWindow((x, y) => { origine.current = { x: x || 0, y: y || 0 }; })}
    >
      <Image source={DECORS.nappe} accessible={false} resizeMode="stretch" style={[styles.nappe, { width: largeurNappe, height: largeurNappe * NAPPE, left: (page.l - largeurNappe) / 2 }]} />
      <Pressable accessible={false} tabIndex={-1} onPress={() => setMontre(null)} style={{ height: haut + SCENE.h * f }}>
        {p.compagnon && (
          <Image
            source={content && p.compagnonContent ? p.compagnonContent : p.compagnon} accessible={false} resizeMode="contain"
            style={[styles.compagnon, { width: 170 * f, height: 195 * f, top: haut + 6 * f, left: page.l / 2 - 85 * f }]}
          />
        )}
        <View accessibilityLabel="Ton bento" style={[styles.plateau, { left: plaque.x, top: plaque.y, width: plaque.l, height: plaque.h }]}>
          <Image source={DECORS.plateau} style={styles.plein} resizeMode="stretch" accessible={false} />
          {ombre && <View style={[styles.ombre, cadre(ombre)]} />}
          {Object.entries(plateau).map(([id, place]) => (
            <Aliment
              key={id} id={id} nom={nomDe(id)} cadre={cadre(place)} gestes={gestes} montre={montre === id} cache={enMain?.id === id}
              immobile={sansAnimation} onAppui={() => setMontre(m => (m === id ? null : id))}
            />
          ))}
          {!choisis.length && !enMain && (
            <View style={[styles.invite, (dyslexie || taille > 16) && { left: -50, right: -50, top: '30%' }]}><Text style={[text(18, berryFonts.bouton), styles.centre, { fontSize: Math.min(18, text(18, berryFonts.bouton).fontSize ?? 18), lineHeight: 25 }]}>Touche ce que tu ressens</Text></View>
          )}
        </View>
      </Pressable>

      <ScrollView
        scrollEnabled={!enMain && defile}
        onLayout={({ nativeEvent: { layout } }) => setListe(l => ({ ...l, place: layout.height }))}
        onContentSizeChange={(_, h) => setListe(l => ({ ...l, mots: h }))}
        showsVerticalScrollIndicator={false} style={styles.liste} contentContainerStyle={[styles.mots, { width: largeur }]}>
        {question.mots.map(mot => (
          <Mot
            key={mot.id} mot={mot} choisi={choisis.includes(mot.id)} toucher={() => { setMontre(null); toucher(mot.id); }} gestes={gestes}
            largeur={largeur / colonnes} hauteur={rangee} taille={14} defile={defile}
          />
        ))}
      </ScrollView>

      <View style={[styles.boutons, { paddingBottom: bas + 8 }]}>
        {derniere ? (
          <BoutonPrincipal label={choisis.length ? 'C’est tout' : 'Rien de tout ça'} onPress={p.finir} style={styles.seul} />
        ) : (
          <>
            <BoutonSecondaire label={choisis.length ? 'J’ai fini' : 'Je passe'} onPress={p.finir} style={styles.gauche} />
            <BoutonPrincipal label="Suite" onPress={p.suite} style={styles.droite} />
          </>
        )}
      </View>

      {(montre || pleins) && !enMain && (
        <View accessibilityLiveRegion="polite" style={[styles.info, { top: plaque.y + plaque.h - 26 }]}>
          <Text style={[text(16, berryFonts.bouton), styles.mot]}>{montre ? nomDe(montre) : 'Le bento est plein, mais c’est compté.'}</Text>
          {montre && (
            <Pressable accessibilityRole="button" accessibilityLabel={`Retirer : ${nomDe(montre)}`} onPress={() => { toucher(montre); setMontre(null); }} style={styles.retirer}>
              <Text style={[text(15, berryFonts.bouton), { color: c.blanc }]}>Retirer</Text>
            </Pressable>
          )}
        </View>
      )}

      <View style={[styles.titre, { top: haut + 10, maxWidth: page.l / 2 - 62 * f }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Revenir à la question d’avant" onPress={p.retour} style={styles.fleche}>
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={c.titre} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round"><Path d="M15 5l-7 7 7 7" /></Svg>
        </Pressable>
        <Text accessibilityRole="header" accessibilityLabel={question.question} style={[text(15.5, berryFonts.titre), styles.motTitre]}>{question.titre}</Text>
      </View>

      {enMain && (
        <Animated.View style={[styles.enMain, { width: enMain.t * CASE.l * e, height: enMain.t * CASE.h * e, transform: [...position.getTranslateTransform(), { scale: 1.12 }] }]}>
          <Image source={ALIMENTS[enMain.id]} style={styles.plein} resizeMode="contain" accessible={false} />
        </Animated.View>
      )}
    </View>
  );
}

interface AlimentProps {
  id: string; nom: string; cadre: ViewStyle; gestes: GestesPrise; onAppui: () => void;
  montre: boolean; cache: boolean; immobile: boolean;
}

/** Un aliment posé dans le bento. */
function Aliment({ id, nom, cadre, gestes, onAppui, montre, cache, immobile }: AlimentProps) {
  const { panHandlers } = usePrise(id, gestes, onAppui);
  const arrivee = useRef(new Animated.Value(immobile ? 1 : 0)).current;
  useEffect(() => {
    if (immobile) { arrivee.setValue(1); return; }
    const a = Animated.timing(arrivee, { toValue: 1, duration: 320, easing: Easing.out(Easing.quad), useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [arrivee, immobile]);
  return (
    <Animated.View
      {...panHandlers} {...clavierWeb(onAppui)} {...GARDER_LE_CLIC}
      accessible accessibilityRole="button" accessibilityLabel={`${nom}, dans le bento`} onAccessibilityTap={onAppui}
      style={[
        styles.aliment, cadre, SANS_DEFILER, montre && styles.montre, cache && styles.cache,
        !cache && { opacity: arrivee.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }) },
        {
          transform: [
            { translateY: arrivee.interpolate({ inputRange: [0, 0.7, 1], outputRange: [-34, 3, 0] }) },
            { scale: arrivee.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1.18, 0.96, 1] }) },
          ],
        },
      ]}
    >
      <Image source={ALIMENTS[id]} style={styles.plein} resizeMode="contain" accessible={false} />
    </Animated.View>
  );
}

interface MotProps { mot: Ressenti; choisi: boolean; toucher: () => void; gestes: GestesPrise; largeur: number; hauteur: number; taille: number; defile: boolean }

/** Un ressenti à choisir : son aliment sur une petite assiette, et le mot dessous. */
function Mot({ mot: { id, mot }, choisi, toucher, gestes, largeur, hauteur, taille, defile }: MotProps) {
  const { text } = useBerryStyle();
  const { panHandlers, vientDeGlisser } = usePrise(id, gestes, toucher, defile ? 230 : 0, id === MOT_AIDE);
  // L'aliment lui-même se prend toujours tout de suite. Le mot et les bords laissent défiler la liste.
  const aliment = usePrise(id, gestes, toucher, 0, id === MOT_AIDE);
  const clic = useMemo(() => (Platform.OS === 'web' && defile ? { onClick: () => { if (!vientDeGlisser.current) dernier.current(); } } : {}), [vientDeGlisser, defile]);
  const dernier = useRef(toucher);
  dernier.current = toucher;
  // Un mot ne se coupe jamais en deux : le plus long décide de la taille.
  const police = text(taille, berryFonts.bouton);
  const place = (largeur - 12) / Math.max(...mot.split(' ').map(m => m.length)) / (police.fontFamily === berryFonts.dyslexia ? 0.82 : 0.58);
  const serre = place < (police.fontSize ?? taille) ? { fontSize: Math.max(11.5, place), letterSpacing: place < 11.5 ? -0.3 : 0 } : null;
  return (
    <View
      {...panHandlers} {...clavierWeb(toucher)} {...clic}
      accessible accessibilityRole="checkbox" accessibilityLabel={mot} accessibilityState={{ checked: choisi }} aria-checked={choisi}
      onAccessibilityTap={toucher}
      style={[styles.choix, { width: largeur, minHeight: hauteur }, defile ? SANS_SELECTION : SANS_DEFILER]}
    >
      <View style={[styles.assiette, { top: hauteur * 0.25 }, choisi && styles.assietteChoisie]} />
      <View {...aliment.panHandlers} {...GARDER_LE_CLIC} style={[styles.prise, { height: hauteur * 0.5 }, SANS_DEFILER]}>
        <Image source={ALIMENTS[id]} style={{ width: hauteur * 0.56, height: hauteur * 0.5 }} resizeMode="contain" accessible={false} />
      </View>
      <View style={[styles.nom, choisi && styles.nomChoisi]}>
        <Text style={[police, serre, styles.centre, choisi && { color: c.titre }]}>{mot.replace(/·/g, '\u2060·\u2060')}</Text>
      </View>
    </View>
  );
}

// Sans ça, le clic qui suit l'appui referme aussitôt « Retirer ».
const GARDER_LE_CLIC = Platform.OS === 'web' ? { onClick: (e: { stopPropagation: () => void }) => e.stopPropagation() } : {};
const web = (style: object) => (Platform.OS === 'web' ? style : {}) as ViewStyle;
const SANS_SELECTION = web({ userSelect: 'none', WebkitTouchCallout: 'none', touchAction: 'pan-y', cursor: 'pointer' });
const SANS_DEFILER = web({ userSelect: 'none', WebkitTouchCallout: 'none', touchAction: 'none', cursor: 'grab' });

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden' },
  plein: { width: '100%', height: '100%' },
  centre: { textAlign: 'center', color: c.texte },
  nappe: { position: 'absolute', top: 0, pointerEvents: 'none' },
  compagnon: { position: 'absolute', pointerEvents: 'none' },
  plateau: { position: 'absolute' },
  ombre: { position: 'absolute', borderRadius: 14, borderWidth: 3, borderColor: '#4C8F34', backgroundColor: 'rgba(165,209,107,0.5)', pointerEvents: 'none' },
  invite: {
    position: 'absolute', left: 20, right: 20, top: '46%', alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 18, backgroundColor: c.papier, pointerEvents: 'none',
  },
  aliment: { position: 'absolute', padding: 1, borderRadius: 14 },
  montre: { backgroundColor: 'rgba(255,255,255,0.75)', boxShadow: '0px 0px 0px 3px #D93A50' },
  cache: { opacity: 0 },
  enMain: { position: 'absolute', left: 0, top: 0, zIndex: 9, pointerEvents: 'none' },
  liste: { flex: 1, width: '100%' },
  mots: { alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', paddingTop: 2, paddingBottom: 8 },
  choix: { alignItems: 'center', paddingHorizontal: 1, paddingBottom: 8 },
  prise: { width: 64, alignItems: 'center' },
  assiette: { position: 'absolute', width: 60, height: 31, borderRadius: 30, backgroundColor: c.papier, borderWidth: 3, borderColor: '#FFD3E0' },
  assietteChoisie: { borderColor: '#D93A50' },
  nom: { maxWidth: '100%', minWidth: 60, borderRadius: 13, paddingHorizontal: 3, paddingTop: 1, paddingBottom: 3, backgroundColor: c.papier, borderWidth: 2, borderColor: c.papier, boxShadow: '0px 2px 0px #E9A9BE' },
  nomChoisi: { borderColor: '#D93A50' },
  boutons: { flexDirection: 'row', justifyContent: 'center', gap: 12, paddingTop: 6, paddingHorizontal: 12 },
  gauche: { flexGrow: 1, flexBasis: 0, maxWidth: 170 },
  droite: { flexGrow: 1.25, flexBasis: 0, maxWidth: 210 },
  seul: { width: 245, maxWidth: '100%' },
  info: {
    position: 'absolute', alignSelf: 'center', maxWidth: '94%', zIndex: 5, minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 5, borderRadius: 25, backgroundColor: c.papier, boxShadow: '0px 4px 0px #E9A9BE',
  },
  mot: { flexShrink: 1, color: c.texte, paddingHorizontal: 12 },
  retirer: { minHeight: 44, borderRadius: 22, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: '#CF1733' },
  titre: {
    position: 'absolute', left: 12, minHeight: 46, zIndex: 4, flexDirection: 'row', alignItems: 'center', paddingRight: 12,
    borderRadius: 23, backgroundColor: c.papier, boxShadow: '0px 4px 0px #F4A3D2',
  },
  fleche: { width: 44, height: 46, alignItems: 'center', justifyContent: 'center' },
  motTitre: { flexShrink: 1, color: c.titre },
});
