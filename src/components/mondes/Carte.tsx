import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { imageNette } from '../boutons/imageNette';
import { useGrandTexte } from './Cadre';
import { CARTES, CARTES_LECONS } from './dessins';
import { Etoiles } from './Etoiles';
import { Lecon, Monde } from './exemples';

export const FORME_CARTE = 314 / 222;

/** Coupe un nom en deux lignes les plus égales possible. */
function deuxLignes(nom: string) {
  const mots = nom.replace(/ ([?!:])/g, '\u00A0$1').split(' ');
  const coupes = mots.slice(1).map((_, i) => [mots.slice(0, i + 1).join(' '), mots.slice(i + 1).join(' ')]);
  const longueur = (l: string[]) => Math.max(...l.map(x => x.length));
  return coupes.length ? coupes.reduce((a, b) => (longueur(b) < longueur(a) ? b : a)) : mots;
}

/** La taille voulue, ou la plus grande qui tient dans le cadre blanc : rien n'est coupé. */
function useAjuste() {
  const { text } = useBerryStyle();
  const espace = useStore(s => s.letterSpacing) ? 0.5 : 0;
  return (lignes: string[], voulue: number, largeur: number, hauteur: number) => {
    const police = text(voulue, berryFonts.bouton);
    const lettre = police.fontFamily === berryFonts.dyslexia ? 0.72 : 0.54;
    const n = Math.max(...lignes.map(l => l.length));
    const interligne = police.fontFamily === berryFonts.dyslexia ? 1.3 : lignes.length > 1 ? 1.05 : 1.2;
    const fontSize = Math.min(police.fontSize!, (largeur / n - espace) / lettre, hauteur / lignes.length / interligne);
    return { ...police, fontSize, lineHeight: fontSize * interligne };
  };
}

/** La carte d'un monde : son nom et ses étoiles dans le cadre blanc. */
export function CarteMonde({ monde, largeur, finies = monde.finies, taille = largeur * 0.117 }: { monde: Monde; largeur: number; finies?: number; taille?: number }) {
  const ajuste = useAjuste();
  const grand = useGrandTexte();
  const cadre = { l: largeur * 0.8, h: largeur * FORME_CARTE * 0.2 };
  const etoile = largeur * 0.1;
  // Avec de grandes lettres, le nom prend tout le cadre et les étoiles montent sur le dessin.
  const lignes = grand ? deuxLignes(monde.nom) : [monde.nom];
  const police = ajuste(lignes, taille, cadre.l, grand ? cadre.h : cadre.h - etoile);
  const etoiles = <Etoiles finies={finies} total={monde.total} taille={etoile} />;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`${monde.nom}, ${finies} étoile${finies > 1 ? 's' : ''} sur ${monde.total}`} style={{ width: largeur, height: largeur * FORME_CARTE }}>
      <Image source={imageNette(CARTES[monde.id])} accessible={false} style={styles.plein} />
      {grand && <View style={[styles.surLeDessin, { bottom: '31.5%' }]}><View style={styles.papier}>{etoiles}</View></View>}
      <View style={styles.cadre}>
        <Text style={[police, styles.nom]}>{lignes.join('\n')}</Text>
        {!grand && etoiles}
      </View>
    </View>
  );
}

/** La carte d'une leçon. */
export function CarteLecon({ lecon, largeur, texte, faite }: { lecon: Lecon; largeur: number; texte?: string; faite?: boolean }) {
  const ajuste = useAjuste();
  const lignes = texte ? [texte] : deuxLignes(lecon.nom);
  const rond = largeur * 0.24;
  return (
    <View style={{ width: largeur, height: largeur * FORME_CARTE }}>
      <Image source={imageNette(CARTES_LECONS[lecon.id])} accessible={false} style={styles.plein} />
      <View style={styles.cadre}>
        <Text style={[ajuste(lignes, texte ? 16 : 12, largeur * 0.8, largeur * FORME_CARTE * 0.19), styles.nom]}>{lignes.join('\n')}</Text>
      </View>
      {faite && (
        <View style={[styles.rond, { width: rond, height: rond, borderRadius: rond / 2, top: -rond * 0.12, right: -rond * 0.1 }]}>
          <Image source={imageNette(require('../../../assets/boutons/coche.webp'))} accessible={false} style={{ width: rond * 0.95, height: rond * 0.82 }} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  plein: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  cadre: { position: 'absolute', left: '7%', right: '7%', top: '70%', height: '20%', alignItems: 'center', justifyContent: 'center' },
  nom: { textAlign: 'center', color: c.texte },
  surLeDessin: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  papier: { borderRadius: 10, paddingHorizontal: 5, paddingVertical: 1, backgroundColor: c.papier },
  rond: { position: 'absolute', alignItems: 'center', justifyContent: 'center', backgroundColor: c.papier },
});
