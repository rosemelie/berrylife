import { COULEURS, DESSINS_QUETES } from '../planning/commun';
import { CouleurQuete } from '../../store/useStore';
import { imageNette } from '../boutons/imageNette';
import { BONBONS as BONBONS_COULEUR } from './dessins';
import { Apparence, Moment } from '../../store/useStore';
import { ChoixMoment } from '../planning/commun';
import { FenetreApparence } from '../planning/FenetreApparence';
import React, { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, Text as TexteFixe } from 'react-native';
import { Image, Pressable, ScrollView, Text, TextInput, View } from '../../nuit/rn';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire, Echelle, LienDiscret } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { lavande, useMotBonbon } from './bonbons';
import { BoutonLavande } from './BoutonsLavande';
import { etapesDe } from '../../data/taches';
import { ChoixEcheance } from './Echeance';
import { CALME } from './dessins';
import { ChoixGenre, ChoixPriorite, NomQuete, Partie } from './Formulaire';
import { Genre, Importance, SaisieQuete } from './types';

interface Props {
  /** La quête à modifier. Sans elle : une nouvelle quête. */
  depart?: { nom: string; cout: number; gain: number; importance: Importance; genre: Genre; echeance: string; etapes?: string[]; moment?: Moment; heure?: string; apparence?: Apparence };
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
  const [saisie, setSaisie] = useState<SaisieQuete>({ nom: depart?.nom ?? '' });
  const [vide, setVide] = useState(false);
  const [confirme, setConfirme] = useState(false);
  const [habiller, setHabiller] = useState(false);
  const quand = saisie.quand ?? { moment: depart?.moment, heure: depart?.heure };
  const genre = saisie.genre ?? depart?.genre ?? 'routine';
  // Le repos rend, les autres prennent : la même échelle, deux nombres gardés à part.
  const repos = genre === 'repos';
  const brut = repos ? saisie.gain ?? depart?.gain ?? 0 : saisie.cout ?? depart?.cout ?? 0;
  const montre = Math.max(0, Math.min(10, Math.round(brut)));
  const vrai = repos ? gainDuJour(brut) : coutDuJour(brut);
  const importance = saisie.importance ?? depart?.importance ?? 'neutre';
  const echeance = saisie.echeance ?? depart?.echeance ?? '';
  // Une mission montre tout de suite son découpage, proposé d'après son nom tant qu'on n'y a pas touché.
  const etapes = saisie.etapes ?? depart?.etapes ?? etapesDe(saisie.nom);
  const changerEtapes = (suite: string[]) => setSaisie(s => ({ ...s, etapes: suite }));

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

