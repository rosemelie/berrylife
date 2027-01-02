import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../nuit/rn';
import { ReponseSecondaire, LienDiscret } from '../components/boutons';
import { Accord } from '../components/parcours/Accord';
import { Ajuste } from '../components/parcours/Ajuste';
import { ChampTexte, ChoixLecture, ChoixLibre, ListeFil, OuiNon, rangSticker, SoleilNuage, useGrandesLettres } from '../components/parcours/Champs';
import { DateChoisie, ecrireDate, Gateau, Roues } from '../components/parcours/Naissance';
import { Prise, useEspace } from '../components/parcours/Fil';
import { PageParcours } from '../components/parcours/PageParcours';
import { Rangement } from '../components/parcours/casesValise';
import { Carnet, PLACES, SceneStickers } from '../components/parcours/SceneStickers';
import { SceneValise } from '../components/parcours/SceneValise';
import { Valise } from '../components/parcours/Valise';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { INSCRIPTION } from '../i18n/inscription';
import { useStore } from '../store/useStore';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

import { NOURRITURE_VISIBLE } from '../data/questionnaire';
const CADRE = require('../../assets/pages/cadre.webp');
const CRAYON = require('../../assets/pages/crayon.webp');
const MAISON = require('../../assets/pages/maison.webp');
const FRAISETTE = require('../../assets/pages/fraisette.webp');

const GENRES = ['femme', 'homme', 'nb', 'fluide', 'autre'] as const;
const PRONOMS = ['iel', 'elle', 'il', 'mixte', 'autre'] as const;
// Le parcours de genre n'est pas ici : ce n'est pas un trouble. Il a sa propre question.
const FONCTIONNEMENTS = ['tdah', 'anxiete', 'depression', 'humeur', 'autisme', 'fatigue', 'burnout'] as const;
const PASSE = 'aucune';

function calculerAge(date: string) {
  const [a, m, j] = date.split('-').map(Number);
  const n = new Date();
  return n.getFullYear() - a - (n.getMonth() + 1 < m || (n.getMonth() + 1 === m && n.getDate() < j) ? 1 : 0);
}

type Etape = 'decor' | 'nom' | 'naissance' | 'restreint' | 'email' | 'mdp' | 'mdp2' | 'accord' | 'genre' | 'pronoms' | 'parle' | 'lecture' | 'regles' | 'parcours' | 'rappel' | 'fin';

