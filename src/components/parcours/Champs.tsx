import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, ImageSourcePropType, PanResponder, Pressable, StyleSheet, Text, TextInput, TextInputProps, TextStyle, View, ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useMouvementReduit } from '../../hooks/useSansAnimation';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, ReponseImportante, ReponseSecondaire } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { LAINE, LigneDeFil, X_FIL } from './Fil';

/** Avec de grandes lettres, les petits dessins n'ont plus la place de porter un mot. */
export function useGrandesLettres() {
  return useStore(s => s.dyslexiaFont || s.textSize === 'L' || s.textSize === 'XL');
}

export function Coche({ taille = 28, couleur = '#D70007', style }: { taille?: number; couleur?: string; style?: object }) {
  return (
    <View style={[styles.coche, style]}>
      <Svg width={taille} height={taille} viewBox="0 0 34 34">
        <Circle cx={17} cy={17} r={17} fill={couleur} />
        <Path d="M9 18l5 6l11 -13" fill="none" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

/** Une ligne à remplir. En Overstimulated, on écrit sur le fil. */
export function ChampTexte({ label, ...reste }: TextInputProps & { label: string }) {
  const { calm, text } = useBerryStyle();
  const [actif, setActif] = useState(false);
  const { lineHeight: _, ...police } = text(calm ? 24 : 18, calm ? berryFonts.titre : berryFonts.bouton);
  return (
    <View style={calm && styles.ecritSurFil}>
      <TextInput
        {...reste} accessibilityLabel={label} placeholderTextColor={c.bloque}
        onFocus={() => setActif(true)} onBlur={() => setActif(false)}
        style={[styles.saisie, police, calm ? styles.saisieCalme : styles.saisieNormale, !calm && actif && styles.saisieActive, reste.secureTextEntry && styles.points]}
      />
      {calm && <View style={styles.fil}><LigneDeFil /></View>}
    </View>
  );
}

/** Le soleil d'un côté, le nuage de l'autre : on touche ou on glisse. */
const PISTE = require('../../../assets/pages/piste.webp');
const SOLEIL = require('../../../assets/pages/bsoleil.webp');
const NUAGE = require('../../../assets/pages/bnuage.webp');
const TRAJET = 158;
export function SoleilNuage({ avecDecor }: { avecDecor: string }) {
  const { calm, text } = useBerryStyle();
  const immobile = useMouvementReduit();
  const basculer = useStore(s => s.toggleOverstimulated);
  const x = useRef(new Animated.Value(calm ? TRAJET : 0)).current;
  const aller = (droite: boolean) => Animated.timing(x, { toValue: droite ? TRAJET : 0, duration: immobile ? 0 : 280, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  useEffect(() => { aller(calm); }, [calm]);

  // Le doigt emmène l'astre ; au lâcher, il va du côté le plus proche.
  const lacher = (dx: number) => {
    const etait = useStore.getState().overstimulatedMode;
    const droite = Math.abs(dx) < 6 ? !etait : (etait ? TRAJET : 0) + dx > TRAJET / 2;
    if (droite !== etait) basculer(); else aller(droite);
  };
  const actions = useRef({ lacher, aller });
  actions.current = { lacher, aller };
  const gestes = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderMove: (_, g) => x.setValue(Math.max(0, Math.min(TRAJET, (useStore.getState().overstimulatedMode ? TRAJET : 0) + g.dx))),
    onPanResponderRelease: (_, g) => actions.current.lacher(g.dx),
    onPanResponderTerminate: () => actions.current.aller(useStore.getState().overstimulatedMode),
  })).current;
  const nuage = x.interpolate({ inputRange: [0, TRAJET], outputRange: [0, 1] });
  const soleil = x.interpolate({ inputRange: [0, TRAJET], outputRange: [1, 0] });

  const mot = (label: string, choisi: boolean) => (
    <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: choisi }} aria-checked={choisi} onPress={() => { if (!choisi) basculer(); }} style={styles.mot}>
      <Text style={[text(17, berryFonts.bouton), styles.centre, { color: choisi ? c.titre : c.secondaire }, choisi && styles.souligne]}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={styles.bascule}>
      <View {...gestes.panHandlers} style={[styles.piste, SANS_DEFILER]}>
        <Animated.View style={[styles.pisteCalme, { opacity: nuage }]} />
        <Animated.View style={[styles.plein, { opacity: soleil }]}><Image source={PISTE} accessible={false} resizeMode="stretch" style={styles.plein} /></Animated.View>
        <Animated.View style={[styles.astre, { transform: [{ translateX: x }] }]}>
          <Animated.Image source={SOLEIL} accessible={false} resizeMode="contain" style={[styles.plein, { opacity: soleil }]} />
          <Animated.Image source={NUAGE} accessible={false} resizeMode="contain" style={[styles.plein, { opacity: nuage }]} />
        </Animated.View>
      </View>
      <View accessibilityRole="radiogroup" style={styles.mots}>
        {mot(avecDecor, !calm)}
        {mot('Overstimulated', calm)}
      </View>
    </View>
  );
}

