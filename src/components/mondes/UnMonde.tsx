import { useTexteEnMots } from '../quetes/bonbons';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Pressable, ScrollView, Text, View } from '../../nuit/rn';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, PetitMessage } from '../boutons';
import { BoutonLavande } from '../quetes/BoutonsLavande';
import { BocalMonde } from './Bocal';
import { Cadre, LARGEUR_MAX, useGrandTexte, useMesures, useRetour } from './Cadre';
import { boutonCalme, GabaritCalme, ListeCalme } from './Calme';
import { CarteLecon } from './Carte';
import { EtiquetteRouge } from './Etiquettes';
import { Etoiles } from './Etoiles';
import { avancee, Lecon, LECONS, Monde, trouverMonde, useMonde } from './exemples';
import { useStore } from '../../store/useStore';
import { Nappe } from './Nappe';
import { Bulle, EnTete } from './Tetes';

const BIENTOT = 'Les leçons arrivent bientôt.';

interface Page { monde: Monde; lecons: Lecon[]; choisie?: Lecon; choisir: (lecon: Lecon) => void; commencer: () => void; retour: () => void }

/** Écran 2. Un monde et ses leçons. */
export function EcranMonde() {
  const nav = useNavigation() as any;
  const monde = useMonde(trouverMonde((useRoute().params as { monde?: string } | undefined)?.monde));
  const finies = useStore(s => s.lecons.finies);
  const { calm } = useBerryStyle();
  const [id, setId] = useState<string>();
  const lecons = LECONS[monde.id] ?? [];
  const retour = () => nav.navigate('Mondes');
  useRetour(retour);
  const page: Page = {
    monde, lecons, retour,
    // Au début, la première leçon pas encore finie.
    choisie: lecons.find(l => l.id === id) ?? lecons.find(l => !finies.includes(l.id)) ?? lecons[0],
    choisir: l => setId(l.id),
    // `essai` : l'exercice repart du début à chaque fois.
    commencer: () => nav.navigate('Exercice', { monde: monde.id, lecon: page.choisie?.id, essai: Date.now() }),
  };
  return <Cadre>{calm ? <Calme {...page} /> : <Normale {...page} />}</Cadre>;
}

