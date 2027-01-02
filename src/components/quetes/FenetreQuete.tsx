import React, { useEffect, useState } from 'react';
import { BackHandler, ImageSourcePropType, StyleSheet } from 'react-native';
import { Image, Pressable, ScrollView, Text, TextInput, View } from '../../nuit/rn';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BONBON_WORDS } from '../../data/bonbonStades';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire, Echelle, LienDiscret } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { lavande, useMotBonbon } from './bonbons';
import { BoutonLavande } from './BoutonsLavande';
import { etapesDe } from '../../data/taches';
import { ChoixEcheance } from './Echeance';
import { PRIORITES } from './priorites';
import { CALME } from './dessins';
import { Genre, GENRES, Importance, SaisieQuete } from './types';

const ICONES_GENRE: Record<Genre, ImageSourcePropType> = {
  mission: require('../../../assets/pages/ic-loupe.webp'),
  routine: require('../../../assets/pages/ic-soleil.webp'),
  attaque: require('../../../assets/pages/ic-eclair.webp'),
  repos: require('../../../assets/pages/ic-lune.webp'),
};

interface Props {
  /** La quête à modifier. Sans elle : une nouvelle quête. */
  depart?: { nom: string; cout: number; gain: number; importance: Importance; genre: Genre; echeance: string; etapes?: string[] };
  coutDuJour: (cout: number) => number;
  gainDuJour: (gain: number) => number;
  onValider: (saisie: SaisieQuete) => void;
  onSupprimer?: () => void;
  onFermer: () => void;
}

