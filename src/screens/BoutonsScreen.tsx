import React, { useState } from 'react';
import { Image, ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BoutonAjouter, BoutonDessin, BoutonPrincipal, BoutonRond, BoutonSecondaire, BulleCompagnon, COMPAGNONS_BULLE, CompagnonBulle,
  Etiquette, Fleche, LienDiscret, MessageCompagnon, MessageMoi, OngletsCarnet, Pastille, PetitMessage, ReponseImportante, ReponseSecondaire,
} from '../components/boutons';
import { PicnicBackground } from '../components/ui';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useStore } from '../store/useStore';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

const DESSINS: Record<CompagnonBulle, ImageSourcePropType> = {
  cherry: require('../../assets/dessins/pn-ch-a.webp'),
  berry: require('../../assets/dessins/pn-p-berry.webp'),
  memelou: require('../../assets/dessins/pn-p-memelou.webp'),
  malika: require('../../assets/dessins/pn-p-malika.webp'),
  mure: require('../../assets/dessins/pn-p-mure.webp'),
  aline: require('../../assets/dessins/pn-p-aline.webp'),
};
// Textes d'exemple : une phrase longue pour voir les bulles se suivre, puis deux messages.
const TEXTES: Record<CompagnonBulle, [string, string, string]> = {
  cherry: ['On commence par quoi ? Si c’est trop, on fait juste l’essentiel. Le reste attendra demain.', 'Coucou ! Ça va ?', 'On fait juste l’essentiel, alors.'],
  berry: ['Une chose à la fois. Laquelle ? Tu me dis, et je reste avec toi.', 'Bonjour. Comment tu vas ?', 'D’accord. Une seule chose, alors.'],
  memelou: ['On y va ensemble !! Et si c’est trop long, on fait une pause !!', 'Coucou toi !! Ça va ?', 'Pause d’abord !! Je reste là !!'],
  malika: ['on ira à ton rythme. rien ne presse, on peut aussi ne rien faire.', 'bonjour. comment tu te sens ?', 'alors on va tout doucement.'],
  mure: ['Ordre du jour : zéro stress. Point numéro deux : un grand verre d’eau.', 'Salut ! Quoi de neuf ?', 'Mission canapé acceptée.'],
  aline: ['On essaie un truc nouveau ? Un tout petit, juste pour voir.', 'Salut ! Alors, ce matin ?', 'Et si on testait plus court ?'],
};
const QUETES = [{ id: 'faire', label: 'À faire' }, { id: 'pause', label: 'En pause' }, { id: 'finies', label: 'Finies' }] as const;
const QUETE = { faire: 'Faire la vaisselle', pause: 'Répondre à un mail', finies: 'Se brosser les dents' };
const MODES = [{ id: 'normal', label: 'Normal' }, { id: 'calme', label: 'Overstimulated' }] as const;
const JOURS = ['Hier', 'Aujourd’hui', 'Demain'];
const rien = () => {};

function Partie({ numero, titre, note, children }: { numero: string; titre: string; note?: string; children: React.ReactNode }) {
  const { calm, text } = useBerryStyle();
  return (
    <View style={[styles.partie, !calm && styles.carte]}>
      <View style={styles.titre} accessibilityRole="header">
        <View style={styles.numero}><Text style={[text(16, berryFonts.titre), { color: c.titre }]}>{numero}</Text></View>
        <Text style={[text(17, berryFonts.titre), styles.texteTitre]}>{titre}</Text>
      </View>
      {children}
      {note && <Text style={[text(14.5, berryFonts.bouton), styles.note]}>{note}</Text>}
    </View>
  );
}

