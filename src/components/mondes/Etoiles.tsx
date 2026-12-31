import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, View } from '../../nuit/rn';
import { imageNette } from '../boutons/imageNette';
import { BONBONS, Couleur } from '../quetes/dessins';

const ORDRE: Couleur[] = ['jaune', 'rose', 'bleu', 'vert', 'lilas'];

/** Une étoile par leçon : en couleur si elle est finie. Le nombre est dit par le nom de l'élément qui les porte. */
export function Etoiles({ finies, total, taille }: { finies: number; total: number; taille: number }) {
  return (
    <View style={[styles.rangee, { gap: taille * 0.08 }]}>
      {Array.from({ length: total }, (_, i) => (
        <Image key={i} source={imageNette(BONBONS[i < finies ? ORDRE[i] : 'gris'])} accessible={false} style={{ width: taille, height: taille }} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ rangee: { flexDirection: 'row', justifyContent: 'center' } });