function Normale({ monde, lecons, choisie, choisir, commencer, retour }: Page) {
  const dire = useTexteEnMots();
  const finies = useStore(s => s.lecons.finies);
  const { text } = useBerryStyle();
  const { k, l, haut } = useMesures();
  const parRangee = useGrandTexte() ? 2 : 3;
  const largeur = (l - 51 * k) / parRangee - (parRangee === 2 ? 10 : 0);
  const rangees = Array.from({ length: Math.ceil(lecons.length / parRangee) }, (_, i) => lecons.slice(i * parRangee, (i + 1) * parRangee));
  const texte = [text(14.5, berryFonts.bouton), styles.texte];
  return (
    <ScrollView style={styles.page} contentContainerStyle={{ paddingTop: haut, paddingBottom: 24 }}>
      <View style={styles.colonne}><EnTete titre={monde.nom} retour={retour} /></View>
      <View style={[styles.colonne, styles.monde]}>
        <Nappe haut={96} />
        <View style={{ marginLeft: 25 * k }}><BocalMonde monde={monde.id} largeur={158 * k} /></View>
        {lecons.length ? (
          <Bulle papier nom="Chérie" style={styles.bulle}>
            <Text style={texte}>{monde.finies ? `Tu as déjà fini ${monde.finies}\u00A0leçon${monde.finies > 1 ? 's' : ''}. Choisis la\u00A0suite\u00A0!` : 'Par où tu veux commencer\u00A0?'}</Text>
            <View accessible accessibilityLabel={avancee(monde)} style={styles.etoiles}><Etoiles finies={monde.finies} total={monde.total} taille={21} /></View>
          </Bulle>
        ) : (
          <View accessible accessibilityLabel={avancee(monde)} style={styles.etoilesSeules}><Etoiles finies={monde.finies} total={monde.total} taille={27} /></View>
        )}
      </View>
      {lecons.length ? (
        <>
          <View style={styles.colonne}><EtiquetteRouge titre style={styles.lecons}>Les leçons</EtiquetteRouge></View>
          <View accessibilityRole="radiogroup" accessibilityLabel="Les leçons" style={styles.rangees}>
            {rangees.map(r => (
              <View key={r[0].id} style={[styles.colonne, styles.rangee]}>
                <Nappe haut={82} />
                {r.map(lecon => {
                  const choisi = lecon === choisie;
                  const faite = finies.includes(lecon.id);
                  return (
                    <Pressable
                      key={lecon.id} accessibilityRole="radio" accessibilityLabel={`${dire(lecon.nom)}${faite ? ', finie' : ''}`}
                      accessibilityState={{ selected: choisi, checked: choisi }} aria-checked={choisi} onPress={() => choisir(lecon)}
                    >
                      <CarteLecon lecon={lecon} largeur={largeur} faite={faite} />
                      {choisi && <View style={styles.choisie} />}
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
          <View style={[styles.colonne, styles.bas]}><BoutonPrincipal taille={16.5} label={`Commencer «\u00A0${dire(choisie!.nom).replace(' ?', '\u00A0?')}\u00A0»`} onPress={commencer} /></View>
        </>
      ) : <PetitMessage type="info" style={styles.bientot}>{BIENTOT}</PetitMessage>}
    </ScrollView>
  );
}

function Calme({ monde, lecons, choisie, choisir, commencer, retour }: Page) {
  const [liste, setListe] = useState(false);
  if (!choisie) return <GabaritCalme entete={monde.nom} retour={retour} dessin={<BocalMonde monde={monde.id} largeur={206} />} bas={55} titre={monde.nom} phrase={BIENTOT} />;
  if (liste) return <ListeCalme titre="Toutes les leçons" lignes={lecons} choisie={choisie.id} choisir={choisir} retour={() => setListe(false)} />;
  const place = lecons.indexOf(choisie);
  return (
    <GabaritCalme
      entete={monde.nom} retour={retour} dessin={<CarteLecon lecon={choisie} largeur={175} texte={`Leçon ${place + 1}`} />} bas={67}
      titre={choisie.nom.replace(' ?', '\u00A0?')} phrase="Environ 2 minutes"
      liens={[
        { label: 'Une autre', onPress: () => choisir(lecons[(place + 1) % lecons.length]) },
        { label: 'Toutes les leçons', onPress: () => setListe(true) },
      ]}
    >
      <BoutonLavande label="Commencer" onPress={commencer} style={boutonCalme} />
    </GabaritCalme>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFF1F3' },
  colonne: { width: '100%', maxWidth: LARGEUR_MAX, alignSelf: 'center' },
  monde: { flexDirection: 'row', alignItems: 'flex-start', paddingTop: 14, paddingRight: 12, minHeight: 217 },
  bulle: { flex: 1, marginLeft: 12, marginTop: 17, minHeight: 149, paddingTop: 24, paddingHorizontal: 14, gap: 8 },
  texte: { textAlign: 'center', color: c.texte },
  etoiles: { maxWidth: '100%' },
  etoilesSeules: { flex: 1, alignSelf: 'center' },
  lecons: { alignSelf: 'flex-start', minWidth: 121, marginLeft: 20, marginTop: 2 },
  rangees: { paddingTop: 1, gap: 10 },
  rangee: { flexDirection: 'row', justifyContent: 'center', gap: 7 },
  choisie: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderWidth: 4, borderRadius: 13, borderColor: '#D70007', pointerEvents: 'none' },
  bas: { paddingHorizontal: 22, paddingTop: 14 },
  bientot: { marginTop: 24, marginHorizontal: 16 },
});
