import React, { useState } from 'react';
import { ImageSourcePropType, StyleSheet } from 'react-native';
import { Image, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import type { Curseur } from '../boutons/useCurseur';
import { VISUELS } from '../boutons/visuels';
import { NORMAL } from '../commode/dessins';
import { dessinsDe, JAUGES } from './dessins';
import { Jauge, TailleJauge, useCurseurCorps } from './Jauge';
import { AIDE, avecConseil, CONSEIL } from './textes';
import { EtatJauge, NOMS, useJauges } from './useJauges';

const tailleDe = (k: number): TailleJauge => ({
  l: 228.5 * k, e: 0.714 * k, curseur: { l: 27 * k, h: 39 * k, haut: 0 }, pansement: { l: 55 * k, h: 28.3 * k, pas: 56 * k },
});

/** En Normal, dans le meuble : les trois jauges, réglables sur place, puis le petit conseil. */
export function CarteJauges({ k }: { k: number }) {
  const { text } = useBerryStyle();
  const { bonbonsCurrent, bonbonsMax, companion, energyPhysical } = useStore();
  const taille = tailleDe(k);
  const curseur = useCurseurCorps(taille);
  const { tete, corps, douleur } = useJauges(curseur.v);
  const commun = { k, taille, curseur };
  const [carte, setCarte] = useState<Taille>();
  const [papier, setPapier] = useState<Taille>();
  const dessins = dessinsDe(companion);
  return (
    <View style={[styles.tout, { width: 334 * k, marginTop: -2 * k, gap: 11 * k }]}>
      <View onLayout={({ nativeEvent: { layout } }) => setCarte({ l: layout.width, h: layout.height })} style={{ minHeight: 275 * k, paddingTop: 20 * k, paddingBottom: 14 * k, gap: 9 * k }}>
        <FondImage visuels={NORMAL.carteListe} taille={carte} />
        <Rang {...commun} etat={tete} dessin={dessins.tete} cote={54} haut={-4} />
        <Rang {...commun} etat={corps} dessin={dessins.corps} cote={46} haut={2} />
        <Rang {...commun} etat={douleur} dessin={JAUGES.douleurPetite} cote={57} haut={-2} />
        <Text style={[text(14, berryFonts.bouton), styles.aide, { marginTop: -5 * k }]}>{AIDE.accueil}</Text>
      </View>
      {!tete.cache && avecConseil(bonbonsCurrent, bonbonsMax, energyPhysical) && (
        <View onLayout={({ nativeEvent: { layout } }) => setPapier({ l: layout.width, h: layout.height })} style={[styles.papier, { minHeight: 72 * k }]}>
          <FondImage visuels={VISUELS.messageCompagnon} taille={papier} />
          <Text style={[text(14.5, berryFonts.bouton), styles.conseil]}>{CONSEIL}</Text>
        </View>
      )}
    </View>
  );
}

/** Le dessin à gauche ; le nom, la valeur et la jauge à droite. La tête est lue d'un seul coup, les autres se règlent. */
function Rang({ k, taille, curseur, etat, dessin, cote, haut }: { k: number; taille: TailleJauge; curseur: Curseur; etat: EtatJauge; dessin: ImageSourcePropType; cote: number; haut: number }) {
  const { text } = useBerryStyle();
  const douleur = etat.nom === 'douleur';
  const tete = etat.nom === 'tete';
  return (
    <View {...(tete && { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: `${NOMS[etat.nom]}, ${etat.valeur}` })} style={[styles.rang, { minHeight: 67 * k }]}>
      <Image source={imageNette(dessin)} accessible={false} style={{ position: 'absolute', left: (38 - cote / 2) * k, top: haut * k, width: cote * k, height: cote * k }} />
      <View style={{ marginLeft: 70.5 * k, width: 228.5 * k }}>
        {/* En grandes lettres, la valeur passe sous le nom. */}
        <View aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.mots, { paddingLeft: 7 * k, paddingRight: 5 * k }]}>
          <Text style={[text(17, berryFonts.titre), { color: c.titre }]}>{NOMS[etat.nom]}</Text>
          <Text style={[text(14.5, berryFonts.bouton), { color: c.texte }]}>{etat.valeur}</Text>
        </View>
        <View aria-hidden={tete || undefined} style={douleur ? { marginLeft: 5.5 * k, marginTop: 4 * k } : { marginTop: -1.5 * k }}>
          <Jauge etat={etat} taille={taille} curseur={curseur} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tout: { alignSelf: 'center' },
  rang: { justifyContent: 'flex-start' },
  mots: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', columnGap: 10 },
  aide: { textAlign: 'center', paddingHorizontal: 14, color: '#7A4352' },
  papier: { justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 14 },
  conseil: { maxWidth: 244, textAlign: 'center', color: c.texte },
});
