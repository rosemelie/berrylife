import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { NUIT as NUIT_APPLI } from '../../nuit/couleurs';
import { useNuit } from '../../nuit/useNuit';
import Svg, { Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonSecondaire, LienDiscret } from '../boutons';
import { DICO } from './donneesDico';
import { Carte, Ligne } from './Elements';
import { joli, PageViolette } from './PageViolette';

/** Dico doux : cinq mots. D'abord la scène, le reste quand on le demande. */
export function Dico({ retour, aller }: { retour: () => void; aller: (page: string, params?: object) => void }) {
  const { text } = useBerryStyle();
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [plus, setPlus] = useState(false);
  return (
    <PageViolette titre="Dico doux" retour={retour}>
      <View style={styles.colonne}>
        {DICO.map(({ key, title, scene, pourquoi, geste, source, suite }) => {
          const ici = key === ouvert;
          const partie = (titre: string, texte: string) => (
            <View>
              <Text style={[text(14, berryFonts.titre), styles.idee]}>{titre}</Text>
              <Text style={[text(15, berryFonts.bouton), styles.texte]}>{joli(texte)}</Text>
            </View>
          );
          return (
            <React.Fragment key={key}>
              <Ligne texte={title} label={`${title}, ${ici ? 'ouvert' : 'fermé'}`} onPress={() => { setOuvert(ici ? null : key); setPlus(false); }} droite={<Chevron ouvert={ici} />} />
              {ici && (
                <Carte style={styles.carte}>
                  {partie('Ça te parle ?', scene)}
                  {!plus && <LienDiscret taille={15} label="Pourquoi ça arrive" onPress={() => setPlus(true)} />}
                  {plus && (
                    <>
                      {partie('Pourquoi', pourquoi)}
                      {partie('À essayer', geste)}
                      <BoutonSecondaire compact label={suite.label} onPress={() => aller(suite.page, suite.params)} />
                      <Text style={[text(12, berryFonts.bouton), styles.source]}>{joli(`D’après : ${source} Ce texte ne remplace pas l’avis d’un·e médecin.`)}</Text>
                    </>
                  )}
                </Carte>
              )}
            </React.Fragment>
          );
        })}
      </View>
    </PageViolette>
  );
}

const Chevron = ({ ouvert }: { ouvert: boolean }) => (
  <Svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke={useNuit() ? NUIT_APPLI.accent : '#B5367E'} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><Path d={ouvert ? 'M2.5 10.5L8 5L13.5 10.5' : 'M2.5 5.5L8 11L13.5 5.5'} /></Svg>
);

const styles = StyleSheet.create({
  colonne: { paddingHorizontal: 14, paddingTop: 12 },
  carte: { alignItems: 'stretch', gap: 10, marginTop: 2, marginBottom: 8 },
  texte: { color: c.texte },
  idee: { color: c.titre },
  source: { color: c.aide, textAlign: 'center' },
});
