import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, ImageSourcePropType, PanResponder, StyleSheet, TextInputProps, TextStyle, ViewStyle } from 'react-native';
import { Image, Pressable, Text, TextInput, View } from '../../nuit/rn';
import Svg, { Circle, Path } from 'react-native-svg';
import { ImageFixe } from '../ImageFixe';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useMouvementReduit } from '../../hooks/useSansAnimation';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, LienDiscret, ReponseSecondaire } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { LAINE, Prise, useEspace, usePrise } from './Fil';
import { TexteContour } from './TexteContour';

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

/** Une ligne à remplir. En Overstimulated, on écrit en grand, posé sur le fil. */
export function ChampTexte({ label, droite, ...reste }: TextInputProps & { label: string; droite?: React.ReactNode }) {
  const { calm, text } = useBerryStyle();
  const espace = useEspace();
  const prise = usePrise('point');
  const [actif, setActif] = useState(false);
  const [largeur, setLargeur] = useState(300);
  const ecrit = reste.value || reste.placeholder || '';
  // Un long e-mail rétrécit pour rester entier.
  const { lineHeight: _, ...police } = text(calm ? 54 : 18, calm ? berryFonts.titre : berryFonts.bouton);
  if (calm) police.fontSize = Math.max(16, Math.min(56, police.fontSize ?? 54, (largeur - 12) / Math.max(1, ecrit.length * (useStore.getState().dyslexiaFont ? 0.9 : 0.62))));
  return (
    <View {...prise} onLayout={e => { setLargeur(e.nativeEvent.layout.width); prise.onLayout?.(); }} style={calm && { marginTop: espace(108), marginBottom: 12 }}>
      <TextInput
        {...reste} accessibilityLabel={label} placeholderTextColor={c.bloque}
        onFocus={() => setActif(true)} onBlur={() => setActif(false)}
        style={[styles.saisie, police, calm ? styles.saisieCalme : styles.saisieNormale, !calm && actif && styles.saisieActive, !calm && !!droite && styles.placeADroite, reste.secureTextEntry && styles.points]}
      />
      {!calm && droite}
    </View>
  );
}

/** Le soleil d'un côté, le nuage de l'autre : on touche ou on glisse. */
const PISTE = require('../../../assets/pages/piste.webp');
const SOLEIL = require('../../../assets/pages/bsoleil.webp');
const NUAGE = require('../../../assets/pages/bnuage.webp');
const TRAJET = 158;
export function SoleilNuage({ avecDecor, sansDecor }: { avecDecor: string; sansDecor: string }) {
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
        {mot(sansDecor, calm)}
      </View>
    </View>
  );
}

export interface Choix { id: string; label: string }
interface ChoixProps { options: Choix[]; valeur: string; onChange: (id: string) => void }

export const STICKERS = [
  require('../../../assets/pages/citron.webp'), require('../../../assets/pages/melon.webp'), require('../../../assets/pages/mure.webp'),
  require('../../../assets/pages/fraise.webp'), require('../../../assets/pages/myrtille.webp'), require('../../../assets/pages/libre.webp'),
];

export const rangSticker = (options: Choix[], valeur: string) => { const i = options.findIndex(o => o.id === valeur); return i < 0 ? 5 : i; };

