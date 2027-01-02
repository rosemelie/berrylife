import { GUIDE } from '../i18n/guide';
import React, { useEffect, useState } from 'react';
import { Alert, Linking, Platform, Share, StyleSheet } from 'react-native';
import { Image, Pressable, ScrollView, Text, TextInput, View } from '../nuit/rn';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonRond, BoutonSecondaire, MoinsPlus, ReponseSecondaire } from '../components/boutons';
import { FenetreLangue } from '../components/entree';
import { Pause } from '../components/entree/Pause';
import { Ligne } from '../components/entree/FenetreReglages';
import { FenetreCgu } from '../components/parcours/Accord';
import { ChampTexte, SANS_CONTOUR, useGrandesLettres } from '../components/parcours/Champs';
import { Bande, TeteSeule, DESSINS_CONFORT } from '../components/parcours/Confort';
import { LAINE, LigneDeFil } from '../components/parcours/Fil';
import { Compagnon3D } from '../components/Compagnon3D';
import { COMPANIONS } from '../data/companions';
import { DESSINS_COMPAGNONS } from '../data/dessinsCompagnons';
import type { Confort } from '../data/questionnaire';
import { changerMode } from '../components/VoileMode';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { Passage } from '../components/Passage';
import { PhotoProfil } from '../components/PhotoProfil';
import { mettreAJour, versionPubliee } from '../web/miseAJour';
import { remettreDonnees } from '../web/donnees';
import { oublierRappels, reglerRappels, rappelsBranches, Resultat } from '../web/rappels';
import { BONBONS } from '../components/quetes/dessins';
import { CompanionKey, useStore } from '../store/useStore';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

const NAPPE = require('../../assets/dessins/pn-nappe.webp');
const FRAISETTE = require('../../assets/pages/fraisette.webp');
const TAILLES = ['S', 'M', 'L', 'XL'] as const;
const BOCAUX = ['Petit', 'Moyen', 'Grand'];
const COMPAGNONS: CompanionKey[] = ['cherry', 'memelou', 'berry', 'mure', 'malika', 'olive', 'aline', 'aki'];
const SOUCIS: Record<Exclude<Resultat, 'ok'>, string> = {
  refuse: 'Les notifications sont bloquées. Tu peux les autoriser dans les réglages de ton navigateur.',
  impossible: 'Cet appareil ne sait pas recevoir les rappels ici. Sur iPhone ou iPad, ajoute Berry Life à l’écran d’accueil et ouvre-la depuis là.',
  pasPret: 'Les rappels ne sont pas encore branchés. Réessaie plus tard.',
  erreur: 'Ça n’a pas marché. Vérifie ta connexion et réessaie.',
};
const MAJ = { aJour: 'Tu as déjà la dernière version.', recharge: 'Une nouvelle version arrive…', erreur: 'Ça n’a pas marché. Vérifie ta connexion et réessaie.' };
const LANGUES = { fr: 'Français', en: 'English', es: 'Español' };

type Page = 'affichage' | 'lecture' | 'rappels' | 'quotidien' | 'compagnon' | 'compte';
const PAGES: { cle: Page; titre: string; aide: string; bande: Confort; dessin: keyof typeof DESSINS_CONFORT }[] = [
  { cle: 'affichage', titre: 'Affichage', aide: 'le calme, les animations, la langue', bande: 'lune', dessin: 'lune' },
  { cle: 'lecture', titre: 'Lecture et confort', aide: 'le texte, la police, les vibrations', bande: 'livre', dessin: 'livre' },
  { cle: 'rappels', titre: 'Rappels', aide: 'le matin, le soir, ou jamais', bande: 'cloche', dessin: 'cloche' },
  { cle: 'quotidien', titre: 'Mon quotidien', aide: 'l’énergie, le suivi', bande: 'coeurs', dessin: 'coeurs' },
  { cle: 'compagnon', titre: 'Mon compagnon', aide: '', bande: 'escargot', dessin: 'coeurs' },
  { cle: 'compte', titre: 'Compte et données', aide: 'ton profil, ta vie privée', bande: 'tel', dessin: 'cadenas' },
];

