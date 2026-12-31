import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { COMPAGNONS_BULLE } from '../boutons';
import { FondImage, Taille } from '../boutons/FondImage';
import { VISUELS } from '../boutons/visuels';

const MS_PAR_LETTRE = 34;

interface Props {
  texte: string;
  /** Tout ce que Chérie peut dire ici : la bulle a la taille de la plus longue phrase, et la page ne saute pas. */
  phrases?: string[];
}

/** La bulle sous le bol. Un texte long ou agrandi la fait grandir. */
export function BulleCherie({ texte, phrases = [] }: Props) {
  const { text } = useBerryStyle();
  const dUnCoup = useSansAnimation();
  const [taille, setTaille] = useState<Taille>();
  const [tailleNom, setTailleNom] = useState<Taille>();
  const [ecrit, setEcrit] = useState({ texte, lettres: 0 });
  const lettres = Array.from(texte);
  const vues = dUnCoup ? lettres.length : ecrit.texte === texte ? ecrit.lettres : 0;
  const premier = useRef(true);

  useEffect(() => {
    if (dUnCoup) return;
    let n = 0;
    const total = Array.from(texte).length;
    const m = setInterval(() => {
      setEcrit({ texte, lettres: ++n });
      if (n >= total) clearInterval(m);
    }, MS_PAR_LETTRE);
    return () => clearInterval(m);
  }, [texte, dUnCoup]);

  // iOS n'a pas de zone « live » : on lui annonce chaque nouvelle phrase.
  useEffect(() => {
    if (premier.current) { premier.current = false; return; }
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(`Chérie : ${texte}`);
  }, [texte]);

  // Un texte agrandi, ou un prénom très long, s'éloigne des coins arrondis.
  const large = (text(19).fontSize ?? 19) > 21 || texte.length > 50;
  const style = [text(19, berryFonts.bouton), styles.texte];
  return (
    <View
      accessible accessibilityRole="text" accessibilityLabel={`Chérie : ${texte}`} accessibilityLiveRegion="polite"
      style={[styles.bulle, large && styles.large]}
      onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}
    >
      <FondImage visuels={VISUELS.bulle} taille={taille} />
      <View style={styles.nom} onLayout={({ nativeEvent: { layout } }) => setTailleNom({ l: layout.width, h: layout.height })}>
        <FondImage visuels={COMPAGNONS_BULLE.cherry.etiquette} taille={tailleNom} />
        <Text style={[text(15, berryFonts.bouton), { color: c.blanc }]}>Chérie</Text>
      </View>
      <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.lignes}>
        {phrases.map(p => <Text key={p} style={[style, styles.gabarit]}>{p}</Text>)}
        {/* La fin de la phrase est déjà là, transparente : les lignes ne sautent pas pendant l'écriture. */}
        <Text style={style}>
          {lettres.slice(0, vues).join('')}
          <Text style={styles.aVenir}>{lettres.slice(vues).join('')}</Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bulle: { width: 321, maxWidth: '100%', minHeight: 76, alignSelf: 'center', marginTop: 13, paddingTop: 18, paddingBottom: 12, paddingHorizontal: 18, justifyContent: 'center', pointerEvents: 'none' },
  large: { paddingTop: 24, paddingBottom: 22, paddingHorizontal: 26 },
  nom: { position: 'absolute', left: 14, top: -13, minWidth: 98, minHeight: 32.7, paddingHorizontal: 14, paddingBottom: 2, alignItems: 'center', justifyContent: 'center' },
  // Les phrases sont posées l'une sur l'autre : la plus haute donne la hauteur.
  lignes: { flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  texte: { width: '100%', flexShrink: 0, textAlign: 'center', color: c.texte },
  gabarit: { opacity: 0, marginRight: '-100%' },
  aVenir: { color: 'transparent' },
});
