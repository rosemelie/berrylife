import React, { useState } from 'react';
import { Image, View } from '../../../nuit/rn';
import { useNavigation } from '@react-navigation/native';
import { useBerryStyle } from '../../../hooks/useBerryStyle';
import { useStore } from '../../../store/useStore';
import { couleursBoutons as c } from '../../../theme/berry';
import { BoutonLavande } from '../../quetes/BoutonsLavande';
import { useMesures, useRetour } from '../Cadre';
import { boutonCalme, GabaritCalme } from '../Calme';
import { BocalBonbons, couleursDuNiveau } from '../Bocal';
import { CARTES_LECONS, DECOR } from '../dessins';
import { Etape, IdLecon, IMAGES, LECONS_ECRITES } from './contenu';
import { CARNET, IDEES, Jeu, Legumes, QUETES, Reserve } from './Jeux';
import { Debut } from './Debut';
import { BoutonEcrire, Feuille, Page, s, Sur, T } from './pieces';

export const estEcrite = (id?: string): id is IdLecon => !!id && id in LECONS_ECRITES;

/** Une leçon, étape par étape. Les réponses sont gardées sur le téléphone. */
export function Lecon({ id }: { id: IdLecon }) {
  const nav = useNavigation() as any;
  const { calm } = useBerryStyle();
  const { l } = useMesures();
  const carnet = Math.min(l - 12, 390);
  const reponses = useStore(x => x.lecons.reponses);
  const repondre = useStore(x => x.repondreLecon);
  const finir = useStore(x => x.finirLecon);
  const { etapes, phrase } = LECONS_ECRITES[id];
  // L'histoire du début n'est pas une étape : « Changer quelque chose » revient aux questions, pas à elle.
  const [debut, setDebut] = useState(true);
  const [rang, setRang] = useState(0);
  const [ecrit, setEcrit] = useState<string>();
  // En Overstimulated, la réponse montrée en ce moment.
  const [vue, setVue] = useState(0);

  const fermer = () => nav.navigate('Monde', { monde: 'energie' });
  useRetour(() => (ecrit !== undefined ? setEcrit(undefined) : rang > 0 && rang < etapes.length ? aller(rang - 1) : rang === 0 && !debut ? setDebut(true) : fermer()));

  const aller = (n: number) => { setVue(0); setRang(n); if (n === etapes.length) finir(id); };
  const suite = () => aller(rang + 1);
  const etape: Etape | undefined = etapes[rang];
  const choisies = (etape && reponses[etape.id]) ?? [];
  const texteDe = (cle: string) => reponses[`${cle}:texte`]?.[0] ?? '';
  const texte = etape ? texteDe(etape.id) : '';
  const garder = (liste: string[]) => etape && repondre(etape.id, liste);

  if (ecrit !== undefined) {
    return <Feuille depart={texteDe(ecrit)} fermer={() => setEcrit(undefined)} garder={t => { repondre(`${ecrit}:texte`, t ? [t] : []); setEcrit(undefined); }} />;
  }

  if (debut) return <Debut lecon={id} suite={() => setDebut(false)} fermer={fermer} />;

  // La fin : la carte de la leçon et la phrase à garder.
  if (!etape) {
    const carte = CARTES_LECONS[id];
    const nuit = id === 'garder-des-bonbons' ? [texteDe('4-phrase'), ...(reponses['4-phrase'] ?? [])].filter(Boolean)[0] : undefined;
    const mienne = texteDe(`${id}:fin`);
    if (calm) {
      return <Calme dessin={<Image source={carte} resizeMode="contain" style={{ width: 150, height: 212 }} />} titre="Leçon finie" phrase={mienne || phrase} bouton="Revenir aux leçons" onPress={fermer} fermer={fermer} liens={[{ label: 'J’ajoute mes mots', onPress: () => setEcrit(`${id}:fin`) }]} />;
    }
    const dite = nuit && ({ pu: 'Tu as fait ce que tu as pu.', demain: 'On se repose, on verra demain.', calme: '' } as Record<string, string>)[nuit];
    return (
      <Page fond="nappe" avance={1} question="Leçon finie !" fermer={fermer} bouton="Revenir aux leçons" suite={fermer} ecrire={<BoutonEcrire label="J’ajoute mes mots" onPress={() => setEcrit(`${id}:fin`)} />}>
        <Image source={carte} accessible={false} resizeMode="contain" style={{ alignSelf: 'center', width: 180, height: 255 }} />
        <View style={[s.papier, { padding: 14 }]}>
          <T v="À garder" couleur={c.titre} titre />
          <T v={phrase} t={17} />
          {!!mienne && <T v={mienne} t={16} couleur={c.titre} />}
        </View>
        {!!dite && <T v={`Les soirs vides : « ${dite} »`} style={[s.papier]} />}
      </Page>
    );
  }

  const avance = (rang + 1) / (etapes.length + 1);

  if (etape.genre === 'reserve') {
    const mis = Number(choisies[0] ?? 0);
    if (calm) {
      return <Calme dessin={<BocalBonbons largeur={190} couleurs={couleursDuNiveau(2, true)} />} titre="2 bonbons de côté" phrase="Pour ce soir" bouton="Je les garde" onPress={() => { garder(['2']); suite(); }} fermer={fermer} liens={[{ label: 'Pas ce soir', onPress: suite }]} />;
    }
    return (
      <Page fond="jour" avance={avance} question={'Mets 2 bonbons\nde côté pour ce soir.'} fermer={fermer} bouton="Suite" bloque={mis < 2} suite={suite} second={{ label: 'Pas ce soir', onPress: suite }}>
        <Reserve mis={mis} mettre={n => garder([String(n)])} />
      </Page>
    );
  }

  if (etape.genre === 'legumes') {
    const [quete = '', idee = ''] = choisies;
    const ecrire = <BoutonEcrire label={texte ? `Mon idée : ${texte.slice(0, 24)}` : 'J’écris mon idée'} onPress={() => setEcrit(etape.id)} />;
    if (calm) {
      const q = QUETES[QUETES.length - 1];
      return <Calme dessin={<Image source={q.image} style={{ width: 170, height: 170 }} />} titre={q.nom} phrase="Un bonbon de trop. On le remet à demain ?" bouton="À demain" onPress={() => { garder([q.id, IDEES[0]]); suite(); }} fermer={fermer} liens={[{ label: 'Plus petit', onPress: () => { garder([q.id, IDEES[1]]); suite(); } }, { label: 'J’écris mon idée', onPress: () => setEcrit(etape.id) }, { label: 'Je ne sais pas', onPress: suite }]} />;
    }
    return (
      <Page fond="jour" avance={avance} question={'11 bonbons à donner,\ntu en as 10. On fait quoi ?'} fermer={fermer} bouton="Suite" bloque={!(quete && idee) && !texte} suite={suite} second={{ label: 'Je ne sais pas', onPress: suite }} ecrire={ecrire}>
        <Legumes quete={quete} idee={idee} choisir={(q, i) => garder([q, i])} />
      </Page>
    );
  }

  if (etape.genre === 'carnet') {
    const noms = (cle: string) => {
      const e = etapes.find(x => x.id === cle);
      const liste = e?.genre === 'choix' ? e.options.filter(o => reponses[cle]?.includes(o.id)).map(o => o.nom.toLowerCase()) : [];
      return [...liste, texteDe(cle)].filter(Boolean).join(', ') || '…';
    };
    const lignes = [['Je garde', noms('5-suffit')], ['En pause', noms('5-pause')]];
    if (calm) {
      return <Calme dessin={<Image source={require('../../../../assets/journal/carnet.webp')} resizeMode="contain" style={{ width: 150, height: 180 }} />} titre="Ton plan est là" phrase={lignes.map(([a, b]) => `${a} : ${b}`).join('\n')} bouton="Garder mon plan" onPress={suite} fermer={fermer} liens={[{ label: 'Changer', onPress: () => aller(0) }]} />;
    }
    return (
      <Page fond="nappe" avance={avance} question={'Voilà ton plan\npour les petits jours.'} fermer={fermer} bouton="Garder mon plan" suite={suite} second={{ label: 'Changer quelque chose', onPress: () => aller(0) }}>
        <Sur source={CARNET} style={{ alignSelf: 'center', width: carnet, minHeight: carnet * 1.05, paddingTop: carnet * 0.27, paddingBottom: carnet * 0.1, paddingLeft: carnet * 0.15, paddingRight: carnet * 0.13, justifyContent: 'center', gap: 10 }}>
          <T v="Mes petits jours" t={21} couleur={c.titre} titre />
          {lignes.map(([a, b]) => <View key={a}><T v={a} couleur={c.titre} titre /><T v={b} /></View>)}
        </Sur>
      </Page>
    );
  }

  const basculer = (idOption: string) => {
    if (!etape.plusieurs) return garder([idOption]);
    if (choisies.includes(idOption)) return garder(choisies.filter(x => x !== idOption));
    if (etape.max && choisies.length >= etape.max) return;
    garder([...choisies, idOption]);
  };

  if (calm) {
    // Une réponse à la fois.
    const o = etape.options[vue % etape.options.length];
    const dernier = vue + 1 >= etape.options.length;
    const apres = () => (dernier ? suite() : setVue(vue + 1));
    const oui = () => {
      if (!etape.plusieurs) { garder([o.id]); return suite(); }
      if (!choisies.includes(o.id)) basculer(o.id);
      if (etape.max && choisies.length + 1 >= etape.max) return suite();
      apres();
    };
    const dessin = o.bonbons !== undefined
      ? <BocalBonbons largeur={170} couleurs={couleursDuNiveau(o.bonbons, true)} />
      : <Image source={o.image ?? DECOR.cherie} resizeMode="contain" style={{ width: 170, height: 170 }} />;
    return (
      <Calme
        dessin={dessin} titre={o.nom} phrase={etape.sujet ? `${etape.sujet.nom} : ${etape.calme}` : etape.calme} bouton="Oui" onPress={oui} fermer={fermer}
        liens={[
          { label: etape.options.length > 1 ? (etape.plusieurs ? 'Non' : 'Une autre') : 'Ne prévenir personne', onPress: etape.options.length > 1 && !etape.plusieurs ? () => setVue((vue + 1) % etape.options.length) : apres },
          ...(etape.ecrire ? [{ label: texte ? 'Modifier mes mots' : etape.ecrire, onPress: () => setEcrit(etape.id) }] : []),
          { label: texte ? 'Continuer' : 'Passer', onPress: suite },
        ]}
      />
    );
  }

  const passer = etape.passer ?? 'Je ne sais pas';
  return (
    <Page
      key={etape.id} fond={etape.fond} avance={avance} question={etape.question} fermer={fermer}
      bouton={etape.bouton ?? 'Suite'} bloque={!choisies.length && !texte} suite={suite}
      second={passer ? { label: passer, onPress: () => { garder([]); suite(); } } : undefined}
      ecrire={etape.ecrire && (
        <>
          {!!texte && <T v={`« ${texte} »`} style={[s.papier, s.choisi, { marginHorizontal: 20 }]} />}
          <BoutonEcrire label={texte ? 'Modifier mes mots' : etape.ecrire} onPress={() => setEcrit(etape.id)} />
        </>
      )}
    >
      <Jeu etape={etape} choisies={choisies} toucher={basculer} />
    </Page>
  );
}

function Calme({ dessin, titre, phrase, bouton, onPress, liens, fermer }: { dessin: React.ReactNode; titre: string; phrase: string; bouton: string; onPress: () => void; liens: { label: string; onPress: () => void }[]; fermer: () => void }) {
  return (
    <GabaritCalme fermer={fermer} bas={55} titre={titre} phrase={phrase} dessin={dessin} liens={liens}>
      <BoutonLavande label={bouton} onPress={onPress} style={boutonCalme} />
    </GabaritCalme>
  );
}
