import { useTexteEnMots } from '../quetes/bonbons';
import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, ScrollView, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, LienDiscret } from '../boutons';
import { imageNette } from '../boutons/imageNette';
import { BoutonLavande } from '../quetes/BoutonsLavande';
import { BocalBonbons } from './Bocal';
import { useMesures } from './Cadre';
import { boutonCalme, GabaritCalme } from './Calme';
import { DECOR, ICONES } from './dessins';
import { EtiquetteRouge } from './Etiquettes';
import { dansLeBocal, Rangement, TRIS } from './exemples';
import { Nappe } from './Nappe';
import { stylesExercice as s } from './styles';
import { TeteExercice } from './Tetes';

interface Props {
  rangement: Rangement;
  /** Le bocal montré en Overstimulated. */
  bocal: number;
  setBocal: (n: number) => void;
  changer: () => void;
  garder: () => void;
  fermer: () => void;
}

/** Écran 6. Ce qui a été rangé. */
export function MesBocaux({ rangement, bocal, setBocal, changer, garder, fermer }: Props) {
  const dire = useTexteEnMots();
  const { text, calm } = useBerryStyle();
  const { k, haut } = useMesures();

  if (calm) {
    const tri = TRIS[bocal];
    const dedans = dansLeBocal(rangement, tri.id);
    const noms = dedans.map((d, i) => (i ? d.nom[0].toLowerCase() + d.nom.slice(1) : d.nom)).join(', ');
    const dernier = bocal === TRIS.length - 1;
    return (
      <GabaritCalme
        fermer={fermer} bas={42} titre={tri.titre} phrase={noms || 'Vide'}
        dessin={<BocalBonbons gros largeur={212} couleurs={dedans.map(d => d.couleur)} />}
        liens={[{ label: 'Changer quelque chose', onPress: changer }]}
      >
        <BoutonLavande label={dernier ? 'Garder mes bocaux' : 'Le bocal suivant'} onPress={dernier ? garder : () => setBocal(bocal + 1)} style={boutonCalme} />
      </GabaritCalme>
    );
  }

  return (
    <ScrollView style={s.page} contentContainerStyle={{ paddingTop: haut, paddingBottom: 26 }}>
      <View style={s.colonne}><TeteExercice avance={1} question={'Voilà tes bocaux,\ntu te connais mieux\u00A0!'} fermer={fermer} /></View>
      <View style={styles.rangees}>
        {TRIS.map(t => {
          const dedans = dansLeBocal(rangement, t.id);
          return (
            <View key={t.id} style={[s.colonne, styles.rangee]}>
              <Nappe haut={62} />
              <View accessible accessibilityRole="image" accessibilityLabel={dire(`${t.nom} : ${dedans.length} bonbon${dedans.length > 1 ? 's' : ''}`)} style={{ marginTop: 4 }}>
                <BocalBonbons gros largeur={110 * k} couleurs={dedans.map(d => d.couleur)} />
              </View>
              <View style={styles.droite}>
                <View style={styles.titre}>
                  <EtiquetteRouge titre style={styles.etiquette}>{t.nom}</EtiquetteRouge>
                  <Image source={imageNette(ICONES[t.id])} accessible={false} style={styles.icone} />
                </View>
                <View style={styles.choses}>
                  {dedans.map(d => (
                    <View key={d.nom} style={styles.chose}>
                      <Image source={imageNette(ICONES[d.icone])} accessible={false} style={styles.petite} />
                      <Text style={[text(12.5, berryFonts.bouton), styles.mot]}>{d.nom}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          );
        })}
      </View>
      <BoutonPrincipal taille={17} label="Garder mes bocaux" onPress={garder} style={[s.principal, styles.garder]} />
      <LienDiscret taille={15.5} label="Changer quelque chose" onPress={changer} vague={DECOR.vague} couleur={c.secondaire} style={styles.lien} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rangees: { paddingTop: 16 },
  rangee: { minHeight: 154, flexDirection: 'row', paddingLeft: 17, paddingRight: 9, paddingBottom: 8 },
  droite: { flex: 1, marginLeft: 11 },
  titre: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 34 },
  etiquette: { minWidth: 112, flexShrink: 1 },
  icone: { width: 41, height: 41, marginVertical: -6 },
  choses: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 4, rowGap: 9, paddingTop: 11 },
  chose: { minWidth: 116, minHeight: 36, maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 13, paddingLeft: 7, paddingRight: 8, backgroundColor: c.papier, boxShadow: `0px 3px 0px ${c.ombre}` },
  petite: { width: 28, height: 28 },
  mot: { flexShrink: 1, color: c.texte },
  garder: { marginTop: 2 },
  lien: { marginTop: 7 },
});