  const contenu = (
    <>
      <Partie premiere>
        <NomQuete
          genre={genre} variation={repos ? vrai : -vrai} accessibilityLabel="Nom de la quête" placeholder="Ce que tu veux faire"
          apparence={saisie.apparence ?? depart?.apparence}
          value={saisie.nom} onChangeText={nom => { setVide(false); setSaisie(s => ({ ...s, nom })); }} onSubmitEditing={valider} maxLength={60}
        />
        {vide && <Text accessibilityLiveRegion="polite" style={[text(15, berryFonts.bouton), styles.centre, { color: c.titre }]}>Écris d’abord un nom.</Text>}
        <ChoixGenre genre={genre} onChange={g => setSaisie(s => ({ ...s, genre: g }))} />
        <Pressable accessibilityRole="button" accessibilityLabel="Son dessin, sa couleur" onPress={() => setHabiller(true)} style={styles.habiller}>
          <Image source={DESSINS_QUETES.creation.source} accessible={false} resizeMode="contain" style={styles.palette} />
          <View style={styles.habillerTexte}>
            <Text style={[text(16.5, berryFonts.titre), { color: calm ? lavande.titre : c.titre }]}>Son dessin, sa couleur</Text>
            <View style={styles.pastilles}>
              {(Object.keys(COULEURS) as CouleurQuete[]).map(k => <Image key={k} source={imageNette(BONBONS_COULEUR[k])} accessible={false} style={styles.pastille} />)}
            </View>
          </View>
          <Text style={[text(28, berryFonts.titre), { color: calm ? lavande.titre : c.titre }]}>›</Text>
        </Pressable>
        {habiller && <FenetreApparence depart={saisie.apparence ?? depart?.apparence ?? {}} onChoisir={apparence => setSaisie(s => ({ ...s, apparence }))} onFermer={() => setHabiller(false)} />}
      </Partie>

      {genre === 'mission' && (
        <Partie titre="En petites étapes">
          {etapes.map((etape, i) => (
            <View key={i} style={styles.etape}>
              <View style={styles.numero}><TexteFixe style={[text(15, berryFonts.titre), { color: c.texte }]}>{i + 1}</TexteFixe></View>
              <TextInput accessibilityLabel={`Étape ${i + 1}`} value={etape} onChangeText={v => changerEtapes(etapes.map((e, j) => (j === i ? v : e)))} maxLength={60} style={[text(16, berryFonts.bouton), styles.champEtape]} />
              <Pressable accessibilityRole="button" accessibilityLabel={`Retirer l’étape ${i + 1}`} onPress={() => changerEtapes(etapes.filter((_, j) => j !== i))} style={styles.retirer}>
                <Text style={[text(22, berryFonts.titre), { color: c.titre }]}>×</Text>
              </Pressable>
            </View>
          ))}
          <LienDiscret taille={15} label="Ajouter une étape" onPress={() => changerEtapes([...etapes, ''])} {...(calm && { vague: CALME.vague, couleur: lavande.lien })} />
        </Partie>
      )}

      <Partie titre={repos ? 'Ça te rend combien d’énergie ?' : 'Ça te prend combien d’énergie ?'}>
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
      </Partie>

      <Partie titre="C’est pressé ?">
        <ChoixPriorite importance={importance} onChange={i => setSaisie(s => ({ ...s, importance: i }))} />
      </Partie>

      <Partie titre="C’est pour quand ?">
        <ChoixEcheance valeur={echeance} onChange={v => setSaisie(s => ({ ...s, echeance: v }))} />
      </Partie>

      <Partie titre="À quel moment ?">
        <ChoixMoment {...quand} onChange={(moment, heure) => setSaisie(s => ({ ...s, quand: { moment, heure } }))} />
      </Partie>
    </>
  );
  const pied = (
    <>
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

  if (!calm) return <Fenetre enBas titre={titre} visible onFermer={onFermer} pied={pied}>{contenu}</Fenetre>;
  return (
    <SafeAreaView edges={['top']} style={styles.page} accessibilityViewIsModal>
      <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
        <Text accessibilityRole="header" style={[text(24, berryFonts.titre), styles.centre, { color: lavande.titre }]}>{titre}</Text>
        {contenu}
        {pied}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  habiller: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4, paddingHorizontal: 6, minHeight: 60 },
  habillerTexte: { flex: 1, gap: 4 },
  palette: { width: 48, height: 48 },
  pastilles: { flexDirection: 'row', gap: 5 },
  pastille: { width: 22, height: 22 },
  page: { ...StyleSheet.absoluteFill, zIndex: 20, backgroundColor: lavande.fond },
  contenu: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 30, paddingTop: 26, paddingBottom: 40, gap: 12 },
  centre: { textAlign: 'center' },
  question: { color: c.texte },
  ligne: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  etape: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  champEtape: { flex: 1, minHeight: 44, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: '#EFB3CB', color: c.texte },
  numero: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#FBDD82', alignItems: 'center', justifyContent: 'center' },
  retirer: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  valider: { flexGrow: 3, flexBasis: 150 },
  annuler: { flexGrow: 2, flexBasis: 110 },
  confirme: { gap: 8 },
  long: { marginTop: 22, marginHorizontal: 14 },
  liens: { marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-evenly', gap: 12 },
});