/** Ajouter ou modifier une quête. Fenêtre du bas en Normal, page entière en Overstimulated. */
export function FenetreQuete({ depart, coutDuJour, gainDuJour, onValider, onSupprimer, onFermer }: Props) {
  const { calm, text } = useBerryStyle();
  const motBonbon = useMotBonbon();
  const mots = BONBON_WORDS[useStore(s => s.bonbonVocabulary)];
  const [saisie, setSaisie] = useState<SaisieQuete>({ nom: depart?.nom ?? '' });
  const [vise, setVise] = useState(false);
  const [vide, setVide] = useState(false);
  const [confirme, setConfirme] = useState(false);
  const genre = saisie.genre ?? depart?.genre ?? 'routine';
  // Le repos rend, les autres prennent : la même échelle, deux nombres gardés à part.
  const repos = genre === 'repos';
  const brut = repos ? saisie.gain ?? depart?.gain ?? 0 : saisie.cout ?? depart?.cout ?? 0;
  const montre = Math.max(0, Math.min(10, Math.round(brut)));
  const vrai = repos ? gainDuJour(brut) : coutDuJour(brut);
  const importance = saisie.importance ?? depart?.importance ?? 'neutre';
  const rang = PRIORITES.findIndex(p => p.id === importance);
  const priorite = PRIORITES[rang];
  const echeance = saisie.echeance ?? depart?.echeance ?? '';
  // Une mission montre tout de suite son découpage, proposé d'après son nom tant qu'on n'y a pas touché.
  const etapes = saisie.etapes ?? depart?.etapes ?? etapesDe(saisie.nom);
  const changerEtapes = (suite: string[]) => setSaisie(s => ({ ...s, etapes: suite }));
  const priorer = (i: number) => setSaisie(s => ({ ...s, importance: PRIORITES[Math.max(0, Math.min(2, i))].id }));

  useEffect(() => {
    if (!calm) return;
    const retour = BackHandler.addEventListener('hardwareBackPress', () => { onFermer(); return true; });
    return () => retour.remove();
  }, [calm, onFermer]);

  const valider = () => {
    const nom = saisie.nom.trim();
    if (!nom) return setVide(true);
    // Une quête de repos n'avait pas de coût : on garde celui qui est montré.
    const plusRepos = depart?.genre === 'repos' && !repos;
    onValider({ ...saisie, nom, ...(plusRepos && { cout: montre }), ...(saisie.etapes && { etapes: saisie.etapes.map(e => e.trim()).filter(Boolean) }) });
  };
  const titre = depart ? 'Modifier la quête' : 'Une nouvelle quête';
  const question = [text(16.5, berryFonts.bouton), styles.question];
  const section = [styles.section, calm && styles.sectionCalme];

  const contenu = (
    <>
      <View style={section}>
      {calm && <Text style={question}>C’est quoi ?</Text>}
      <TextInput
        accessibilityLabel="Nom de la quête"
        placeholder="ce que tu veux faire"
        placeholderTextColor={c.bloque}
        value={saisie.nom}
        onChangeText={nom => { setVide(false); setSaisie(s => ({ ...s, nom })); }}
        onFocus={() => setVise(true)}
        onBlur={() => setVise(false)}
        onSubmitEditing={valider}
        maxLength={60}
        returnKeyType="done"
        style={[
          text(17.5, berryFonts.bouton), styles.champ, calm && styles.champCalme, SANS_CONTOUR,
          vise && { borderColor: calm ? lavande.lien : c.titre },
        ]}
      />
      {vide && <Text accessibilityLiveRegion="polite" style={[text(15, berryFonts.bouton), { color: c.titre }]}>Écris d’abord un nom.</Text>}

      </View>

      <View style={section}>
        <Text style={question}>C’est quel genre de quête ?</Text>
        <View style={styles.ligne} accessibilityRole="radiogroup" accessibilityLabel="Genre de quête">
          {GENRES.map(g => {
            const coche = genre === g.id;
            const aide = g.id === 'repos' ? g.aide + mots.plural : g.aide;
            return (
              <Pressable key={g.id} accessibilityRole="radio" accessibilityLabel={`${g.label}, ${aide}`} accessibilityState={{ checked: coche }} aria-checked={coche} onPress={() => setSaisie(s => ({ ...s, genre: g.id }))} style={[styles.genre, coche && { borderColor: calm ? lavande.lien : c.titre, backgroundColor: calm ? lavande.fond : '#FFE3EA' }]}>
                <Image source={ICONES_GENRE[g.id]} accessible={false} resizeMode="contain" style={styles.icone} />
                <Text style={[text(16, berryFonts.bouton), styles.question, styles.centre]}>{g.label}</Text>
                <Text style={[text(13.5, berryFonts.bouton), styles.aide, styles.centre]}>{aide}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {genre === 'mission' && (
        <View style={section}>
          <Text style={question}>En petites étapes</Text>
          {etapes.map((etape, i) => (
            <View key={i} style={styles.etape}>
              <Text style={[text(16, berryFonts.bouton), styles.question]}>{i + 1}.</Text>
              <TextInput accessibilityLabel={`Étape ${i + 1}`} value={etape} onChangeText={v => changerEtapes(etapes.map((e, j) => (j === i ? v : e)))} maxLength={60} style={[text(15.5, berryFonts.bouton), styles.champEtape]} />
              <Pressable accessibilityRole="button" accessibilityLabel={`Retirer l’étape ${i + 1}`} onPress={() => changerEtapes(etapes.filter((_, j) => j !== i))} style={styles.retirer}>
                <Text style={[text(20, berryFonts.titre), { color: c.titre }]}>×</Text>
              </Pressable>
            </View>
          ))}
          <LienDiscret taille={15} label="Ajouter une étape" onPress={() => changerEtapes([...etapes, ''])} {...(calm && { vague: CALME.vague, couleur: lavande.lien })} />
        </View>
      )}

      <View style={section}>
      <Text style={question}>{repos ? 'Ça te rend combien d’énergie ?' : 'Ça demande combien d’énergie ?'}</Text>
      <Echelle
        key={repos ? 'gain' : 'cout'} valeur={montre} onChange={n => setSaisie(s => ({ ...s, [repos ? 'gain' : 'cout']: n }))}
        question={repos ? 'Énergie rendue' : 'Énergie demandée'} gauche="Rien" droite="Beaucoup"
      />
      {/* Le chiffre ne suffit pas quand la quête coûte plus de 10, pendant les règles, ou malade. */}
      {vrai !== montre && (
        <Text accessibilityLiveRegion="polite" style={[text(15, berryFonts.bouton), styles.question, styles.centre]}>
          Ça {repos ? 'rend' : 'prend'} {motBonbon(vrai)} aujourd’hui
        </Text>
      )}

      </View>

      <View style={[section, { backgroundColor: priorite.fond }]}>
        <Text style={question}>Quelle priorité ?</Text>
        <View style={styles.jauge} accessibilityRole="adjustable" accessibilityLabel="Priorité" accessibilityValue={{ text: priorite.label }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Moins pressé" onPress={() => priorer(rang - 1)} style={styles.signe}>
            <Text style={[text(26, berryFonts.titre), { color: priorite.couleur }]}>−</Text>
          </Pressable>
          {PRIORITES.map((p, i) => (
            <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={p.label} onPress={() => priorer(i)} style={styles.etoile}>
              <Text style={[styles.dessinEtoile, { color: priorite.couleur }]}>{i <= rang ? '★' : '☆'}</Text>
            </Pressable>
          ))}
          <Pressable accessibilityRole="button" accessibilityLabel="Plus pressé" onPress={() => priorer(rang + 1)} style={styles.signe}>
            <Text style={[text(26, berryFonts.titre), { color: priorite.couleur }]}>+</Text>
          </Pressable>
        </View>
        <Text style={[text(17, berryFonts.titre), styles.centre, { color: priorite.couleur }]}>{priorite.label}</Text>
      </View>

      <View style={section}>
        <Text style={question}>Pour quand ?</Text>
        <ChoixEcheance valeur={echeance} onChange={v => setSaisie(s => ({ ...s, echeance: v }))} />
      </View>

      {confirme ? (
        <View style={styles.confirme} accessibilityLiveRegion="polite">
          <Text style={[text(17, berryFonts.bouton), styles.question, styles.centre]}>Supprimer cette quête ?</Text>
          {calm ? (
            <>
              <BoutonLavande label="Oui, supprimer" onPress={onSupprimer!} style={styles.long} />
              <LienDiscret label="Non, la garder" onPress={() => setConfirme(false)} vague={CALME.vague} couleur={lavande.lien} />
            </>
          ) : (
            <View style={styles.ligne}>
              <BoutonPrincipal compact label="Oui, supprimer" onPress={onSupprimer!} style={styles.valider} />
              <BoutonSecondaire compact label="Non, la garder" onPress={() => setConfirme(false)} style={styles.valider} />
            </View>
          )}
        </View>
      ) : calm ? (
        <>
          <BoutonLavande label="Confirmer" onPress={valider} style={styles.long} />
          <View style={styles.liens}>
            <LienDiscret label="Annuler" onPress={onFermer} vague={CALME.vague} couleur={lavande.lien} />
            {onSupprimer && <LienDiscret label="Supprimer cette quête" onPress={() => setConfirme(true)} vague={CALME.vague} couleur={lavande.lien} />}
          </View>
        </>
      ) : (
        <>
          <View style={styles.ligne}>
            <BoutonPrincipal label="Confirmer" onPress={valider} style={styles.valider} />
            <BoutonSecondaire compact label="Annuler" onPress={onFermer} style={styles.annuler} />
          </View>
          {onSupprimer && <LienDiscret label="Supprimer cette quête" onPress={() => setConfirme(true)} />}
        </>
      )}
    </>
  );

  if (!calm) return <Fenetre enBas titre={titre} visible onFermer={onFermer}>{contenu}</Fenetre>;
  return (
    <SafeAreaView edges={['top']} style={styles.page} accessibilityViewIsModal>
      <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
        <Text accessibilityRole="header" style={[text(24, berryFonts.titre), styles.centre, { color: lavande.titre }]}>{titre}</Text>
        {contenu}
      </ScrollView>
    </SafeAreaView>
  );
}

const SANS_CONTOUR = { outlineStyle: 'none' } as object;

const styles = StyleSheet.create({
  page: { ...StyleSheet.absoluteFill, zIndex: 20, backgroundColor: lavande.fond },
  contenu: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 30, paddingTop: 26, paddingBottom: 40, gap: 12 },
  centre: { textAlign: 'center' },
  champ: {
    minHeight: 54, borderRadius: 18, borderWidth: 2, borderColor: c.ombre, backgroundColor: c.blanc,
    paddingHorizontal: 18, paddingVertical: 10, color: c.texte,
  },
  champCalme: { borderWidth: 3, borderColor: lavande.bord },
  question: { color: c.texte },
  ligne: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  section: { gap: 8, padding: 12, borderRadius: 18, borderWidth: 2, borderColor: '#F6C1D3', backgroundColor: c.blanc },
  sectionCalme: { borderColor: lavande.bord },
  genre: { flexGrow: 1, flexBasis: '45%', alignItems: 'center', gap: 2, paddingVertical: 10, paddingHorizontal: 6, borderRadius: 16, borderWidth: 3, borderColor: '#F3D3DE', backgroundColor: c.blanc },
  icone: { width: 40, height: 40 },
  etape: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  champEtape: { flex: 1, minHeight: 44, borderBottomWidth: 2, borderColor: '#EFB3CB', color: c.texte },
  retirer: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  jauge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  signe: { width: 48, height: 48, borderRadius: 24, backgroundColor: c.blanc, alignItems: 'center', justifyContent: 'center' },
  etoile: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  dessinEtoile: { fontSize: 40, lineHeight: 46 },
  aide: { color: c.bloque },
  valider: { flexGrow: 3, flexBasis: 150 },
  annuler: { flexGrow: 2, flexBasis: 110 },
  confirme: { gap: 8 },
  long: { marginTop: 22, marginHorizontal: 14 },
  liens: { marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-evenly', gap: 12 },
});
