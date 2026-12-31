import React, { useEffect, useState } from 'react';
import { BackHandler, StyleSheet } from 'react-native';
import { ScrollView, Text, TextInput, View } from '../../nuit/rn';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BONBON_WORDS } from '../../data/bonbonStades';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire, Echelle, LienDiscret, ReponseSecondaire } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { lavande, useMotBonbon } from './bonbons';
import { BoutonLavande, ReponseLavande } from './BoutonsLavande';
import { CALME } from './dessins';
import { Genre, GENRES, Importance, SaisieQuete } from './types';

const IMPORTANCES: { id: Importance; label: string }[] = [
  { id: 'neutre', label: 'Tranquille' },
  { id: 'importante', label: 'Important' },
  { id: 'urgente', label: 'Urgent' },
];

interface Props {
  /** La quête à modifier. Sans elle : une nouvelle quête. */
  depart?: { nom: string; cout: number; gain: number; importance: Importance; genre: Genre };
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
  const dyslexie = useStore(s => s.dyslexiaFont);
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
    onValider({ ...saisie, nom, ...(plusRepos && { cout: montre }) });
  };
  const titre = depart ? 'Modifier la quête' : 'Une nouvelle quête';
  const Reponse = calm ? ReponseLavande : ReponseSecondaire;
  // Assez large pour que le mot le plus long ne soit jamais coupé.
  const largeur = (taille: number, lettres: number) => {
    const l = (text(taille).fontSize ?? taille) * lettres * (dyslexie ? 1.5 : 1);
    return { flexBasis: l, minWidth: l };
  };
  const question = [text(16.5, berryFonts.bouton), styles.question];

  const contenu = (
    <>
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

      <Text style={question}>C’est quel genre de quête ?</Text>
      <View style={styles.ligne} accessibilityRole="radiogroup" accessibilityLabel="Genre de quête">
        {GENRES.map(g => (
          <View key={g.id} style={styles.genre}>
            <Reponse compact label={g.label} selected={genre === g.id} onPress={() => setSaisie(s => ({ ...s, genre: g.id }))} style={styles.reponse} />
            <Text style={[text(14.5, berryFonts.bouton), styles.aide, styles.centre]}>{g.id === 'repos' ? g.aide + mots.plural : g.aide}</Text>
          </View>
        ))}
      </View>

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

      <Text style={question}>Quelle priorité ?</Text>
      <View style={styles.ligne} accessibilityRole="radiogroup" accessibilityLabel="Importance">
        {IMPORTANCES.map(i => (
          <Reponse key={i.id} compact label={i.label} selected={importance === i.id} onPress={() => setSaisie(s => ({ ...s, importance: i.id }))} style={[styles.reponse, largeur(16, dyslexie ? 7 : 5.9)]} />
        ))}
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
  reponse: { flexGrow: 1, paddingHorizontal: 4 },
  genre: { flexGrow: 1, flexBasis: '45%' },
  aide: { color: c.bloque },
  valider: { flexGrow: 3, flexBasis: 150 },
  annuler: { flexGrow: 2, flexBasis: 110 },
  confirme: { gap: 8 },
  long: { marginTop: 22, marginHorizontal: 14 },
  liens: { marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-evenly', gap: 12 },
});
