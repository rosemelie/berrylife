import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, ImageSourcePropType, Platform, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { decouperTexte, espacesInsecables } from './decouperTexte';
import { FondImage, Taille } from './FondImage';
import { COMPAGNONS_BULLE, CompagnonBulle, VISUELS } from './visuels';

const MS_PAR_LETTRE = 34;
/** Part du dessin (la tête) qui dépasse au-dessus de la bulle, et marge cachée derrière elle. */
const PART_VISIBLE = 0.6;
const DERRIERE = 60;

interface Props {
  compagnon: CompagnonBulle;
  /** Le texte complet : il est découpé ici en plusieurs bulles s'il est long. */
  texte: string;
  /** Dessin du compagnon, placé derrière la bulle, visage visible. */
  image?: ImageSourcePropType;
  /** Hauteur du dessin entier ; le bas passe derrière la bulle. */
  hauteurImage?: number;
  /** Autre nom que celui des couleurs choisies. */
  nom?: string;
  /** Message de sécurité : affiché entier et d'un coup, jamais coupé. */
  entier?: boolean;
  /** Le compagnon prépare sa réponse. */
  attente?: boolean;
  /** Moins haute, pour une phrase courte dans une scène déjà pleine. */
  compacte?: boolean;
  /** Hauteur de la bulle seule, pour placer le reste de la page. */
  onHauteurBulle?: (h: number) => void;
  /** Appui après la dernière bulle. */
  onFini?: () => void;
  style?: StyleProp<ViewStyle>;
}

/** 12. Bulle d'un compagnon : le texte s'écrit lettre par lettre, un appui affiche tout, le suivant passe à la suite. */
export function BulleCompagnon(props: Props) {
  // Un nouveau texte repart de la première bulle.
  return <Bulle key={`${props.compagnon}|${!!props.attente}|${props.texte}`} {...props} />;
}