/** Une réponse au choix, ou son mot à soi. Des étiquettes ; en Overstimulated, elles pendent au fil. En Normal, voir SceneStickers. */
export function ChoixLibre({ options, valeur, onChange, titre, ecrire, tonMot, fini }: ChoixProps & { titre: string; ecrire: string; tonMot: string; fini: string }) {
  const { calm, text } = useBerryStyle();
  const espace = useEspace();
  const [saisie, setSaisie] = useState<string | null>(null);
  const libre = !!valeur && !options.some(o => o.id === valeur);
  const tous = [...options, { id: '', label: libre ? valeur : ecrire }];
  const choisi = (id: string) => (id ? valeur === id : libre);
  const toucher = (id: string) => { if (id) onChange(valeur === id ? '' : id); else setSaisie(libre ? valeur : ''); };
  const ranger = () => { const mot = (saisie ?? '').trim(); setSaisie(null); if (mot || libre) onChange(mot); };
  return (
    <>
      <View accessibilityRole="radiogroup" accessibilityLabel={titre} style={calm ? { marginTop: espace(56), gap: espace(26) } : styles.planche}>
        {[0, 2, 4].map((d, rang) => (
          <Prise key={d} cle={`point${rang}`} style={styles.rangee}>
            {tous.slice(d, d + 2).map((o, i) => (calm ? (
              <Pressable
                key={o.id} accessibilityRole="radio" accessibilityLabel={o.label} accessibilityState={{ checked: choisi(o.id) }} aria-checked={choisi(o.id)} onPress={() => toucher(o.id)}
                style={({ pressed }) => [styles.etiquette, { transform: [{ rotate: i ? '-3deg' : '3deg' }] }, pressed && styles.appui]}
              >
                <ImageFixe sources={ETIQUETTES} montre={choisi(o.id) ? 1 : 0} resizeMode="stretch" style={styles.plein} />
                <View style={[styles.pince, styles.pinceG]} /><View style={[styles.pince, styles.pinceD]} />
                <Text style={[text(17.5, berryFonts.bouton), styles.centre, { color: choisi(o.id) ? c.blanc : o.id ? c.texte : c.titre }]}>{o.label}</Text>
              </Pressable>
            ) : <ReponseSecondaire key={o.id} compact label={o.label} selected={choisi(o.id)} onPress={() => toucher(o.id)} style={styles.carton} />))}
          </Prise>
        ))}
      </View>
      <Fenetre titre={titre} visible={saisie !== null} onFermer={() => setSaisie(null)}>
        <TextInput
          autoFocus value={saisie ?? ''} onChangeText={setSaisie} maxLength={24} accessibilityLabel={tonMot} placeholder={tonMot} placeholderTextColor={c.bloque} onSubmitEditing={ranger}
          style={styleSaisie}
        />
        <BoutonPrincipal label={fini} onPress={ranger} />
      </Fenetre>
    </>
  );
}

/** Une liste à cocher : un rond par ligne, enfilé sur le fil. `passer` : la dernière ligne, avec sa petite pelote. */
export function ListeFil({ options, choisis, onToucher, passer, pas = 63, unique }: { options: Choix[]; choisis: string[]; onToucher: (id: string) => void; passer?: Choix; pas?: number; unique?: boolean }) {
  const { calm, text } = useBerryStyle();
  const espace = useEspace();
  return (
    <View style={calm && { marginTop: espace(12) }}>
      {options.map(({ id, label }, i) => {
        const mis = choisis.includes(id);
        return (
          <Pressable key={id} accessibilityRole={unique ? 'radio' : 'checkbox'} accessibilityLabel={label} accessibilityState={{ checked: mis }} aria-checked={mis} onPress={() => onToucher(id)} style={[styles.ligneListe, calm && { minHeight: Math.max(48, espace(pas)) }]}>
            <Prise cle={`point${i}`} style={[styles.rond, mis && styles.rondPlein]}>
              {mis && <Svg width={22} height={22} viewBox="0 0 26 26"><Path d="M7 14l4 5l9 -11" fill="none" stroke="#fff" strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" /></Svg>}
            </Prise>
            <Text style={[text(18, berryFonts.bouton), styles.motListe, mis && { color: c.titre }]}>{label}</Text>
          </Pressable>
        );
      })}
      {passer && <PasserFil label={passer.label} choisi={choisis.includes(passer.id)} onPress={() => onToucher(passer.id)} />}
    </View>
  );
}

/** Au bout d'une liste : la petite pelote, et une réponse pour passer. */
export function PasserFil({ label, choisi, onPress }: { label: string; choisi?: boolean; onPress: () => void }) {
  const { text } = useBerryStyle();
  return (
    <Prise cle="lien" style={styles.passerFil}>
      {choisi === undefined ? <LienDiscret label={label} onPress={onPress} /> : (
        <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked: choisi }} aria-checked={choisi} onPress={onPress} style={[styles.pilule, choisi && styles.rondPlein]}>
          <Text style={[text(16.5, berryFonts.bouton), styles.souligne, { color: choisi ? c.blanc : c.titre }]}>{label}</Text>
        </Pressable>
      )}
    </Prise>
  );
}