/** Alert ne fait rien dans un navigateur, et window.confirm n'existe pas sur téléphone. */
function confirmer(titre: string, message: string, oui: string, faire: () => void) {
  if (Platform.OS === 'web') { if (window.confirm(message ? `${titre}\n\n${message}` : titre)) faire(); return; }
  Alert.alert(titre, message, [{ text: 'Annuler', style: 'cancel' }, { text: oui, style: 'destructive', onPress: faire }]);
}

/** Toutes les données de l'application, dans un fichier lisible. Sur téléphone, on choisit où l'envoyer. */
const ADRESSE = 'berrylife.service@gmail.com';
/** Ouvre un message déjà adressé. Dans la même page : un nouvel onglet resterait blanc sur l'écran d'accueil d'un iPad. */
function ecrire() {
  const lien = `mailto:${ADRESSE}?subject=${encodeURIComponent('Berry Life')}`;
  if (Platform.OS === 'web') window.location.href = lien; else Linking.openURL(lien).catch(() => {});
}

async function exporter() {
  const donnees = JSON.stringify(Object.fromEntries(Object.entries(useStore.getState()).filter(([, v]) => typeof v !== 'function')), null, 2);
  if (Platform.OS !== 'web') { await Share.share({ message: donnees }).catch(() => {}); return; }
  const adresse = URL.createObjectURL(new Blob([donnees], { type: 'application/json' }));
  const lien = document.createElement('a');
  lien.href = adresse;
  lien.download = 'berry-life-mes-donnees.json';
  lien.click();
  setTimeout(() => URL.revokeObjectURL(adresse), 1000);
}

function Carte({ titre, children }: { titre?: string; children: React.ReactNode }) {
  const { calm, text } = useBerryStyle();
  return (
    <View style={[styles.carte, calm && styles.carteCalme]}>
      {!!titre && <Text accessibilityRole="header" style={[text(20, berryFonts.titre), styles.titreCarte]}>{titre}</Text>}
      {children}
    </View>
  );
}

function Note({ children }: { children: string }) {
  const { text } = useBerryStyle();
  return <Text style={[text(15, berryFonts.bouton), styles.note]}>{children}</Text>;
}

/** Un réglage avec son nom, et de quoi le changer en dessous. */
function Bloc({ titre, aide, children }: { titre: string; aide?: string; children: React.ReactNode }) {
  const { text } = useBerryStyle();
  return (
    <View style={styles.bloc}>
      <Text style={[text(17, berryFonts.bouton), styles.encre, styles.centre]}>{titre}</Text>
      {!!aide && <Note>{aide}</Note>}
      {children}
    </View>
  );
}

/** Une ligne qui ouvre une autre page. */
function Ouvrir({ label, aide, onPress }: { label: string; aide?: string; onPress: () => void }) {
  const { text } = useBerryStyle();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={aide ? `${label}. ${aide}` : label} onPress={onPress} style={({ pressed }) => [styles.ouvrir, pressed && styles.appui]}>
      <View style={styles.textes}>
        <Text style={[text(17, berryFonts.bouton), styles.encre]}>{label}</Text>
        {!!aide && <Text style={[text(14, berryFonts.bouton), styles.aide]}>{aide}</Text>}
      </View>
      <Text style={[text(24, berryFonts.titre), styles.chevron]}>›</Text>
    </Pressable>
  );
}

