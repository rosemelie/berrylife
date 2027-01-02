import { useTexteEnMots } from '../quetes/bonbons';
import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, ScrollView, Text, View } from '../../nuit/rn';
import Svg, { Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, ReponseSecondaire } from '../boutons';
import { BoutonImage } from '../boutons/BoutonImage';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { VISUELS } from '../boutons/visuels';
import { lavande } from '../quetes/bonbons';
import { CALME } from '../quetes/dessins';
import { BocalBonbons, ChoixBocal } from './Bocal';
import { useMesures, usePage } from './Cadre';
import { GabaritCalme } from './Calme';
import { ICONES } from './dessins';
import { CHOSES, dansLeBocal, IdTri, Rangement, TRIS } from './exemples';
import { Nappe } from './Nappe';
import { stylesExercice as s } from './styles';
import { TeteExercice } from './Tetes';

interface Props {
  /** Le rang de la chose à ranger. */
  rang: number;
  rangement: Rangement;
  choix?: IdTri;
  choisir: (id: IdTri) => void;
  /** Sans bocal : « Je ne sais pas ». Passe à la suivante. */
  ranger: (id?: IdTri) => void;
  arreter: () => void;
  fermer: () => void;
}

/** Écran 5. Une chose à la fois, dans un des trois bocaux. */
export function Ranger({ rang, rangement, choix, choisir, ranger, arreter, fermer }: Props) {
  const dire = useTexteEnMots();
  const { text, calm } = useBerryStyle();
  const { bientot } = usePage();
  const { k, haut } = useMesures();
  const [papier, setPapier] = React.useState<Taille>();
  const chose = CHOSES[rang];
  const icone = imageNette(ICONES[chose.icone]);

  if (calm) {
    return (
      <GabaritCalme
        fermer={fermer} bas={98} titre={chose.nom} phrase={'Ça te fait quoi\u00A0?'} dessin={<Image source={icone} accessible={false} style={styles.grande} />}
        liens={[{ label: 'Je ne sais pas', onPress: () => ranger() }, { label: 'J’arrête là', onPress: arreter }]}
      >
        <View style={styles.reponsesCalmes}>
          {TRIS.map(t => (
            <BoutonImage key={t.id} label={t.reponse} onPress={() => ranger(t.id)} visuels={CALME.reponse} style={styles.reponseCalme}>
              <Text style={[text(17, berryFonts.bouton), styles.texteCalme]}>{t.reponse}</Text>
            </BoutonImage>
          ))}
        </View>
      </GabaritCalme>
    );
  }

  const n = Object.keys(rangement).length;
  return (
    <ScrollView style={s.page} contentContainerStyle={{ paddingTop: haut, paddingBottom: 22 }}>
      <View style={s.colonne}><TeteExercice avance={0.5 + (0.5 * rang) / CHOSES.length} question={'Tu le ranges\ndans quel bocal\u00A0?'} fermer={fermer} /></View>
      <Image source={icone} accessible={false} style={styles.icone} />
      <View style={styles.nomEtFleches}>
        <FlecheCourbe />
        <View onLayout={({ nativeEvent: { layout } }) => setPapier({ l: layout.width, h: layout.height })} style={styles.papier}>
          <FondImage visuels={VISUELS.papier} taille={papier} />
          <Text accessibilityLiveRegion="polite" style={[text(18, berryFonts.titre), styles.nom]}>{chose.nom}</Text>
        </View>
        <FlecheCourbe droite />
      </View>
      <View accessibilityRole="radiogroup" accessibilityLabel="Dans quel bocal ?" style={[s.colonne, s.bocaux, styles.bocaux]}>
        <Nappe haut={39} />
        {TRIS.map(t => {
          const dedans = dansLeBocal(rangement, t.id);
          return (
            <ChoixBocal key={t.id} nom={t.nom} icone={t.id} label={dire(`${t.nom}, ${dedans.length} bonbon${dedans.length > 1 ? 's' : ''}`)} choisi={choix === t.id} onPress={() => choisir(t.id)} style={s.bocal}>
              <BocalBonbons gros largeur={105.8 * k} couleurs={dedans.map(d => d.couleur)} />
            </ChoixBocal>
          );
        })}
      </View>
      <View style={[s.colonne, s.reponses, styles.reponses]}>
        <ReponseSecondaire action taille={14} selected={false} label="Je ne sais pas" onPress={() => ranger()} style={s.reponse} />
        <ReponseSecondaire action taille={14} selected={false} label="+ Autre chose" onPress={bientot} style={s.reponse} />
      </View>
      <BoutonPrincipal taille={17} label="Ranger" disabled={!choix} onPress={() => ranger(choix)} style={[s.principal, styles.ranger]} />
      <Text accessibilityLiveRegion="polite" style={[text(13.5, berryFonts.bouton), s.aide, styles.compte]}>
        {n} bonbon{n > 1 ? 's' : ''} rangé{n > 1 ? 's' : ''}, arrête-toi quand tu veux
      </Text>
    </ScrollView>
  );
}

const FlecheCourbe = ({ droite }: { droite?: boolean }) => (
  <Svg width={50} height={40} viewBox="0 0 50 40" fill="none" stroke="#E58BB0" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" style={[styles.fleche, droite && styles.miroir]}>
    <Path d="M47 3C29 4 15 15 11 34M2 24L11 34L22 27" />
  </Svg>
);

const styles = StyleSheet.create({
  grande: { width: 192, height: 192 },
  reponsesCalmes: { width: 296, maxWidth: '100%', marginTop: 12, gap: 10 },
  reponseCalme: { minHeight: 56, paddingHorizontal: 16, paddingTop: 7, paddingBottom: 12 },
  texteCalme: { textAlign: 'center', color: lavande.bouton },
  icone: { alignSelf: 'center', width: 141, height: 141, marginTop: 11 },
  nomEtFleches: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: -11, paddingHorizontal: 12 },
  papier: { flexShrink: 1, width: 202, minHeight: 44, paddingHorizontal: 14, paddingTop: 4, paddingBottom: 8, alignItems: 'center', justifyContent: 'center' },
  nom: { textAlign: 'center', color: c.titre },
  fleche: { marginTop: 20, marginHorizontal: 1 },
  miroir: { transform: [{ scaleX: -1 }] },
  bocaux: { marginTop: 32 },
  reponses: { paddingTop: 32 },
  ranger: { marginTop: 13 },
  compte: { marginTop: 16, paddingHorizontal: 16 },
});
