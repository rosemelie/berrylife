import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { NUIT as NUIT_APPLI } from '../../nuit/couleurs';
import { useNuit } from '../../nuit/useNuit';
import Svg, { Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { DICO } from './donneesDico';
import { Carte, Ligne } from './Elements';
import { joli, PageViolette } from './PageViolette';

/** Dico doux : cinq mots, expliqués simplement. */
export function Dico({ retour }: { retour: () => void }) {
  const { text } = useBerryStyle();
  const [ouvert, setOuvert] = useState<string | null>(null);
  return (
    <PageViolette titre="Dico doux" retour={retour}>
      <View style={styles.colonne}>
        {DICO.map(({ key, title, explain, tip }) => {
          const ici = key === ouvert;
          return (
            <React.Fragment key={key}>
              <Ligne texte={title} label={`${title}, ${ici ? 'ouvert' : 'fermé'}`} onPress={() => setOuvert(ici ? null : key)} droite={<Chevron ouvert={ici} />} />
              {ici && (
                <Carte style={styles.carte}>
                  <Text style={[text(15, berryFonts.bouton), styles.texte]}>{joli(explain)}</Text>
                  <Text style={[text(15, berryFonts.bouton), styles.idee]}>{joli(tip)}</Text>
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
});
