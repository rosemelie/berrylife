import React from 'react';
import { StyleSheet } from 'react-native';
import { ScrollView, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts } from '../../theme/berry';
import { BoutonPrincipal, LienDiscret, ReponseSecondaire } from '../boutons';
import { BoutonImage } from '../boutons/BoutonImage';
import { DESSINS_ECHELLE } from '../boutons/dessinsEchelle';
import { lavande } from '../quetes/bonbons';
import { BoutonLavande } from '../quetes/BoutonsLavande';
import { BocalBonbons, ChoixBocal, couleursDuNiveau } from './Bocal';
import { useMesures, usePage } from './Cadre';
import { boutonCalme, GabaritCalme } from './Calme';
import { DECOR } from './dessins';
import { NIVEAUX } from './exemples';
import { Nappe } from './Nappe';
import { stylesExercice as s } from './styles';
import { TeteExercice } from './Tetes';

interface Props { niveau: number; setNiveau: (n: number) => void; suite: () => void; fermer: () => void }

/** Écran 4. Combien il en reste. */
export function MonBocal({ niveau, setNiveau, suite, fermer }: Props) {
  const { calm } = useBerryStyle();
  const { bientot } = usePage();
  const { k, haut } = useMesures();
  if (calm) {
    const n = NIVEAUX[niveau];
    return (
      <GabaritCalme
        fermer={fermer} bas={42} titre={'Il t’en reste combien\u00A0?'}
        dessin={<BocalBonbons largeur={212} couleurs={couleursDuNiveau(n.calme, true)} deborde={niveau === NIVEAUX.length - 1} />}
        liens={[{ label: 'Je ne sais pas', onPress: suite }, { label: 'Avec mes mots', onPress: bientot }]}
      >
        <MoinsPlusMot niveau={niveau} setNiveau={setNiveau} />
        <BoutonLavande label="Suite" onPress={suite} style={[boutonCalme, styles.suite]} />
      </GabaritCalme>
    );
  }
  return (
    <ScrollView style={s.page} contentContainerStyle={{ paddingTop: haut, paddingBottom: 30 }}>
      <View style={s.colonne}><TeteExercice avance={0.5} question={'Il en reste combien,\nlà, maintenant\u00A0?'} fermer={fermer} /></View>
      <View accessibilityRole="radiogroup" accessibilityLabel="Il en reste combien ?" style={styles.rangees}>
        {[0, 3].map(debut => (
          <View key={debut} style={[s.colonne, s.bocaux]}>
            <Nappe haut={56} />
            {NIVEAUX.slice(debut, debut + 3).map((n, i) => (
              <ChoixBocal key={n.nom} nom={n.nom} choisi={niveau === debut + i} onPress={() => setNiveau(debut + i)} style={s.bocal}>
                <BocalBonbons largeur={95.5 * k} couleurs={couleursDuNiveau(n.bonbons)} deborde={debut + i === NIVEAUX.length - 1} />
              </ChoixBocal>
            ))}
          </View>
        ))}
      </View>
      <View style={[s.colonne, s.reponses, styles.reponses]}>
        <ReponseSecondaire action taille={14} selected={false} label="Je ne sais pas" onPress={suite} style={s.reponse} />
        <ReponseSecondaire action taille={14} selected={false} label="Je le dessine" onPress={bientot} style={s.reponse} />
      </View>
      <LienDiscret taille={15} label="J’écris avec mes mots" onPress={bientot} vague={DECOR.vague} couleur="#6B1730" style={styles.lien} />
      <BoutonPrincipal taille={17} label="Suite" onPress={suite} style={s.principal} />
    </ScrollView>
  );
}

/** Le mot change, un pas à la fois. */
function MoinsPlusMot({ niveau, setNiveau }: Pick<Props, 'niveau' | 'setNiveau'>) {
  const { text } = useBerryStyle();
  const bouton = (sens: 'moins' | 'plus') => {
    const d = DESSINS_ECHELLE.overstimulated[sens];
    const bloque = sens === 'moins' ? niveau === 0 : niveau === NIVEAUX.length - 1;
    return <BoutonImage label={sens === 'moins' ? 'Moins' : 'Plus'} disabled={bloque} onPress={() => setNiveau(niveau + (sens === 'moins' ? -1 : 1))} visuels={bloque ? d.bloque : d.repos} visuelsAppuyes={d.appuye} style={styles.pas} />;
  };
  return (
    <View style={styles.moinsPlus}>
      {bouton('moins')}
      <Text accessibilityLiveRegion="polite" style={[text(21, berryFonts.titre), styles.mot]}>{NIVEAUX[niveau].nom}</Text>
      {bouton('plus')}
    </View>
  );
}

const styles = StyleSheet.create({
  rangees: { paddingTop: 20, gap: 29 },
  reponses: { paddingTop: 45 },
  lien: { marginTop: 8, marginBottom: 18 },
  suite: { marginTop: 22 },
  moinsPlus: { width: 309, maxWidth: '100%', marginTop: 14, flexDirection: 'row', alignItems: 'center' },
  pas: { width: 60, height: 64 },
  mot: { flex: 1, textAlign: 'center', color: lavande.bouton },
});
