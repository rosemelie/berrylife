import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Pressable, Text, View } from '../../nuit/rn';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Apparence, CouleurQuete, useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { LienDiscret } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { Partie } from '../quetes/Formulaire';
import { BONBONS } from '../quetes/dessins';
import { Bouton, COULEURS, Dessin, DESSINS_QUETES, GROUPES_DESSINS, useEncre } from './commun';

/** Le dessin et la couleur d'une quête, choisis par la personne. */
export function FenetreApparence({ depart, onChoisir, onFermer }: { depart: Apparence; onChoisir: (a: Apparence) => void; onFermer: () => void }) {
  const e = useEncre();
  const { mesDessins, ajouterMonDessin } = useStore();
  const [a, setA] = useState<Apparence>(depart);
  const [rate, setRate] = useState(false);
  const importer = async () => {
    setRate(false);
    try {
      const choix = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
      if (choix.canceled) return;
      const { uri, width, height } = choix.assets[0];
      // En PNG, pour garder le fond transparent d'un dessin fait sur tablette.
      const image = await ImageManipulator.manipulate(uri).resize(width >= height ? { width: 160 } : { height: 160 }).renderAsync();
      const { base64 } = await image.saveAsync({ base64: true, format: SaveFormat.PNG });
      if (base64) { const dessin = ajouterMonDessin(`data:image/png;base64,${base64}`); setA(x => ({ ...x, dessin })); }
    } catch { setRate(true); }
  };
  const miens = Object.entries(mesDessins);
  const groupes: [string, [string, string, any][]][] = [
    ...(miens.length ? [['Les miens', miens.map(([cle, uri], i) => [cle, `Dessin ${i + 1}`, { uri }])] as [string, [string, string, any][]]] : []),
    ...GROUPES_DESSINS.map(([g, cles]) => [g, cles.map(k => [k, DESSINS_QUETES[k].nom, DESSINS_QUETES[k].source])] as [string, [string, string, any][]]),
  ];
  return (
    <Fenetre enBas titre="Son dessin, sa couleur" visible onFermer={onFermer} pied={<Bouton label="C’est bon" onPress={() => { onChoisir(a); onFermer(); }} />}>
      {groupes.map(([g, liste], n) => (
        <Partie key={g} titre={g} premiere={!n}>
          <View style={styles.grille} accessibilityRole="radiogroup" accessibilityLabel={g}>
            {liste.map(([cle, nom, source]) => (
              <Pressable key={cle} accessibilityRole="radio" accessibilityLabel={nom} accessibilityState={{ checked: a.dessin === cle }} aria-checked={a.dessin === cle}
                onPress={() => setA(x => ({ ...x, dessin: x.dessin === cle ? undefined : cle }))} style={[styles.case, a.dessin === cle && styles.choisie]}>
                <Dessin source={source} taille={40} />
                <Text numberOfLines={1} style={e.t(12.5)}>{nom}</Text>
              </Pressable>
            ))}
          </View>
        </Partie>
      ))}
      <LienDiscret taille={15} label="+ Mettre mon propre dessin" onPress={importer} />
      {rate && <Text style={e.t(14, berryFonts.bouton, e.titre)}>Cette image n’a pas marché. Essaie une autre.</Text>}
      <Partie titre="La couleur">
        <View style={styles.couleurs} accessibilityRole="radiogroup" accessibilityLabel="La couleur">
          {(Object.keys(COULEURS) as CouleurQuete[]).map(k => (
            <Pressable key={k} accessibilityRole="radio" accessibilityLabel={COULEURS[k].nom} accessibilityState={{ checked: a.couleur === k }} aria-checked={a.couleur === k}
              onPress={() => setA(x => ({ ...x, couleur: x.couleur === k ? undefined : k }))} style={[styles.rond, a.couleur === k && styles.choisie]}>
              <Dessin source={BONBONS[k]} taille={34} />
            </Pressable>
          ))}
        </View>
      </Partie>
    </Fenetre>
  );
}

const styles = StyleSheet.create({
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  case: { width: '23%', height: 70, borderRadius: 16, borderWidth: 3, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  choisie: { borderColor: c.titre, borderStyle: 'dashed' },
  couleurs: { flexDirection: 'row', justifyContent: 'space-between' },
  rond: { width: 46, height: 46, borderRadius: 23, borderWidth: 3, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
});
