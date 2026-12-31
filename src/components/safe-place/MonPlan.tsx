import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, Text, View } from '../../nuit/rn';
import { NUIT as NUIT_APPLI } from '../../nuit/couleurs';
import { useNuit } from '../../nuit/useNuit';
import Svg, { Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts } from '../../theme/berry';
import { ReponseSecondaire } from '../boutons';
import { imageNette } from '../boutons/imageNette';
import { VISUELS } from '../boutons/visuels';
import { URGENCY_LEVELS } from './donneesPlan';
import { BoutonAide, DessinIcone, Lien, Ligne } from './Elements';
import { NUIT, PageViolette } from './PageViolette';
import type { Aller, NomPartie } from './pages';
import { PARTIES } from './textes';
import { Plan } from './usePlanDeCrise';

const remplie = (plan: Plan, partie: NomPartie) => {
  if (partie === 'personnes' || partie === 'professionnels') return plan[partie].length > 0;
  const c = plan.cats[partie];
  return !!c && (c.selected.length > 0 || !!c.other.trim());
};

/** 2. Mon plan de crise. */
export function MonPlan({ plan, aller, retour }: { plan: Plan; aller: Aller; retour: () => void }) {
  const { text } = useBerryStyle();
  return (
    <PageViolette titre="Mon plan de crise" retour={retour}>
      <View style={styles.colonne}>
        <BoutonAide onPress={() => aller('aide')} />
        <Text style={[text(15.3, berryFonts.bouton), styles.question]}>Là, tout de suite, comment tu te sens ?</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="Là, tout de suite, comment tu te sens ?" style={styles.reponses}>
          {URGENCY_LEVELS.map(u => <ReponseSecondaire key={u.key} compact taille={14.8} label={u.label} selected={plan.urgency === u.key} onPress={() => plan.setUrgency(u.key)} style={styles.reponse} />)}
        </View>
        {plan.urgency === 'urgent' && <Lien label="C’est urgent, j’ai besoin d’aide maintenant" onPress={() => aller('aide')} style={styles.urgent} />}
        <View style={styles.lignes}>
          {PARTIES.map(({ id, nom, icone }) => {
            const faite = remplie(plan, id);
            return (
              <Ligne
                key={id} texte={nom} label={`${nom}, ${faite ? 'rempli' : 'à remplir'}`} onPress={() => aller(id)}
                gauche={<DessinIcone nom={icone} cote={36} />}
                droite={faite ? <Image source={imageNette(VISUELS.coche[0].source)} accessible={false} style={styles.coche} /> : <Plus />}
              />
            );
          })}
        </View>
        <Text style={[text(13.3, berryFonts.bouton), styles.note]}>Ce plan reste sur ton appareil.{'\n'}Il ne remplace pas un suivi professionnel.</Text>
        <Text style={[text(12, berryFonts.bouton), styles.relecture]}>Contenu de travail — à faire relire et valider par un professionnel de santé mentale qualifié avant toute mise en ligne publique.</Text>
      </View>
    </PageViolette>
  );
}

const Plus = () => <Svg width={12} height={12} viewBox="0 0 12 12" fill="none" stroke={useNuit() ? NUIT_APPLI.accent : '#B5367E'} strokeWidth={2.2} strokeLinecap="round"><Path d="M6 1.5V10.5M1.5 6H10.5" /></Svg>;

const styles = StyleSheet.create({
  colonne: { paddingHorizontal: 14, paddingTop: 11 },
  question: { color: NUIT.titre, textAlign: 'center', marginTop: 11 },
  reponses: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 5 },
  reponse: { flexGrow: 1, flexBasis: 100, maxWidth: 160, minWidth: 0, minHeight: 51, paddingHorizontal: 8, paddingTop: 7, paddingBottom: 12 },
  urgent: { marginTop: 4 },
  lignes: { marginTop: 18 },
  coche: { width: 23, height: 20 },
  note: { color: NUIT.titre, textAlign: 'center', marginTop: 11 },
  relecture: { color: NUIT.aide, textAlign: 'center', marginTop: 14, paddingHorizontal: 12 },
});
