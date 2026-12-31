import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Pressable, ScrollView, Text, View } from '../../nuit/rn';
import { useNavigation } from '@react-navigation/native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire } from '../boutons';
import { BoutonLavande } from '../quetes/BoutonsLavande';
import { BocalMonde } from './Bocal';
import { Cadre, LARGEUR_MAX, useMesures, usePage, useRetour } from './Cadre';
import { boutonCalme, GabaritCalme, ListeCalme } from './Calme';
import { EtiquetteBlanche, EtiquetteRouge } from './Etiquettes';
import { Etoiles } from './Etoiles';
import { avancee, IdMonde, Monde, MONDES, RANGEES, trouverMonde, useMonde } from './exemples';
import { Nappe } from './Nappe';
import { EnTete } from './Tetes';

interface Page { entrer: (monde: IdMonde) => void; aide: () => void; montre: IdMonde; montrer: (monde: IdMonde) => void }

/** Écran 1. « Mes petits mondes » */
export function EcranMondes() {
  const nav = useNavigation() as any;
  const { calm } = useBerryStyle();
  const [montre, montrer] = useState<IdMonde>('energie');
  useRetour(() => nav.navigate('Jardin'));
  const page: Page = {
    montre, montrer,
    entrer: monde => { montrer(monde); nav.navigate('Monde', { monde }); },
    aide: () => nav.navigate('Safe Place', { initialTab: 'crise' }),
  };
  return <Cadre>{calm ? <Calme {...page} /> : <Normale {...page} />}</Cadre>;
}

function Normale({ entrer, aide }: Page) {
  const { bientot } = usePage();
  const { haut } = useMesures();
  return (
    <ScrollView style={styles.page} contentContainerStyle={{ paddingTop: haut, paddingBottom: 24 }}>
      <View style={styles.colonne}><EnTete titre="Mes petits mondes" /></View>
      <View style={styles.rangees}>
        {RANGEES.map(r => (
          <View key={r.nom} style={styles.colonne}>
            <Nappe haut={55} />
            <EtiquetteRouge titre style={styles.nomRangee}>{r.nom}</EtiquetteRouge>
            <View style={styles.bocaux}>{r.mondes.map(m => <BocalAOuvrir key={m.id} monde={m} onPress={() => entrer(m.id)} />)}</View>
          </View>
        ))}
      </View>
      <View style={[styles.colonne, styles.boutons]}>
        <BoutonPrincipal compact label="Mon plan de crise" onPress={aide} style={styles.crise} />
        <BoutonSecondaire compact label="Moi et…" onPress={bientot} style={styles.moi} />
      </View>
    </ScrollView>
  );
}

function BocalAOuvrir({ monde: brut, onPress }: { monde: Monde; onPress: () => void }) {
  const monde = useMonde(brut);
  const { text } = useBerryStyle();
  const { k } = useMesures();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${monde.nom}, ${avancee(monde)}`} onPress={onPress} style={({ pressed }) => [styles.bocal, pressed && styles.appuye]}>
      <BocalMonde monde={monde.id} largeur={105 * k} fini={monde.finies === monde.total} />
      <EtiquetteBlanche style={styles.etiquette}>
        <Text style={[text(13.5, berryFonts.bouton), styles.nom]}>{monde.nom}</Text>
        <Etoiles finies={monde.finies} total={monde.total} taille={13.2} />
      </EtiquetteBlanche>
    </Pressable>
  );
}

function Calme({ entrer, aide, montre, montrer }: Page) {
  const [liste, setListe] = useState(false);
  const monde = useMonde(trouverMonde(montre));
  if (liste) return <ListeCalme titre="Tous les mondes" lignes={MONDES} choisie={montre} choisir={m => montrer(m.id)} retour={() => setListe(false)} />;
  return (
    <GabaritCalme
      entete="Mes petits mondes" dessin={<BocalMonde monde={monde.id} largeur={206} />} bas={55}
      titre={monde.nom} phrase={avancee(monde)}
      liens={[
        { label: 'Un autre', onPress: () => montrer(MONDES[(MONDES.findIndex(m => m.id === monde.id) + 1) % MONDES.length].id) },
        { label: 'Tous les mondes', onPress: () => setListe(true) },
        { label: 'Mon plan de crise', onPress: aide },
      ]}
    >
      <BoutonLavande label="Entrer" onPress={() => entrer(monde.id)} style={boutonCalme} />
    </GabaritCalme>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFF1F3' },
  colonne: { width: '100%', maxWidth: LARGEUR_MAX, alignSelf: 'center' },
  rangees: { paddingTop: 9, gap: 6 },
  nomRangee: { alignSelf: 'flex-start', minWidth: 123, marginLeft: 20 },
  bocaux: { flexDirection: 'row', paddingHorizontal: 7.5 },
  bocal: { flex: 1, alignItems: 'center' },
  appuye: { opacity: 0.8 },
  etiquette: { alignSelf: 'stretch', marginHorizontal: 5.5, marginTop: -17, marginBottom: 3, minHeight: 39, flexGrow: 1 },
  nom: { textAlign: 'center', color: c.texte, lineHeight: undefined },
  boutons: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, paddingHorizontal: 12, paddingTop: 8 },
  crise: { flexGrow: 208, flexBasis: 190 },
  moi: { flexGrow: 152, flexBasis: 130 },
});