export interface Choix { id: string; label: string }
interface ChoixProps { options: Choix[]; valeur: string; onChange: (id: string) => void }

const STICKERS = [
  require('../../../assets/pages/citron.webp'), require('../../../assets/pages/melon.webp'), require('../../../assets/pages/mure.webp'),
  require('../../../assets/pages/fraise.webp'), require('../../../assets/pages/myrtille.webp'), require('../../../assets/pages/libre.webp'),
];

/** Un sticker de fruit avec son mot. */
export function Sticker({ rang, label, taille, largeur }: { rang: number; label: string; taille: number; largeur?: number }) {
  return (
    <View style={[styles.sticker, !!largeur && { width: largeur }]}>
      <Image source={STICKERS[rang]} accessible={false} resizeMode="contain" style={styles.stickerDessin} />
      <Text numberOfLines={2} style={[styles.stickerMot, { fontSize: taille, lineHeight: taille * 1.15 }]}>{label}</Text>
    </View>
  );
}

export const rangSticker = (options: Choix[], valeur: string) => { const i = options.findIndex(o => o.id === valeur); return i < 0 ? 5 : i; };

/** Une réponse au choix, ou son mot à soi. Des stickers en Normal, des étiquettes sur le fil en Overstimulated. */
export function ChoixLibre({ options, valeur, onChange, titre, ecrire, tonMot, fini }: ChoixProps & { titre: string; ecrire: string; tonMot: string; fini: string }) {
  const { calm } = useBerryStyle();
  const grandes = useGrandesLettres();
  const [saisie, setSaisie] = useState<string | null>(null);
  const libre = !!valeur && !options.some(o => o.id === valeur);
  const tous = [...options, { id: '', label: libre ? valeur : ecrire }];
  const choisi = (id: string) => (id ? valeur === id : libre);
  const toucher = (id: string) => { if (id) onChange(valeur === id ? '' : id); else setSaisie(libre ? valeur : ''); };
  const ranger = () => { const mot = (saisie ?? '').trim(); setSaisie(null); if (mot || libre) onChange(mot); };
  return (
    <>
      <View accessibilityRole="radiogroup" accessibilityLabel={titre} style={calm ? styles.corde : styles.planche}>
        {calm || grandes
          ? [0, 2, 4].map(d => (
            <View key={d} style={styles.rangee}>
              {calm && <View style={styles.cordeFil}><LigneDeFil /></View>}
              {tous.slice(d, d + 2).map(o => (
                <View key={o.id} style={styles.accroche}>
                  {calm && <><View style={[styles.pince, styles.pinceG]} /><View style={[styles.pince, styles.pinceD]} /></>}
                  <ReponseSecondaire compact label={o.label} selected={choisi(o.id)} onPress={() => toucher(o.id)} style={styles.etiquette} />
                </View>
              ))}
            </View>
          ))
          : tous.map((o, i) => (
            <Pressable
              key={o.id} accessibilityRole="radio" accessibilityLabel={o.label} accessibilityState={{ checked: choisi(o.id) }} aria-checked={choisi(o.id)}
              onPress={() => toucher(o.id)} style={({ pressed }) => [styles.caseSticker, pressed && styles.appui]}
            >
              <Sticker rang={i} label={o.label} taille={15.5} />
              {choisi(o.id) && <Coche />}
            </Pressable>
          ))}
      </View>
      <Fenetre titre={titre} visible={saisie !== null} onFermer={() => setSaisie(null)}>
        <TextInput
          autoFocus value={saisie ?? ''} onChangeText={setSaisie} maxLength={24} accessibilityLabel={tonMot} placeholder={tonMot} placeholderTextColor={c.bloque} onSubmitEditing={ranger}
          style={[styles.saisie, styles.saisieNormale, styles.saisieFenetre]}
        />
        <BoutonPrincipal label={fini} onPress={ranger} />
      </Fenetre>
    </>
  );
}