// Page de démonstration : les 15 types de boutons, dans les deux modes.
// Accessible uniquement depuis le menu QA (?qa=1).
export function BoutonsScreen() {
  const { calm, text } = useBerryStyle();
  const basculer = useStore(s => s.toggleOverstimulated);
  const [compagnon, setCompagnon] = useState<CompagnonBulle>('cherry');
  const [tour, setTour] = useState(0);
  const [importante, setImportante] = useState('Calme');
  const [energie, setEnergie] = useState('moyen');
  const [secondaire, setSecondaire] = useState('Calme');
  const [mots, setMots] = useState(['calme', 'en colère']);
  const [onglet, setOnglet] = useState<keyof typeof QUETE>('faire');
  const [pastille, setPastille] = useState<keyof typeof QUETE>('faire');
  const [jour, setJour] = useState(1);
  const [, premier, second] = TEXTES[compagnon];

  const fleches = (forme: 'ronde' | 'trait') => (
    <View style={[styles.fleches, forme === 'trait' && styles.fondUni]}>
      <Fleche sens="gauche" forme={forme} label="Jour d’avant" disabled={jour === 0} onPress={() => setJour(jour - 1)} />
      <Text style={[text(17.5, berryFonts.titre), styles.jour]}>{JOURS[jour]}</Text>
      <Fleche sens="droite" forme={forme} label="Jour d’après" disabled={jour === 2} onPress={() => setJour(jour + 1)} />
    </View>
  );

  return (
    <PicnicBackground>
      <SafeAreaView style={styles.plein} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.page}>
          <Text accessibilityRole="header" style={[text(27, berryFonts.titre), styles.grandTitre]}>Les boutons</Text>
          <Pastille
            label="Mode d’affichage"
            options={MODES}
            actif={calm ? 'calme' : 'normal'}
            onChange={id => { if ((id === 'calme') !== calm) basculer(); }}
          />

          <Partie numero="1" titre="Bouton principal"><BoutonPrincipal label="Suivant" onPress={rien} /></Partie>
          <Partie numero="2" titre="Bouton secondaire" note="Appuie : les deux deviennent framboise.">
            <BoutonSecondaire label="Retour" onPress={rien} />
            <View style={styles.rangee}>
              <BoutonSecondaire label="Retour" onPress={rien} style={styles.un} />
              <BoutonPrincipal label="Suivant" onPress={rien} style={styles.unEtDemi} />
            </View>
          </Partie>
          <Partie numero="3" titre="Bouton bloqué"><BoutonPrincipal label="Suivant" onPress={rien} disabled /></Partie>
          <Partie numero="4" titre="Réponse importante">
            <View style={styles.rangee}>
              {['Calme', 'À fond'].map(r => (
                <ReponseImportante key={r} label={r} selected={importante === r} onPress={() => setImportante(r)} style={styles.un} />
              ))}
            </View>
            <View style={styles.rangee}>
              {['un peu', 'moyen', 'beaucoup'].map((r, i) => (
                <ReponseImportante
                  key={r}
                  label={r}
                  selected={energie === r}
                  onPress={() => setEnergie(r)}
                  dessin={<Image source={require('../../assets/dessins/etoile-jaune.webp')} style={{ width: 24 + i * 7, height: 24 + i * 7 }} />}
                />
              ))}
            </View>
          </Partie>
          <Partie numero="5" titre="Réponse secondaire">
            <View style={styles.rangee}>
              {['Calme', 'À fond'].map(r => (
                <ReponseSecondaire key={r} label={r} selected={secondaire === r} onPress={() => setSecondaire(r)} style={styles.un} />
              ))}
            </View>
          </Partie>
          <Partie numero="6" titre="Petites étiquettes">
            <View style={styles.rangee}>
              {['fatigué·e', 'calme', 'triste', 'en colère'].map(m => (
                <Etiquette
                  key={m}
                  label={m}
                  selected={mots.includes(m)}
                  onPress={() => setMots(mots.includes(m) ? mots.filter(x => x !== m) : [...mots, m])}
                />
              ))}
            </View>
          </Partie>
          <Partie numero="7" titre="Onglets" note="Le carnet quand une page s’ouvre dessous, la pastille pour un petit choix.">
            <OngletsCarnet label="Mes quêtes" options={QUETES} actif={onglet} onChange={setOnglet}>
              <Text style={[text(16.5, berryFonts.bouton), { color: c.texte }]}>{QUETE[onglet]}</Text>
            </OngletsCarnet>
            <Pastille label="Mes quêtes" options={QUETES} actif={pastille} onChange={setPastille} />
          </Partie>
          <Partie numero="8" titre="Bouton avec un dessin">
            <BoutonDessin label="Cycle" dessin={require('../../assets/dessins/calend.webp')} onPress={rien} style={styles.centre} />
            <View style={styles.serre}>
              <BoutonDessin petit label="Cycle" dessin={require('../../assets/dessins/calend.webp')} onPress={rien} />
              <BoutonDessin petit label="Parcours" dessin={require('../../assets/dessins/papi.webp')} onPress={rien} />
            </View>
          </Partie>
          <Partie numero="9" titre="Ajouter quelque chose"><BoutonAjouter label="Une quête" onPress={rien} /></Partie>
          <Partie numero="10" titre="Boutons ronds">
            <View style={styles.rangee}>
              <BoutonRond icone="reglages" label="Réglages" onPress={rien} />
              <BoutonRond icone="pause" label="Pause" onPress={rien} />
              <BoutonRond icone="fermer" label="Fermer" onPress={rien} />
              <BoutonRond icone="envoyer" label="Envoyer" onPress={rien} />
            </View>
          </Partie>
          <Partie numero="11" titre="Flèches" note="La ronde sur un fond chargé, le trait sur un fond uni.">
            {fleches('ronde')}
            {fleches('trait')}
          </Partie>
          <Partie numero="12" titre="Quand un compagnon parle" note="Touche la bulle pour la suite.">
            <View style={styles.compagnons} accessibilityRole="radiogroup" accessibilityLabel="Quel compagnon">
              {(Object.keys(COMPAGNONS_BULLE) as CompagnonBulle[]).map(id => (
                <Pressable
                  key={id}
                  accessibilityRole="radio"
                  accessibilityLabel={COMPAGNONS_BULLE[id].nom}
                  aria-checked={id === compagnon}
                  onPress={() => { setCompagnon(id); setTour(0); }}
                  style={[styles.tete, id === compagnon && { borderColor: COMPAGNONS_BULLE[id].couleur, backgroundColor: c.papier }]}
                >
                  <Image source={DESSINS[id]} style={styles.teteImage} resizeMode="contain" accessible={false} />
                </Pressable>
              ))}
            </View>
            <BulleCompagnon key={tour} compagnon={compagnon} image={DESSINS[compagnon]} texte={TEXTES[compagnon][0]} onFini={() => setTour(tour + 1)} />
          </Partie>
          <Partie numero="13" titre="Messages" note="Le nom prend la couleur du compagnon choisi juste au-dessus.">
            <MessageCompagnon compagnon={compagnon} tete={DESSINS[compagnon]}>{premier}</MessageCompagnon>
            <MessageMoi>Un peu fatigué·e</MessageMoi>
            <MessageCompagnon compagnon={compagnon} tete={DESSINS[compagnon]}>{second}</MessageCompagnon>
          </Partie>
          <Partie numero="14" titre="Petit message" note="La coche quand c’est enregistré, le ruban pour une info.">
            <PetitMessage type="enregistre">Gardé dans ton carnet</PetitMessage>
            <PetitMessage type="info">Bientôt disponible</PetitMessage>
          </Partie>
          <Partie numero="15" titre="Lien discret"><LienDiscret label="Continuer sans compte" onPress={rien} /></Partie>
        </ScrollView>
      </SafeAreaView>
    </PicnicBackground>
  );
}