export function SettingsScreen() {
  const store = useStore();
  const guide = GUIDE[store.appLanguage] ?? GUIDE.fr;
  const { calm, text } = useBerryStyle();
  const grandes = useGrandesLettres();
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState<Page | null>(null);
  const [fenetre, setFenetre] = useState<'pause' | 'langue' | 'cgu' | null>(null);
  const [nom, setNom] = useState(store.userName);
  const [mot, setMot] = useState('');
  const [branches, setBranches] = useState(false);
  const [souci, setSouci] = useState('');
  const [maj, setMaj] = useState('');
  const [remise, setRemise] = useState(false);
  useEffect(() => { rappelsBranches().then(setBranches); }, []);

  const vibrer = () => { if (store.hapticFeedback && Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); };
  const avec = (faire: () => void) => () => { vibrer(); faire(); };
  const interrupteur = (cle: Parameters<typeof store.toggle>[0], label: string, aide?: string) =>
    <Ligne label={label} aide={aide} actif={!!(store as any)[cle]} onChange={avec(() => store.toggle(cle))} />;
  /** Un rappel n'est allumé que si cet appareil peut vraiment le recevoir. */
  const rappel = (cle: 'notifMatin' | 'notifSoir', label: string, aide: string) => {
    const actif = branches && store[cle];
    const changer = async () => {
      // Au premier allumage, on ne branche que le rappel touché.
      const voulu = { notifMatin: branches && store.notifMatin, notifSoir: branches && store.notifSoir, [cle]: !actif };
      setSouci('');
      const resultat = await reglerRappels(voulu.notifMatin, voulu.notifSoir);
      if (resultat !== 'ok') { setSouci(SOUCIS[resultat]); return; }
      (['notifMatin', 'notifSoir'] as const).forEach(k => { if (useStore.getState()[k] !== voulu[k]) store.toggle(k); });
      setBranches(voulu.notifMatin || voulu.notifSoir);
    };
    return <Ligne label={label} aide={aide} actif={actif} onChange={avec(changer)} />;
  };
  const heure = `${String(store.bonbonResetHour).padStart(2, '0')}:00`;
  const unite = store.bonbonVocabulary === 'etoiles' ? 'étoiles' : 'bonbons';
  // Sans choix encore fait : le bocal dont le nombre est le plus proche.
  const ecarts = store.taillesBocaux.map(t => Math.abs(t - store.bonbonsReference));
  const bocal = store.bocalChoisi >= 0 ? store.bocalChoisi : ecarts.indexOf(Math.min(...ecarts));
  const compagnon = DESSINS_COMPAGNONS[store.companion];
  const ajouterMot = () => { if (mot.trim()) { vibrer(); store.addAvoidWord(mot); setMot(''); } };
  const garderNom = () => { if (nom.trim()) store.setUserName(nom.trim()); else setNom(store.userName); };

  const menu = PAGES.map(p => ({ ...p, tete: p.cle === 'compagnon' && !!compagnon.corps, aide: p.cle === 'compagnon' ? `${compagnon.nom} est avec toi` : p.aide, dessin: p.cle === 'compagnon' && compagnon.corps ? compagnon.corps : DESSINS_CONFORT[p.dessin] }));

  const contenu: Record<Page, () => React.ReactNode> = {
    affichage: () => (
      <Carte>
        <Ligne label="Overstimulated" aide="Moins de décor, moins de couleurs, moins de bruit." actif={store.overstimulatedMode} onChange={avec(changerMode)} />
        <Ligne label="Mode sombre" aide="Reposant pour les yeux." actif={store.darkMode} onChange={avec(store.toggleDarkMode)} />
        {interrupteur('reduceAnimations', 'Sans animation', 'Les images bougent moins.')}
        <Ouvrir label="Langue" aide={LANGUES[store.appLanguage] ?? LANGUES.fr} onPress={() => setFenetre('langue')} />
      </Carte>
    ),
    lecture: () => (
      <Carte>
        <Bloc titre="Taille du texte">
          <MoinsPlus nom="Taille du texte" valeur={TAILLES.indexOf(store.textSize)} min={0} max={TAILLES.length - 1} affichage={store.textSize} onChange={i => { vibrer(); store.setTextSize(TAILLES[i]); }} />
        </Bloc>
        <Ligne label="Police pour la dyslexie" aide="Aujourd’hui, je fais une chose à la fois." actif={store.dyslexiaFont} onChange={avec(store.toggleDyslexia)} />
        {interrupteur('letterSpacing', 'Lettres plus espacées')}
        {interrupteur('hapticFeedback', 'Petites vibrations', 'Quand tu touches l’écran.')}
      </Carte>
    ),
    rappels: () => (
      <Carte>
        {rappel('notifMatin', 'Le matin', 'Vers 8 h, pour préparer ta journée.')}
        {rappel('notifSoir', 'Le soir', 'Vers 21 h, pour faire le point.')}
        {!!souci && <Note>{souci}</Note>}
        <Note>Pour sonner, on garde une adresse de notification et les heures choisies. Rien d’autre.</Note>
        <Note>Un rappel passé, ce n’est pas grave. On ne compte rien.</Note>
      </Carte>
    ),
    quotidien: () => (
      <>
        <Carte titre="Mon énergie">
          {!store.tcaModeDepuis && <Bloc titre="Je compte en…" aide="C’est l’idée des « cuillères » : chaque chose prend un peu d’énergie, et on n’en a pas à l’infini. Ici, chaque bonbon ou étoile est une petite part de ton énergie.">
            <View accessibilityRole="radiogroup" accessibilityLabel="Je compte en" style={styles.choix}>
              {([['bonbons', 'Bonbons', BONBONS.rose], ['etoiles', 'Étoiles', BONBONS.jaune]] as const).map(([cle, label, image]) => {
                const coche = store.bonbonVocabulary === cle;
                return (
                  <Pressable key={cle} accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: coche }} aria-checked={coche} onPress={avec(() => store.setBonbonVocabulary(cle))} style={[styles.unite, coche && styles.uniteChoisie]}>
                    <View style={styles.dessinsUnite}>{cle === 'bonbons'
                      ? [BONBONS.rose, BONBONS.bleu, BONBONS.jaune].map((b, i) => <Image key={i} source={b} accessible={false} style={styles.dessinUnite} />)
                      : [0, 1, 2].map(i => <Text key={i} style={styles.etoile}>★</Text>)}</View>
                    <Text style={[text(17, berryFonts.bouton), { color: coche ? c.titre : c.texte }]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Bloc>}
          <Bloc titre="Taille du bocal" aide={`Ton énergie d’une journée ordinaire : ${store.bonbonsReference} ${unite}. Chaque quête en prend, le repos en rend. Souvent vite à plat ? Choisis Petit. Le matin, tes ressentis peuvent le rétrécir ou l’agrandir pour la journée.`}>
            <View accessibilityRole="radiogroup" accessibilityLabel="Taille du bocal" style={styles.choix}>
              {BOCAUX.map((label, i) => <ReponseSecondaire key={label} compact label={label} selected={bocal === i} onPress={avec(() => store.reglerBocal(i))} style={styles.unChoix} />)}
            </View>
            <MoinsPlus nom="Taille du bocal" valeur={store.bonbonsReference} min={1} onChange={v => { vibrer(); store.reglerBocal(bocal, v); }} />
          </Bloc>
          <Bloc titre="Le bocal se remplit à" aide="Chaque jour.">
            <MoinsPlus nom="Heure où le bocal se remplit" valeur={store.bonbonResetHour} min={0} max={8} affichage={heure} onChange={v => { vibrer(); store.setBonbonResetHour(v); }} />
          </Bloc>
          {interrupteur('separateGaugesEnabled', 'Tête et corps séparés', 'Des jauges à part pour la tête, le corps et la douleur.')}
          {interrupteur('morningQuiz', 'Le point du matin', 'Des questions sur ta nuit et ton ressenti, avant tes quêtes. Éteint : ton bocal garde sa taille habituelle.')}
          {interrupteur('alertAt75', 'Me dire de lever le pied', 'Quand j’ai utilisé 75 % de mon énergie.')}
          {interrupteur('hideIfLow', 'Cacher mon bocal s’il est bas', 'Sous 25 %, un mot doux le remplace.')}
        </Carte>
        <Carte titre="Sujets sensibles">
          <Ligne label="Cacher la nourriture" aide="Des mots à la place des aliments, des étoiles à la place des bonbons." actif={!!store.tcaModeDepuis} onChange={avec(store.tcaModeDepuis ? store.desactiverModeTca : store.activerModeTca)} />
        </Carte>
        <Carte titre="Mon suivi">
          {interrupteur('tracksPeriods', 'J’ai des menstruations', 'Pour adapter tes questions du matin.')}
          {interrupteur('pageCycle', 'Mon cycle', 'Un calendrier dans ton Journal.')}
          {interrupteur('pageGenre', 'Mon parcours de genre', 'Une page dans ton Journal.')}
        </Carte>
      </>
    ),
    compagnon: () => {
      const libre = store.canChangeCompanion();
      return (
        <>
          <Carte>
            <View accessibilityRole="radiogroup" accessibilityLabel="Mon compagnon" style={styles.compagnons}>
              {COMPAGNONS.map(cle => {
                const { nom: sonNom, corps } = DESSINS_COMPAGNONS[cle];
                const choisi = store.companion === cle;
                const bloque = !libre && !choisi;
                return (
                  <Pressable
                    key={cle} accessibilityRole="radio" accessibilityLabel={`${sonNom}. ${COMPANIONS[cle].perso}`} accessibilityState={{ checked: choisi, disabled: bloque }} aria-checked={choisi}
                    disabled={bloque} onPress={avec(() => { if (!choisi) store.setCompanion(cle); })} style={({ pressed }) => [styles.compagnon, grandes && styles.compagnonLarge, choisi && styles.compagnonChoisi, (pressed || bloque) && styles.attenue]}
                  >
                    <View style={styles.portrait}>
                      {corps ? <Image source={corps} accessible={false} resizeMode="contain" style={styles.plein} /> : <Text style={[text(13, berryFonts.bouton), styles.note]}>dessin à venir</Text>}
                    </View>
                    <Text style={[text(17, berryFonts.bouton), styles.centre, { color: choisi ? c.titre : c.texte }]}>{sonNom}</Text>
                    <Text style={[text(13, berryFonts.bouton), styles.centre, { color: c.secondaire }]}>{COMPANIONS[cle].perso}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Compagnon3D key={store.companion} cle={store.companion} />
            <Note>{libre ? 'Tu pourras changer une fois par jour.' : 'Tu as déjà changé aujourd’hui. Reviens demain !'}</Note>
            <Note>Ton compagnon est une IA, il peut se tromper.</Note>
          </Carte>
          <Carte titre="Les mots à éviter">
            <Note>Ton compagnon n’utilisera pas ces mots.</Note>
            <View style={styles.ajout}>
              <TextInput
                value={mot} onChangeText={setMot} onSubmitEditing={ajouterMot} returnKeyType="done" maxLength={40} accessibilityLabel="Un mot à éviter" placeholder="Un mot…" placeholderTextColor={c.bloque}
                style={styles.saisie}
              />
              <BoutonSecondaire compact label="Ajouter" onPress={ajouterMot} />
            </View>
            {store.avoidWords.length > 0 && (
              <View style={styles.choix}>
                {store.avoidWords.map(m => (
                  <Pressable key={m} accessibilityRole="button" accessibilityLabel={`Retirer « ${m} »`} onPress={avec(() => store.removeAvoidWord(m))} style={({ pressed }) => [styles.mot, pressed && styles.appui]}>
                    <Text style={[text(16, berryFonts.bouton), styles.encre]}>{m}  ×</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </Carte>
        </>
      );
    },
    compte: () => (
      <>
        <Carte titre="Mon profil">
          <PhotoProfil />
          <ChampTexte label="Mon prénom" value={nom} onChangeText={setNom} onBlur={garderNom} onEndEditing={garderNom} maxLength={24} />
          <Note>{store.authEmail ? store.authEmail : 'Sans compte : tout reste sur ton appareil.'}</Note>
        </Carte>
        <Carte titre="Mes données">
          <Note>Ce que tu écris reste sur ton appareil. Seuls tes messages à ton compagnon partent vers une IA, pour qu’il te réponde.</Note>
          <Ouvrir label="Les CGU" aide="Les règles de l’application." onPress={() => setFenetre('cgu')} />
          <Ouvrir label="Récupérer mes données" aide="Dans un fichier. Il contient tout, garde-le pour toi." onPress={exporter} />
          {Platform.OS === 'web' && (
            <Ouvrir
              label="Remettre mes données" aide="Depuis le fichier que tu as récupéré."
              onPress={async () => { const r = await remettreDonnees(() => window.confirm('Remettre ces données ?\n\nElles remplacent celles qui sont dans l’appli maintenant.')); setRemise(r === 'mauvais'); }}
            />
          )}
          {remise && <Text accessibilityLiveRegion="polite" style={[text(15, berryFonts.bouton), { color: c.texte }]}>Ce fichier ne vient pas de Berry Life. Rien n’a changé.</Text>}
        </Carte>
        <Carte titre="Repartir">
          <Ouvrir
            label="Refaire l’inscription" aide="Tes données restent là."
            onPress={() => confirmer('Refaire l’inscription ?', 'Tes données restent là.', 'Refaire', () => { store.setHasProfileSetup(false); store.setHasOnboarded(false); })}
          />
          <Ouvrir
            label="Me déconnecter"
            onPress={() => confirmer('Te déconnecter ?', '', 'Me déconnecter', () => { store.setHasCompletedAuth(false); store.setWantsAccount(false); store.setAuthEmail(''); })}
          />
          <Ouvrir
            label="Tout effacer" aide="Pour toujours."
            onPress={() => confirmer('Tout effacer ?', 'Toutes tes données seront supprimées. On ne pourra pas les retrouver.', 'Tout effacer', () => { oublierRappels(); useStore.persist.clearStorage(); store.resetAll(); setBranches(false); })}
          />
        </Carte>
        <Carte titre="L’application">
          <Ouvrir label="Mettre à jour" aide="Tes données restent là." onPress={async () => { setMaj('Je regarde…'); setMaj(MAJ[await mettreAJour()]); }} />
          {!!maj && <Text accessibilityLiveRegion="polite" style={[text(15, berryFonts.bouton), { color: c.texte }]}>{maj}</Text>}
          <Note>{versionPubliee ? 'Berry Life 1.0' : 'Berry Life 1.0, version d’essai. Elle ne reçoit pas les nouveautés de berry-life.vercel.app, et ses données sont à part.'}</Note>
        </Carte>
      </>
    ),
  };

  return (
    <View style={[styles.page, { backgroundColor: calm ? '#FFF6F1' : '#F79A9E' }]}>
      {!calm && <View style={[styles.plein, styles.fond]}><Image source={NAPPE} accessible={false} resizeMode="cover" style={styles.plein} /></View>}
      <View style={[styles.tete, calm && styles.teteCalme, { paddingTop: insets.top + 10 }]}>
        <BoutonRond petit icone={page ? 'retour' : 'fermer'} label={page ? 'Retour aux paramètres' : 'Fermer'} onPress={() => { garderNom(); if (page) setPage(null); else if (nav.canGoBack()) nav.goBack(); else nav.navigate('Main'); }} />
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[text(24, berryFonts.titre), styles.titre]}>{page ? PAGES.find(p => p.cle === page)!.titre : 'Paramètres'}</Text>
        <View style={styles.vide} />
      </View>
      <Passage cle={page ?? 'menu'} transparent={calm}><ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={[styles.contenu, { paddingBottom: insets.bottom + 28 }]}>
        {page ? contenu[page]() : (
          <>
            <Carte>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <BoutonSecondaire compact label="Besoin d’aide ?" onPress={() => nav.navigate('Main', { screen: 'Safe Place', params: { initialTab: 'crise' } })} style={styles.unChoix} />
                <BoutonSecondaire compact label="Pause" onPress={() => setFenetre('pause')} style={styles.unChoix} />
              </View>
              <Ligne label="Overstimulated" actif={store.overstimulatedMode} onChange={avec(changerMode)} />
            </Carte>
            {calm ? (
              <View>
                <View style={styles.fil}><LigneDeFil /></View>
                {menu.map(p => (
                  <Pressable key={p.cle} accessibilityRole="button" accessibilityLabel={`${p.titre}. ${p.aide}`} onPress={() => setPage(p.cle)} style={({ pressed }) => [styles.perle, pressed && styles.appui]}>
                    <View style={styles.rond}>{p.tete ? <TeteSeule source={p.dessin} cote={42} /> : <Image source={p.dessin} accessible={false} resizeMode="contain" style={styles.dessin} />}</View>
                    <View style={styles.textes}>
                      <Text style={[text(18, berryFonts.bouton), styles.encre]}>{p.titre}</Text>
                      <Text style={[text(15, berryFonts.bouton), styles.aide]}>{p.aide}</Text>
                    </View>
                  </Pressable>
                ))}
                {!store.restrictedMode && (
                  <Pressable accessibilityRole="button" accessibilityLabel="Premium. ce qu’il ajoute" onPress={() => nav.navigate('Premium')} style={({ pressed }) => [styles.perle, pressed && styles.appui]}>
                    <View style={styles.rond}><Image source={FRAISETTE} accessible={false} resizeMode="contain" style={styles.dessin} /></View>
                    <View style={styles.textes}>
                      <Text style={[text(18, berryFonts.bouton), styles.encre]}>Premium</Text>
                      <Text style={[text(15, berryFonts.bouton), styles.aide]}>ce qu’il ajoute</Text>
                    </View>
                  </Pressable>
                )}
              </View>
            ) : (
              <Carte>
                {menu.map(p => <Bande key={p.cle} bande={p.bande} dessin={p.dessin} tete={p.tete} titre={p.titre} aide={p.aide} onPress={() => setPage(p.cle)} />)}
                {!store.restrictedMode && <Bande bande="coeurs" dessin={FRAISETTE} titre="Premium" aide="ce qu’il ajoute" onPress={() => nav.navigate('Premium')} />}
              </Carte>
            )}
            <Carte>
              <Ouvrir label={guide.ouvrir} aide={guide.ouvrirAide} onPress={() => nav.navigate('Guide')} />
              <Ouvrir label="Nous écrire" aide={ADRESSE} onPress={ecrire} />
              <Note>Une idée, un bug ? On lit tout, mais pas tout de suite. Si c’est urgent pour toi, touche « Besoin d’aide ? » en haut.</Note>
            </Carte>
          </>
        )}
      </ScrollView></Passage>
      <Pause visible={fenetre === 'pause'} onFermer={() => setFenetre(null)} />
      <FenetreLangue visible={fenetre === 'langue'} onFermer={() => setFenetre(null)} />
      <FenetreCgu visible={fenetre === 'cgu'} onFermer={() => setFenetre(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  unite: { flexGrow: 1, flexBasis: 130, alignItems: 'center', gap: 4, padding: 10, borderRadius: 18, borderWidth: 3, borderColor: '#F3D3DE', backgroundColor: c.blanc },
  uniteChoisie: { borderColor: c.titre, backgroundColor: '#FFE3EA' },
  dessinsUnite: { flexDirection: 'row', alignItems: 'center', gap: 2, height: 34 },
  dessinUnite: { width: 30, height: 30 },
  etoile: { fontSize: 28, lineHeight: 32, color: '#E8A400' },
  page: { flex: 1, overflow: 'hidden' },
  plein: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  fond: { pointerEvents: 'none' },
  tete: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingBottom: 10, borderBottomLeftRadius: 26, borderBottomRightRadius: 26, backgroundColor: c.papier, boxShadow: `0px 4px 0px ${c.ombre}`, zIndex: 2 },
  teteCalme: { backgroundColor: 'transparent', boxShadow: 'none' },
  vide: { width: 46 },
  titre: { flex: 1, textAlign: 'center', color: c.titre },
  contenu: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 14, paddingTop: 18, gap: 14 },
  carte: { gap: 10, padding: 14, borderRadius: 28, backgroundColor: c.papier, boxShadow: `0px 5px 0px ${c.ombre}` },
  carteCalme: { overflow: 'hidden', boxShadow: 'none', borderWidth: 2, borderColor: '#F3C9DA' },
  titreCarte: { color: c.titre },
  encre: { color: c.texte },
  aide: { color: c.secondaire },
  note: { textAlign: 'center', color: c.secondaire },
  centre: { textAlign: 'center' },
  bloc: { gap: 8, paddingBottom: 12, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: '#F3C9DA' },
  choix: { alignSelf: 'stretch', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  unChoix: { flexGrow: 1, flexBasis: 88 },
  ouvrir: { minHeight: 54, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: '#F3C9DA' },
  textes: { flex: 1 },
  chevron: { color: c.titre },
  appui: { opacity: 0.7 },
  attenue: { opacity: 0.45 },
  compagnons: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  compagnon: { width: '47%', padding: 8, gap: 2, borderRadius: 24, borderWidth: 3, borderColor: '#F3C9DA', backgroundColor: c.blanc },
  compagnonLarge: { width: '100%' },
  compagnonChoisi: { borderColor: '#D70007' },
  portrait: { height: 104, alignItems: 'center', justifyContent: 'center' },
  ajout: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  saisie: { flexGrow: 1, flexBasis: 150, minWidth: 0, minHeight: 50, paddingHorizontal: 18, borderRadius: 25, borderWidth: 2.5, borderColor: c.ombre, backgroundColor: c.blanc, color: c.texte, fontFamily: berryFonts.bouton, fontSize: 17, ...SANS_CONTOUR },
  mot: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 22, backgroundColor: '#FDE3EC' },
  fil: { position: 'absolute', left: 8, width: 44, top: 0, bottom: 34, pointerEvents: 'none' },
  perle: { minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: 16 },
  rond: { width: 60, height: 60, borderRadius: 30, borderWidth: 4, borderColor: LAINE, backgroundColor: c.blanc, alignItems: 'center', justifyContent: 'center' },
  dessin: { width: 38, height: 38 },
});