/** Une liste à cocher : un rond par ligne, enfilé sur le fil. */
export function ListeFil({ options, choisis, onToucher }: { options: Choix[]; choisis: string[]; onToucher: (id: string) => void }) {
  const { text } = useBerryStyle();
  return (
    <View style={styles.liste}>
      {options.map(({ id, label }) => {
        const mis = choisis.includes(id);
        return (
          <Pressable key={id} accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked: mis }} aria-checked={mis} onPress={() => onToucher(id)} style={styles.ligneListe}>
            <View style={[styles.rond, mis && styles.rondPlein]}>
              {mis && <Svg width={22} height={22} viewBox="0 0 26 26"><Path d="M7 14l4 5l9 -11" fill="none" stroke="#fff" strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" /></Svg>}
            </View>
            <Text style={[text(18, berryFonts.bouton), styles.motListe]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Deux façons d'écrire la même phrase. */
export function ChoixLecture({ phrase, normale, adaptee }: { phrase: string; normale: string; adaptee: string }) {
  const { text } = useBerryStyle();
  const { dyslexiaFont, toggleDyslexia } = useStore();
  const carte = (label: string, police: object, choisie: boolean) => (
    <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: choisie }} aria-checked={choisie} onPress={() => { if (!choisie) toggleDyslexia(); }} style={[styles.carteLecture, choisie && styles.carteChoisie]}>
      <Text style={[styles.centre, { color: c.texte }, police]}>{phrase}</Text>
      <Text style={[text(14.5, berryFonts.bouton), styles.centre, { color: c.secondaire }]}>{label}</Text>
      {choisie && <Coche />}
    </Pressable>
  );
  return (
    <View accessibilityRole="radiogroup" style={styles.lectures}>
      {carte(normale, { fontFamily: berryFonts.bouton, fontSize: 18, lineHeight: 26 }, !dyslexiaFont)}
      {carte(adaptee, { fontFamily: berryFonts.dyslexia, fontSize: 15, lineHeight: 28 }, dyslexiaFont)}
    </View>
  );
}

const ASTRES: Record<string, ImageSourcePropType> = {
  oui: require('../../../assets/pages/stick-soleil.webp'),
  non: require('../../../assets/pages/stick-lune.webp'),
};

/** Oui, non, ou je préfère ne pas le dire. Le soleil et la lune en Normal. */
export function OuiNon({ valeur, onChange, oui, non, passer }: { valeur: string; onChange: (v: string) => void; oui: string; non: string; passer: string }) {
  const { calm, text } = useBerryStyle();
  const toucher = (id: string) => () => onChange(valeur === id ? '' : id);
  return (
    <View style={calm ? styles.ouiNonCalme : styles.ouiNon}>
      <View accessibilityRole="radiogroup" style={styles.astres}>
        {[['oui', oui], ['non', non]].map(([id, label]) => (calm
          ? <ReponseImportante key={id} label={label} selected={valeur === id} onPress={toucher(id)} style={styles.grandeReponse} />
          : (
            <Pressable key={id} accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: valeur === id }} aria-checked={valeur === id} onPress={toucher(id)} style={({ pressed }) => [styles.astreChoix, pressed && styles.appui]}>
              <Image source={ASTRES[id]} accessible={false} resizeMode="contain" style={styles.plein} />
              <Text style={[text(29, berryFonts.bouton), id === 'oui' ? styles.motSoleil : styles.motLune]}>{label}</Text>
              {valeur === id && <Coche taille={40} />}
            </Pressable>
          )))}
      </View>
      <ReponseSecondaire label={passer} selected={valeur === 'passe'} onPress={toucher('passe')} style={styles.passer} />
    </View>
  );
}

// Le cadre du navigateur, dessiné autour d'un champ actif : le nôtre le remplace.
// Sur le web, le doigt glisse l'astre au lieu de faire défiler la page ou d'attraper l'image.
const SANS_DEFILER = { touchAction: 'none', userSelect: 'none', cursor: 'grab' } as unknown as ViewStyle;
export const SANS_CONTOUR = { outlineStyle: 'none' } as unknown as TextStyle;

const styles = StyleSheet.create({
  plein: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  centre: { textAlign: 'center' },
  coche: { position: 'absolute', right: -4, top: -6, pointerEvents: 'none' },
  appui: { opacity: 0.8 },
  // 16 points au moins : en dessous, Safari zoome sur la page.
  saisie: { minHeight: 54, minWidth: 0, color: c.texte, outlineWidth: 0, ...SANS_CONTOUR },
  saisieNormale: { borderWidth: 2.5, borderRadius: 27, borderColor: c.ombre, paddingHorizontal: 20, backgroundColor: c.blanc },
  saisieFenetre: { fontFamily: berryFonts.bouton, fontSize: 18 },
  saisieActive: { borderColor: c.titre },
  // La police dyslexie n'a pas de rond pour cacher les lettres.
  points: { fontFamily: berryFonts.bouton },
  saisieCalme: { textAlign: 'center', backgroundColor: 'transparent' },
  ecritSurFil: { marginTop: 14 },
  fil: { height: 16, marginLeft: -20, marginRight: -20 },
  bascule: { gap: 6, paddingVertical: 8 },
  piste: { alignSelf: 'center', width: 250, height: 98, justifyContent: 'center' },
  pisteCalme: { height: 72, borderRadius: 36, backgroundColor: '#FBD3DF' },
  astre: { position: 'absolute', left: 2, width: 88, height: 88, pointerEvents: 'none' },
  mots: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 22 },
  mot: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
  souligne: { textDecorationLine: 'underline' },
  planche: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 6, rowGap: 10 },
  caseSticker: { width: '48%', maxWidth: 200 },
  sticker: { width: '100%', aspectRatio: 2.5, justifyContent: 'center' },
  stickerDessin: { position: 'absolute', left: 0, top: '-17%', width: '100%', height: '134%' },
  stickerMot: { marginLeft: '37%', marginRight: '6%', textAlign: 'center', color: c.texte, fontFamily: berryFonts.bouton },
  corde: { gap: 14, marginTop: 6 },
  rangee: { width: '100%', flexDirection: 'row', justifyContent: 'center', gap: 8 },
  cordeFil: { position: 'absolute', left: -20, right: -20, top: -4, height: 16 },
  accroche: { flexGrow: 1, flexBasis: 0, minWidth: 0, maxWidth: 200, paddingTop: 8 },
  etiquette: { width: '100%', minWidth: 0, flexGrow: 1, paddingHorizontal: 12, paddingTop: 11, paddingBottom: 16 },
  pince: { position: 'absolute', top: -5, width: 9, height: 24, borderRadius: 4, backgroundColor: '#EDB35C', borderWidth: 1.5, borderColor: '#B97B2C', zIndex: 2, pointerEvents: 'none' },
  pinceG: { left: '18%' },
  pinceD: { right: '18%' },
  liste: { marginLeft: -20 },
  ligneListe: { minHeight: 50, paddingVertical: 5, flexDirection: 'row', alignItems: 'center', gap: 14, marginLeft: -X_FIL + 2 },
  rond: { width: 40, height: 40, borderRadius: 20, borderWidth: 4, borderColor: LAINE, backgroundColor: c.blanc, alignItems: 'center', justifyContent: 'center' },
  rondPlein: { backgroundColor: LAINE },
  motListe: { flex: 1, color: c.texte },
  lectures: { gap: 14, marginTop: 6 },
  carteLecture: { paddingVertical: 14, paddingHorizontal: 14, gap: 4, borderRadius: 26, borderWidth: 3, borderColor: '#F3C9DA', backgroundColor: c.blanc },
  carteChoisie: { borderColor: '#D70007' },
  ouiNon: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 34, paddingVertical: 16 },
  ouiNonCalme: { gap: 12, marginTop: 8 },
  astres: { flexDirection: 'row', justifyContent: 'center', gap: 12, alignSelf: 'stretch' },
  astreChoix: { width: '46%', maxWidth: 230, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  motSoleil: { textAlign: 'center', color: '#5C2A00' },
  // Entre les deux pointes de la lune.
  motLune: { marginLeft: '42%', textAlign: 'center', color: c.blanc },
  grandeReponse: { flexGrow: 1, flexBasis: 0, minWidth: 0, minHeight: 96 },
  passer: { alignSelf: 'center', paddingTop: 11, paddingBottom: 16 },
});