/** L'inscription, une question par page. Rien n'est gardé avant la dernière page. */
export function InformationDebutScreen() {
  const store = useStore();
  const { calm, text } = useBerryStyle();
  const grandes = useGrandesLettres();
  const espace = useEspace();
  const t = INSCRIPTION[store.appLanguage] ?? INSCRIPTION.fr;

  const [etape, setEtape] = useState<Etape>('decor');
  const [refuse, setRefuse] = useState(false);
  const [erreur, setErreur] = useState('');
  const [hauteur, setHauteur] = useState(0);
  const [nom, setNom] = useState('');
  const [date, setDate] = useState<DateChoisie>({});
  const [email, setEmail] = useState('');
  const [mdp, setMdp] = useState('');
  const [mdp2, setMdp2] = useState('');
  const [voir, setVoir] = useState(false);
  const [signe, setSigne] = useState(false);
  const [genre, setGenre] = useState('');
  const [pronoms, setPronoms] = useState('');
  const [parle, setParle] = useState<string[]>([]);
  const [places, setPlaces] = useState(PLACES);
  const [rangee, setRangee] = useState<Rangement>({});
  const [regles, setRegles] = useState('');
  const [parcours, setParcours] = useState('');

  const naissance = ecrireDate(date);
  const age = naissance ? calculerAge(naissance) : 99;
  const jeune = age < 15;
  const etapes: Etape[] = [
    'decor', 'nom', 'naissance',
    ...(jeune ? ['restreint'] as const : store.wantsAccount ? ['email', 'mdp', 'mdp2'] as const : []),
    'accord', 'genre', 'pronoms', 'parle', 'lecture', 'regles', 'parcours', 'rappel', 'fin',
  ];
  const rang = etapes.indexOf(etape);
  const progres = { n: rang + 1, total: etapes.length, texte: t.question(rang + 1, etapes.length), court: t.court(rang + 1, etapes.length) };
  const aller = (pas: number) => { setErreur(''); setEtape(etapes[rang + pas]); };
  const avecErreur = <T,>(poser: (v: T) => void) => (v: T) => { setErreur(''); poser(v); };
  const prenom = nom.trim();
  const avecNom = (s: string) => s.replace('@', prenom);

  if (refuse) {
    return (
      <PageParcours cle="refus" papier="suite" bulle={t.refus} titre={t.refus} suivant={{ label: calm ? t.calme.refusRetour : t.refusRetour, onPress: () => store.setHasCompletedAuth(false) }}>
        <Phrases lignes={t.refusTexte} />
      </PageParcours>
    );
  }

  const finir = () => {
    store.setUserName(prenom);
    store.setUserDob(naissance);
    store.setRestrictedMode(jeune);
    if (jeune) store.setWantsAccount(false);
    else if (store.wantsAccount) store.setAuthEmail(email.trim());
    store.setUserGender(genre === 'autre' ? '' : genre);
    store.setUserPronouns(pronoms || 'iel');
    store.setUserNeurodivergences(parle.filter(id => id !== PASSE));
    // « TCA » dans la valise : le mode sans nourriture s'allume sans le dire. Il s'éteint dans les Paramètres.
    if (parle.includes('tca')) store.activerModeTca();
    // Dit seulement que le suivi l'intéresse : le Mode Règles, lui, s'allume quand les règles arrivent.
    if ((regles === 'oui') !== store.tracksPeriods) store.toggle('tracksPeriods');
    if ((regles !== 'non') !== store.pageCycle) store.toggle('pageCycle');
    if ((parcours !== 'non') !== store.pageGenre) store.toggle('pageGenre');
    store.setHasProfileSetup(true);
  };

  const verifier = (): string => {
    if (etape === 'nom' && !prenom) return t.errNom;
    if (etape === 'naissance' && !naissance) return t.errNaissance;
    if (etape === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return t.errEmail;
    if (etape === 'mdp' && mdp.length < 6) return t.errMdp;
    if (etape === 'mdp2' && mdp2 !== mdp) return t.errMdp2;
    if (etape === 'accord' && !calm && !signe) return t.errAccord;
    return '';
  };
  const suivant = () => {
    const e = verifier();
    if (e) { setErreur(e); return; }
    if (etape === 'naissance' && age < 13) { setRefuse(true); return; }
    if (etape === 'accord') setSigne(true);
    if (etape === 'fin') finir(); else aller(1);
  };

  const options = (ids: readonly string[], noms: Record<string, string>) => ids.map(id => ({ id, label: noms[id] }));
  const genres = options(GENRES, calm ? t.calme.genres : t.genres);
  const lesPronoms = options(PRONOMS, calm ? t.calme.lesPronoms : t.lesPronoms);
  // Le bloc TCA attend la même relecture professionnelle que la case sur la nourriture : essai seulement d’ici là.
  const ids = NOURRITURE_VISIBLE ? [...FONCTIONNEMENTS, 'tca'] : FONCTIONNEMENTS;
  const fonctionnements = [...options(ids, t.fonctionnements), { id: PASSE, label: t.nePasDire }];
  const toucherParle = (id: string) => setParle(l => (l.includes(id) ? l.filter(x => x !== id) : id === PASSE ? [PASSE] : [...l.filter(x => x !== PASSE), id]));

  const jourDit = date.jour && date.mois ? `${date.jour} ${t.lesMois[date.mois - 1]}` : '';
  const nomDe = (l: { id: string; label: string }[], v: string) => l.find(o => o.id === v)?.label ?? v;
  const colles = [
    ...(genre ? [{ cle: 'genre', rang: rangSticker(genres, genre), label: nomDe(genres, genre), place: places.genre }] : []),
    ...(pronoms ? [{ cle: 'pronoms', rang: rangSticker(lesPronoms, pronoms), label: nomDe(lesPronoms, pronoms), place: places.pronoms }] : []),
  ];
  const pageCarnet = (sauf?: string) => ({ nom: prenom || t.moi, jour: jourDit, stickers: colles.filter(s => s.cle !== sauf) });
  const carnet = (
    <Ajuste forme={394 / 414}>
      {l => <View style={[styles.carnet, { transform: [{ scale: l / 394 }] }]}><Carnet {...pageCarnet()} stickers={grandes ? [] : pageCarnet().stickers} /></View>}
    </Ajuste>
  );
  const scene = (cle: 'genre' | 'pronoms', titre: string, options: { id: string; label: string }[], valeur: string, poser: (v: string) => void) => (grandes ? undefined : (
    <SceneStickers
      key={cle} titre={titre} aide={t.pince} options={options} valeur={valeur} onChange={poser} t={t}
      place={places[cle]} parDefaut={PLACES[cle]} onPlace={p => setPlaces(avant => ({ ...avant, [cle]: p }))} carnet={pageCarnet(cle)}
    />
  ));
  const gateau = !calm && !grandes && hauteur >= 600;
  const memeMdp = !!mdp2 && mdp2 === mdp;
  const libre = { ecrire: t.ecrire, tonMot: t.tonMot, fini: t.fini };
  const secret = (label: string, valeur: string, poser: (v: string) => void, auto: 'new-password', fraises?: boolean) => (
    <>
      <ChampTexte
        label={label} value={valeur} onChangeText={avecErreur(poser)} secureTextEntry={!voir} autoCapitalize="none" autoCorrect={false} autoComplete={auto} onSubmitEditing={suivant}
        droite={(
          <Pressable accessibilityRole="button" accessibilityLabel={voir ? t.cacher : t.voir} onPress={() => setVoir(v => !v)} style={styles.voir}>
            <Text style={[text(15.5, berryFonts.bouton), { color: c.titre }]}>{voir ? t.cacher : t.voir}</Text>
          </Pressable>
        )}
      />
      {!calm && fraises && (
        <View accessible accessibilityLabel={`${t.mdpAide} ${t.lettres(Math.min(6, valeur.length))}`} style={styles.fraises}>
          {[0, 1, 2, 3, 4, 5].map(i => <Image key={i} source={FRAISETTE} accessible={false} resizeMode="contain" style={[styles.fraise, i >= valeur.length && styles.vide]} />)}
        </View>
      )}
    </>
  );
  const voirCalme = calm && <LienDiscret label={voir ? t.cacher : t.voir} onPress={() => setVoir(v => !v)} />;
  const aideCalme = (label: string) => calm && <Text style={[text(17, berryFonts.bouton), styles.aide]}>{label}</Text>;

  const pages: Record<Etape, Partial<React.ComponentProps<typeof PageParcours>> & { titre: string }> = {
    decor: {
      titre: t.doucement, aide: calm ? t.vide : t.trop, stable: true, dessinHaut: true, children: <SoleilNuage avecDecor={t.decor} sansDecor={t.sansDecor} />,
      dessin: <Ajuste forme={1110 / 1152}>{(l, h) => <Image source={CADRE} accessible={false} resizeMode="stretch" style={{ width: l, height: h }} />}</Ajuste>,
    },
    nom: {
      titre: calm ? t.calme.nom : t.nom, aide: calm ? t.calme.nomAide : t.nomAide, aideApres: true, trajet: 'champ', dessin: carnet, dessinHaut: true,
      children: (
        <>
          <ChampTexte label={t.nom} value={nom} onChangeText={avecErreur(setNom)} placeholder={calm ? '…' : t.nomVide} maxLength={16} autoComplete="off" autoCorrect={false} returnKeyType="next" onSubmitEditing={suivant} />
          {!calm && !grandes && hauteur >= 700 && <Image source={CRAYON} accessible={false} resizeMode="contain" style={styles.crayon} />}
        </>
      ),
    },
    naissance: gateau
      ? { titre: t.gateau, aide: t.naissance, papier: 'ciel', children: <Gateau date={date} onChange={avecErreur(setDate)} t={t} /> }
      : { titre: t.naissance, aide: calm ? t.calme.defile : t.naissanceAide, trajet: 'roues', dessin: carnet, dessinHaut: true, children: <Roues date={date} onChange={avecErreur(setDate)} t={t} /> },
    restreint: { titre: t.restreint, papier: 'suite', bulle: t.restreint, children: <Phrases lignes={t.restreintTexte} />, suivant: { label: t.daccord, onPress: suivant } },
    email: {
      titre: t.email, aide: t.emailAide, aideApres: true, trajet: 'champ', bulle: t.emailBulle,
      children: <ChampTexte label={t.email} value={email} onChangeText={avecErreur(setEmail)} placeholder="toi@exemple.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" onSubmitEditing={suivant} />,
    },
    mdp: { titre: t.mdp, trajet: 'champ', bulle: voir ? t.mdpVu : t.mdpBulle, pose: voir ? 'regarde' : 'yeux', humeur: voir ? 'normal' : 'pat', children: <>{secret(t.mdp, mdp, setMdp, 'new-password', true)}{aideCalme(t.mdpAide)}{voirCalme}</> },
    mdp2: { titre: t.mdp2, trajet: 'champ', bulle: memeMdp ? t.mdp2Bon : voir ? t.mdpVu : t.mdp2Bulle, pose: voir || memeMdp ? 'regarde' : 'yeux', humeur: voir || memeMdp ? 'normal' : 'pat', children: <>{secret(t.mdp2, mdp2, setMdp2, 'new-password')}{aideCalme(t.mdp2Aide)}{voirCalme}</> },
    accord: {
      titre: t.accord, trajet: 'accord', pose: 'tient', bulle: signe ? avecNom(t.accordMerci) : t.accordBulle, children: <Accord signe={signe} onSigne={avecErreur(setSigne)} t={t} />,
      ...(calm && { suivant: { label: t.daccord, onPress: suivant } }),
    },
    genre: { titre: calm ? t.calme.genre : t.genre, aide: calm ? t.etiquette : t.sticker, trajet: 'corde', dessin: carnet, dessinHaut: !grandes, scene: scene('genre', t.genre, genres, genre, setGenre), children: <ChoixLibre {...libre} titre={t.genre} options={genres} valeur={genre} onChange={setGenre} /> },
    pronoms: { titre: calm ? t.calme.pronoms : t.pronoms, aide: calm ? t.etiquette : t.sticker, trajet: 'corde', dessin: carnet, dessinHaut: !grandes, scene: scene('pronoms', t.pronoms, lesPronoms, pronoms, setPronoms), children: <ChoixLibre {...libre} titre={t.pronoms} options={lesPronoms} valeur={pronoms} onChange={setPronoms} /> },
    parle: {
      titre: calm ? t.calme.parle : t.parle, aide: calm ? t.calme.parleAide : t.parleAide, trajet: 'perles', dessinHaut: !grandes,
      scene: grandes ? undefined : <SceneValise titre={t.parle} options={fonctionnements} nom={prenom} choisis={parle} range={rangee} onChange={(l, r) => { setParle(l); setRangee(r); }} t={t} />, dessin: <Valise options={fonctionnements} choisis={parle} titre={t.valise} nom={prenom} />,
      children: calm ? <ListeFil options={fonctionnements.slice(0, -1)} passer={{ id: PASSE, label: t.nePasDire }} choisis={parle} onToucher={toucherParle} />
        : <View style={styles.cases}>{fonctionnements.map(o => <ReponseSecondaire key={o.id} multiple compact label={o.label} selected={parle.includes(o.id)} onPress={() => toucherParle(o.id)} />)}</View>,
    },
    lecture: { titre: calm ? t.calme.lecture : t.lecture, aide: t.lectureAide, trajet: 'lecture', papier: 'rien', bulle: t.lecture, children: <ChoixLecture phrase={t.phrase} verre={t.verre} normale={t.normale} adaptee={t.adaptee} /> },
    regles: { titre: t.regles, aide: t.reglesAide, trajet: 'ouiNon', decor: 'jourNuit', papier: 'bois', lignes: 2, children: <OuiNon valeur={regles} onChange={setRegles} oui={t.oui} non={t.non} passer={t.nePasDire} /> },
    parcours: { titre: t.parcours, aide: t.parcoursAide, trajet: 'ouiNon', decor: 'jourNuit', papier: 'bois', lignes: 2, children: <OuiNon valeur={parcours} onChange={setParcours} oui={t.oui} non={t.non} passer={t.nePasDire} /> },
    rappel: { titre: t.rappel, papier: 'suite', bulle: t.rappelBulle, children: <Phrases lignes={t.rappelTexte} />, suivant: { label: t.creer, onPress: suivant } },
    fin: {
      titre: avecNom(calm ? t.calme.bienvenue : t.bienvenue), aide: t.pret, trajet: 'maison', papier: 'suite', fete: true, bulle: avecNom(t.pretBulle), humeur: 'content', suivant: { label: t.parti, onPress: suivant },
      children: calm ? <><Prise cle="point" style={[styles.maison, { width: 90 + espace(195), height: 90 + espace(195) }]}><Image source={MAISON} accessible={false} resizeMode="contain" style={styles.plein} /></Prise><Phrases lignes={[t.ensuite]} /></> : <Phrases lignes={[t.ensuite]} />,
    },
  };

  return (
    <View style={styles.page} onLayout={({ nativeEvent: { layout } }) => { if (layout.height > hauteur) setHauteur(layout.height); }}>
      <PageParcours
        cle={etape} progres={progres} erreur={erreur}
        retour={etape === 'fin' ? undefined : { label: t.retour, onPress: () => (rang ? aller(-1) : store.setHasCompletedAuth(false)) }}
        suivant={{ label: t.suivant, onPress: suivant }}
        {...pages[etape]}
      />
    </View>
  );
}

function Phrases({ lignes }: { lignes: string[] }) {
  const { calm, text } = useBerryStyle();
  const espace = useEspace();
  return <View style={calm ? [styles.phrases, { marginTop: espace(40) }] : styles.phrases}>{lignes.map(l => <Text key={l} style={[text(calm ? 19 : 17, berryFonts.bouton), calm ? styles.aide : styles.phrase]}>{l}</Text>)}</View>;
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  carnet: { width: 394, height: 414, transformOrigin: 'top left' },
  cases: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  phrase: { textAlign: 'center', color: c.texte },
  phrases: { gap: 10, paddingHorizontal: 4 },
  aide: { textAlign: 'center', color: c.aide },
  voir: { position: 'absolute', right: 5, top: 5, bottom: 5, minWidth: 78, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, backgroundColor: '#FFE3EC' },
  fraises: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  fraise: { width: 30, height: 32 },
  vide: { opacity: 0.35, filter: 'grayscale(1)' },
  crayon: { alignSelf: 'center', width: 170, height: 96 },
  maison: { alignSelf: 'center', marginTop: 24 },
  plein: { width: '100%', height: '100%' },
});