/** Deux façons d'écrire la même phrase. */
export function ChoixLecture({ phrase, verre, normale, adaptee }: { phrase: string; verre: string; normale: string; adaptee: string }) {
  const { calm, text } = useBerryStyle();
  const espace = useEspace();
  const { dyslexiaFont, toggleDyslexia } = useStore();
  const carte = (label: string, police: string, k: number, choisie: boolean) => (
    <Prise key={label} cle={`point${police === berryFonts.dyslexia ? 1 : 0}`} style={calm ? undefined : styles.moitie}>
      <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: choisie }} aria-checked={choisie} onPress={() => { if (!choisie) toggleDyslexia(); }} style={[styles.carteLecture, calm ? [styles.carteCalme, { minHeight: espace(146) }] : styles.carteNormale, choisie && (calm ? styles.carteCalmeChoisie : styles.carteChoisie)]}>
        {!calm && <Text style={[styles.centre, { color: c.titre, fontFamily: police, fontSize: 40 * k, lineHeight: 50 }]}>Aa</Text>}
        <Text style={[styles.centre, { color: c.texte, fontFamily: police === berryFonts.dyslexia ? police : berryFonts.bouton, fontSize: (calm ? 21 : 19) * k, lineHeight: calm ? 31 : 28 }]}>{calm ? phrase : verre}</Text>
        {calm && <Text style={[text(14.5, berryFonts.bouton), styles.centre, { color: c.aide }]}>{label}</Text>}
        {choisie && <Coche taille={34} couleur={calm ? LAINE : undefined} />}
      </Pressable>
    </Prise>
  );
  return (
    <View accessibilityRole="radiogroup" style={calm ? { gap: espace(30), marginTop: espace(24), marginHorizontal: 2 } : styles.lectures}>
      {carte(normale, berryFonts.titre, 1, !dyslexiaFont)}
      {carte(adaptee, berryFonts.dyslexia, 0.8, dyslexiaFont)}
    </View>
  );
}

/** Libre, puis choisie. */
const ETIQUETTES = [require('../../../assets/pages/etiquette.webp'), require('../../../assets/pages/etiquette-choisie.webp')];
const ASTRES: Record<string, ImageSourcePropType> = {
  oui: require('../../../assets/pages/stick-soleil.webp'),
  non: require('../../../assets/pages/stick-lune.webp'),
};