const styles = StyleSheet.create({
  plein: { flex: 1 },
  page: { width: '100%', maxWidth: 390, alignSelf: 'center', padding: 14, paddingBottom: 40, gap: 16 },
  grandTitre: { textAlign: 'center', color: c.titre },
  partie: { gap: 12 },
  carte: { backgroundColor: '#FFDCE6', borderRadius: 26, padding: 14, paddingBottom: 18, boxShadow: '0px 5px 0px #F4A3D2' },
  titre: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  numero: { minWidth: 32, minHeight: 32, paddingHorizontal: 7, borderRadius: 16, backgroundColor: c.papier, alignItems: 'center', justifyContent: 'center' },
  texteTitre: { flex: 1, color: '#6B2F42' },
  note: { textAlign: 'center', color: '#6B2F42' },
  rangee: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  serre: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  un: { flex: 1 },
  unEtDemi: { flex: 1.5 },
  centre: { alignSelf: 'center' },
  fleches: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 6 },
  fondUni: { backgroundColor: c.papier, borderRadius: 20 },
  jour: { color: c.titre },
  compagnons: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4 },
  tete: { width: 50, height: 52, borderRadius: 18, borderWidth: 3, borderColor: 'transparent', overflow: 'hidden', alignItems: 'center', paddingTop: 3 },
  teteImage: { width: 42, height: 60 },
});
