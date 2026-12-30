import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { imageNette } from '../boutons/imageNette';
import { LUNE } from './dessins';
import { joli } from './PageViolette';

const DISQUE = 89;
const LARGE = 150;
/** Largeur moyenne d'une lettre, pour un corps de 1. Un peu large exprès : un mot n'est jamais coupé. */
const LETTRE = { normale: 0.56, dyslexie: 0.84 };

/** Le titre sur une à trois lignes : la plus grande taille où chaque ligne tient dans la lune. */
function poser(titre: string, max: number, min: number, lettre: number, k: number) {
  const mots = titre.split(' ');
  for (let taille = max; ; taille -= 1) {
    const lignes: string[] = [];
    for (const mot of mots) {
      const suite = lignes.length ? `${lignes[lignes.length - 1]} ${mot}` : mot;
      if (lignes.length && suite.length * taille * lettre <= LARGE * k) lignes[lignes.length - 1] = suite;
      else lignes.push(mot);
    }
    const haut = taille * 1.2;
    // « Éclipse de » reste ensemble : pas de petit mot seul sur sa ligne.
    const tient = lignes.length <= 3 && !lignes.some(l => l.length < 3) && lignes.every((ligne, i) => {
      // La lune est ronde : une ligne loin du milieu a moins de place.
      const loin = (Math.abs(i - (lignes.length - 1) / 2) + 0.4) * haut;
      const corde = 2 * Math.sqrt(Math.max(0, (DISQUE * k - 4) ** 2 - loin ** 2));
      return ligne.length * taille * lettre <= Math.min(LARGE * k, corde);
    });
    // Un mot très long peut passer sous le minimum : il reste entier.
    if (tient || taille <= 9) return { lignes, taille: Math.max(taille, 9), haut };
    if (taille <= min && lignes.length <= 3 && lignes.every(l => l.length * taille * lettre <= LARGE * k)) return { lignes, taille, haut };
  }
}

/** La lune, et le mot trouvé dedans. `x` et `y` : le coin de l'image. */
export function Lune({ titre, x, y, k }: { titre?: string; x: number; y: number; k: number }) {
  const { text } = useBerryStyle();
  const police = text(29, berryFonts.titre);
  const dys = police.fontFamily === berryFonts.dyslexia;
  const pose = titre ? poser(joli(titre), Math.min(Math.max(police.fontSize ?? 29, 22), 34 * k), 19 * k, dys ? LETTRE.dyslexie : LETTRE.normale, k) : undefined;
  return (
    <View style={[styles.lune, { left: x * k, top: y * k, width: 184 * k, height: 190 * k }]}>
      <Image source={imageNette(LUNE)} accessible={false} style={{ width: 184 * k, height: 190 * k }} />
      {pose && (
        <View style={[styles.disque, { left: (92 - DISQUE) * k, top: (92 - DISQUE) * k, width: DISQUE * 2 * k, height: DISQUE * 2 * k }]}>
          <Text accessibilityRole="header" style={[police, styles.titre, { fontSize: pose.taille, lineHeight: Math.round(pose.haut), letterSpacing: 0 }]}>{pose.lignes.join('\n')}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  lune: { position: 'absolute', pointerEvents: 'none' },
  disque: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  titre: { color: c.titre, textAlign: 'center' },
});