function Bulle({ compagnon, texte, image, hauteurImage = 210, nom: autreNom, entier, attente, compacte, onHauteurBulle, onFini, style }: Props) {
  const { nom: nomParDefaut, etiquette, suite } = COMPAGNONS_BULLE[compagnon];
  const nom = autreNom ?? nomParDefaut;
  const aLire = attente ? `${nom} écrit…` : `${nom} : ${texte}`;
  const { text } = useBerryStyle();
  const sansAnimation = useSansAnimation();
  const bulles = useMemo(() => (entier ? [espacesInsecables(texte)] : decouperTexte(texte)).map(b => Array.from(b)), [texte, entier]);
  const [numero, setNumero] = useState(0);
  const [lettres, setLettres] = useState(0);
  const [taille, setTaille] = useState<Taille>();
  const [tailleNom, setTailleNom] = useState<Taille>();

  const bulle = bulles[numero] ?? [];
  const vues = sansAnimation || entier ? bulle.length : Math.min(lettres, bulle.length);
  const ecrite = vues >= bulle.length;
  const resteUneSuite = numero < bulles.length - 1;

  useEffect(() => {
    if (ecrite) return;
    const minuteur = setInterval(() => setLettres(n => n + 1), MS_PAR_LETTRE);
    return () => clearInterval(minuteur);
  }, [ecrite, numero]);

  // iOS n'a pas de zone « live » : on lui annonce le texte entier, d'un coup.
  useEffect(() => {
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(aLire);
  }, [aLire]);

  const saut = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (sansAnimation) return;
    saut.setValue(0);
    const animation = Animated.sequence([
      Animated.timing(saut, { toValue: -6, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(saut, { toValue: 0, duration: 200, easing: Easing.in(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
    ]);
    animation.start();
    return () => { animation.stop(); saut.setValue(0); };
  }, [numero, sansAnimation, saut]);

  const appuyer = () => {
    if (!ecrite) setLettres(bulle.length);
    else if (resteUneSuite) { setLettres(0); setNumero(numero + 1); }
    else onFini?.();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={aLire}
      accessibilityHint={resteUneSuite ? 'Appuie pour lire la suite' : undefined}
      accessibilityLiveRegion="polite"
      onPress={appuyer}
      style={[styles.cadre, style]}
    >
      {image && (
        <Animated.View style={[styles.compagnon, { height: hauteurImage * PART_VISIBLE + DERRIERE }, { transform: [{ translateY: saut }] }]}>
          <Image source={image} style={{ width: hauteurImage, height: hauteurImage }} resizeMode="contain" accessible={false} />
        </Animated.View>
      )}
      <View
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.bulle, compacte && styles.compacte, !!image && styles.devant]}
        onLayout={({ nativeEvent: { layout } }) => {
          setTaille({ l: layout.width, h: layout.height });
          onHauteurBulle?.(layout.height);
        }}
      >
        <FondImage visuels={VISUELS.bulle} taille={taille} />
        <View
          style={styles.nom}
          onLayout={({ nativeEvent: { layout } }) => setTailleNom({ l: layout.width, h: layout.height })}
        >
          <FondImage visuels={etiquette} taille={tailleNom} />
          <Text style={[text(18, berryFonts.titre), { color: c.blanc }]}>{nom}</Text>
        </View>
        {/* La fin de la phrase est déjà là, transparente : les lignes ne sautent pas pendant l'écriture. */}
        {attente ? <Points immobile={sansAnimation} /> : (
          <Text style={[text(entier ? 17 : 20, berryFonts.bouton), { color: c.bulle }]}>
            {bulle.slice(0, vues).join('')}
            <Text style={styles.aVenir}>{bulle.slice(vues).join('')}</Text>
          </Text>
        )}
        {ecrite && resteUneSuite && <PetiteFleche source={suite[0].source} immobile={sansAnimation} />}
      </View>
    </Pressable>
  );
}

function PetiteFleche({ source, immobile }: { source: ImageSourcePropType; immobile: boolean }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (immobile) return;
    const boucle = Animated.loop(Animated.sequence([
      Animated.timing(y, { toValue: 4, duration: 500, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(y, { toValue: 0, duration: 500, useNativeDriver: Platform.OS !== 'web' }),
    ]));
    boucle.start();
    return () => { boucle.stop(); y.setValue(0); };
  }, [immobile, y]);
  return (
    <Animated.View style={[styles.suite, { transform: [{ translateY: y }] }]}>
      <Image source={source} style={styles.image} resizeMode="contain" accessible={false} />
    </Animated.View>
  );
}

/** Trois points pendant que la réponse arrive. */
function Points({ immobile }: { immobile: boolean }) {
  const opacite = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (immobile) return;
    const boucle = Animated.loop(Animated.sequence([
      Animated.timing(opacite, { toValue: 0.35, duration: 600, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(opacite, { toValue: 1, duration: 600, useNativeDriver: Platform.OS !== 'web' }),
    ]));
    boucle.start();
    return () => { boucle.stop(); opacite.setValue(1); };
  }, [immobile, opacite]);
  return (
    <Animated.View style={[styles.points, { opacity: opacite }]}>
      {[0, 1, 2].map(i => <View key={i} style={styles.point} />)}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cadre: { width: '100%', maxWidth: 344, alignSelf: 'center' },
  compagnon: { alignSelf: 'center', overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  bulle: { minHeight: 142, paddingLeft: 36, paddingRight: 32, paddingTop: 38, paddingBottom: 38, marginTop: 14 },
  compacte: { minHeight: 100, paddingTop: 34, paddingBottom: 26, justifyContent: 'center' },
  devant: { marginTop: -DERRIERE },
  points: { flexDirection: 'row', gap: 7, paddingVertical: 10 },
  point: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#D6487E' },
  nom: {
    position: 'absolute', left: 22, top: -13, minWidth: 132, minHeight: 44, paddingHorizontal: 18, paddingBottom: 3,
    alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-4deg' }],
  },
  aVenir: { color: 'transparent' },
  suite: { position: 'absolute', bottom: 12, left: 0, right: 0, height: 22 },
});