/** Oui, non, ou je préfère ne pas le dire. Le soleil et la lune en Normal, deux cartes sur le fil en Overstimulated. */
export function OuiNon({ valeur, onChange, oui, non, passer }: { valeur: string; onChange: (v: string) => void; oui: string; non: string; passer: string }) {
  const { calm, text } = useBerryStyle();
  const espace = useEspace();
  const toucher = (id: string) => () => onChange(valeur === id ? '' : id);
  const choix = (id: string, label: string) => ({ accessibilityRole: 'radio', accessibilityLabel: label, accessibilityState: { checked: valeur === id }, 'aria-checked': valeur === id, onPress: toucher(id) } as const);
  return (
    <View style={calm ? { marginTop: espace(50), gap: espace(64) } : styles.ouiNon}>
      <View accessibilityRole="radiogroup" style={styles.astres}>
        {[['oui', oui], ['non', non]].map(([id, label], i) => (calm ? (
          <Prise key={id} cle={`point${i}`} style={styles.moitie}>
            <Pressable {...choix(id, label)} style={[styles.carteReponse, { minHeight: Math.max(76, espace(120)) }, valeur === id && styles.carteReponseChoisie]}>
              <Text style={[text(31, berryFonts.titre), { color: valeur === id ? c.titre : c.texte }]}>{label}</Text>
              {valeur === id && <Coche taille={34} couleur={LAINE} />}
            </Pressable>
          </Prise>
        ) : (
          <Pressable key={id} {...choix(id, label)} style={({ pressed }) => [styles.astreChoix, valeur === id && styles.grandi, pressed && styles.appui]}>
            <Image source={ASTRES[id]} accessible={false} resizeMode="contain" style={styles.plein} />
            <TexteContour contour={id === 'oui' ? '#B9650F' : '#4A3D94'} epaisseur={5} style={[text(46, berryFonts.titre), styles.centre]}>{label}</TexteContour>
            {valeur === id && <Coche taille={46} style={styles.cocheAstre} />}
          </Pressable>
        )))}
      </View>
      <Pressable {...choix('passe', passer)} style={[styles.passer, calm ? styles.passerCalme : styles.passerNormal, valeur === 'passe' && (calm ? styles.carteReponseChoisie : styles.passerChoisi)]}>
        <Text style={[text(17, berryFonts.bouton), styles.centre, { color: valeur === 'passe' ? c.titre : c.texte }]}>{passer}</Text>
      </Pressable>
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
  placeADroite: { paddingRight: 104 },
  bascule: { gap: 6, paddingVertical: 8 },
  piste: { alignSelf: 'center', width: 250, height: 98, justifyContent: 'center' },
  pisteCalme: { height: 72, borderRadius: 36, backgroundColor: '#FBD3DF' },
  astre: { position: 'absolute', left: 2, width: 88, height: 88, pointerEvents: 'none' },
  mots: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 22 },
  mot: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
  souligne: { textDecorationLine: 'underline' },
  planche: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 6, rowGap: 10 },
  rangee: { width: '100%', maxWidth: 420, alignSelf: 'center', flexDirection: 'row', justifyContent: 'center', gap: 14 },
  carton: { flexGrow: 1, flexBasis: 0, minWidth: 0, maxWidth: 200, paddingHorizontal: 12, paddingTop: 11, paddingBottom: 16 },
  // Le fil passe juste au-dessus : les pinces mordent dessus.
  etiquette: { flexGrow: 1, flexBasis: 0, maxWidth: 190, minHeight: 68, marginTop: 18, paddingHorizontal: 12, paddingTop: 6, paddingBottom: 12, alignItems: 'center', justifyContent: 'center' },
  pince: { position: 'absolute', top: -17, width: 11, height: 29, borderRadius: 4, backgroundColor: '#F0C07C', borderWidth: 2, borderColor: '#C98645', pointerEvents: 'none' },
  pinceG: { left: 22 },
  pinceD: { right: 22 },
  ligneListe: { minHeight: 50, paddingVertical: 4, paddingLeft: 6, flexDirection: 'row', alignItems: 'center', gap: 18 },
  rond: { width: 38, height: 38, borderRadius: 19, borderWidth: 5, borderColor: LAINE, backgroundColor: c.blanc, alignItems: 'center', justifyContent: 'center' },
  rondPlein: { backgroundColor: LAINE },
  motListe: { flex: 1, color: c.texte },
  passerFil: { marginLeft: 104, marginTop: 6, alignItems: 'flex-start' },
  pilule: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 23, marginLeft: -6 },
  moitie: { flexGrow: 1, flexBasis: 0 },
  lectures: { flexDirection: 'row', gap: 16, marginTop: -34, paddingHorizontal: 4, paddingBottom: 6 },
  carteLecture: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 28 },
  carteNormale: { minHeight: 196, paddingVertical: 14, paddingHorizontal: 10, borderWidth: 5, borderColor: c.papier, backgroundColor: c.papier, boxShadow: `0px 6px 0px ${c.ombre}` },
  carteChoisie: { borderColor: '#D70007', boxShadow: 'none' },
  carteCalme: { paddingVertical: 12, paddingHorizontal: 12, borderRadius: 26, borderWidth: 4, borderColor: '#F0C9CC', backgroundColor: c.blanc },
  carteCalmeChoisie: { borderColor: LAINE },
  ouiNon: { flexGrow: 1, alignItems: 'center', justifyContent: 'space-evenly', gap: 20, paddingVertical: 10 },
  astres: { flexDirection: 'row', justifyContent: 'center', gap: 12, alignSelf: 'stretch' },
  astreChoix: { flexGrow: 1, flexBasis: 0, maxWidth: 260, aspectRatio: 0.95, alignItems: 'center', justifyContent: 'center' },
  grandi: { transform: [{ scale: 1.08 }] },
  cocheAstre: { right: 6, top: undefined, bottom: 8 },
  carteReponse: { alignItems: 'center', justifyContent: 'center', borderRadius: 32, borderWidth: 4, borderColor: '#F0C9CC', backgroundColor: c.blanc },
  carteReponseChoisie: { borderColor: LAINE },
  passer: { alignSelf: 'center', minHeight: 54, minWidth: 250, justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 8, borderRadius: 28 },
  passerNormal: { borderWidth: 4, borderColor: c.papier, backgroundColor: c.papier },
  passerChoisi: { borderColor: '#D70007' },
  passerCalme: { borderWidth: 3, borderColor: '#F0C9CC', backgroundColor: c.blanc },
});

/** Un champ dans une fenêtre. */
export const styleSaisie = [styles.saisie, styles.saisieNormale, styles.saisieFenetre];
