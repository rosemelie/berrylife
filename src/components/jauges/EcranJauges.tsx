import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Text, View } from '../../nuit/rn';
import { useFocusEffect, useIsFocused, useNavigation } from '@react-navigation/native';
import Svg, { Ellipse } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { pointFait, useStore } from '../../store/useStore';
import { berryFonts } from '../../theme/berry';
import { imageNette } from '../boutons/imageNette';
import { Cadre, useMesures, useRetour } from '../mondes/Cadre';
import { boutonCalme, GabaritCalme } from '../mondes/Calme';
import { lavande } from '../quetes/bonbons';
import { BoutonLavande } from '../quetes/BoutonsLavande';
import { dessinsDe, JAUGES } from './dessins';
import { Jauge, TailleJauge, useCurseurCorps } from './Jauge';
import { AIDE } from './textes';
import { NomJauge, NOMS, useJauges } from './useJauges';

/** Plus grandes quand elles se règlent. Sur un petit écran, elles rétrécissent un peu. */
const tailleDe = (large: number): TailleJauge => {
  const k = Math.min(1, (large - 40) / 342);
  return { l: 342 * k, e: 1, curseur: { l: 40, h: 59, haut: -2 }, pansement: { l: 84 * k, h: 43.3 * k, pas: 88 * k } };
};

const TOUTES: NomJauge[] = ['tete', 'corps', 'douleur'];
/** Sur la nappe : le dessin, sa place, et son ombre (largeur, hauteur, distance sous le dessin). */
const SCENE = {
  tete: { l: 268, h: 268, bas: 52, ombre: { l: 140, h: 17, dessous: 3 } },
  corps: { l: 190, h: 271, bas: 47, ombre: { l: 120, h: 18, dessous: 2 } },
  douleur: { l: 200, h: 200, bas: 68, ombre: { l: 120, h: 18, dessous: 15 } },
};

/** Les jauges en Overstimulated, une seule à la fois. Ouverte depuis l'accueil. */
export function EcranJauges() {
  const nav = useNavigation() as any;
  const { calm, text } = useBerryStyle();
  const { l: large } = useMesures();
  const devant = useIsFocused();
  const { companion, separateGaugesEnabled } = useStore();
  const dejaFait = useStore(pointFait);
  const [nom, setNom] = useState<NomJauge>('tete');
  const reglable = tailleDe(large);
  const curseur = useCurseurCorps(reglable);
  const etat = useJauges(curseur.v)[nom];
  const accueil = () => nav.navigate('Accueil');
  useRetour(accueil);
  // En quittant la page, on repart de la tête.
  useFocusEffect(useCallback(() => setNom('tete'), []));
  // En Normal, les jauges sont déjà sur l'accueil.
  const ici = calm && separateGaugesEnabled;
  useEffect(() => { if (devant && !ici) accueil(); }, [devant, ici]);

  const dessins = dessinsDe(companion);
  const { l, h, bas, ombre } = SCENE[nom];
  const source = nom === 'corps' ? dessins.entier : imageNette(nom === 'tete' ? dessins.tete : JAUGES.douleur);
  return (
    <Cadre>
      <GabaritCalme
        entete="Mon énergie" retour={accueil} bas={bas} titre={NOMS[nom]} phrase={etat.valeur}
        dessin={(
          <View style={{ width: l, height: h }}>
            <Svg width={ombre.l} height={ombre.h} style={{ position: 'absolute', left: (l - ombre.l) / 2, bottom: -ombre.dessous }}>
              <Ellipse cx={ombre.l / 2} cy={ombre.h / 2} rx={ombre.l / 2} ry={ombre.h / 2} fill="#F0DEE6" />
            </Svg>
            <Image source={source} accessible={false} style={{ width: l, height: h }} />
          </View>
        )}
        liens={TOUTES.filter(n => n !== nom).map(n => ({ label: NOMS[n], onPress: () => setNom(n) }))}
      >
        <View style={[styles.jauge, nom !== 'tete' && styles.reglable]}>
          <Jauge etat={etat} taille={nom === 'tete' ? { ...reglable, l: 320 } : reglable} curseur={curseur} />
        </View>
        {nom === 'tete'
          ? <BoutonLavande label={dejaFait ? 'Refaire le questionnaire' : 'Faire le questionnaire'} onPress={() => nav.navigate('Quête', { refaire: true })} style={styles.bouton} />
          : <Text style={[text(15, berryFonts.bouton), styles.aide]}>{AIDE[nom]}</Text>}
      </GabaritCalme>
    </Cadre>
  );
}

const styles = StyleSheet.create({
  jauge: { minHeight: 60, marginTop: -6, justifyContent: 'center' },
  reglable: { marginTop: 6 },
  // La place du bouton : les liens restent où ils sont.
  aide: { minHeight: 64, paddingTop: 10, textAlign: 'center', color: lavande.doux },
  bouton: { ...boutonCalme, marginTop: 4, marginBottom: 6 },
});
