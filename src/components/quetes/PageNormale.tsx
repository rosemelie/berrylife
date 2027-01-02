import { LinearGradient } from 'expo-linear-gradient';
import { NUIT } from '../../nuit/couleurs';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { ScrollView, Text, View } from '../../nuit/rn';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useTheme } from '../../hooks/useTheme';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, BoutonRond, LienDiscret } from '../boutons';
import { BandeBonbons } from './BandeBonbons';
import { Carnet } from './Carnet';
import { Fantome } from './Fantome';
import { LigneQuete } from './LigneQuete';
import { ProprietesPage } from './PageQuetes';
import { Raccourcis } from './Raccourcis';
import { SceneMonstre } from './SceneMonstre';
import { SousQuete } from './SousQuete';
import { Supplements } from './Supplements';
import { Onglet, Quete } from './types';

/** « Mes quêtes » en Normal : le monstre, les bonbons, puis le carnet. */
export function PageNormale(p: ProprietesPage) {
  const { listes, glissement, variation, message, seule, setSeule, duMoment } = p;
  const { geste, enMain, survol } = glissement;
  const { text } = useBerryStyle();
  const th = useTheme();
  const { darkMode, bonbonsCurrent } = useStore();
  const [onglet, setOnglet] = useState<Onglet>('faire');
  const [tenu, setTenu] = useState(false);
  /** `undefined` : rien n'a été touché, la première mission montre ses étapes. */
  const [touchee, setOuverte] = useState<number | null | undefined>(undefined);
  const ouverte = touchee === undefined ? listes.faire.find(q => q.type === 'mission')?.id ?? null : touchee;

  const total = listes.faire.length + listes.coince.length + listes.finies.length;
  const reste = Math.max(0, total - listes.finies.length - p.coups);
  const titre = darkMode ? th.textMain : c.titre;
  const doux = darkMode ? th.textSub : c.secondaire;

  const finir = (q: Quete) => { setOuverte(null); p.deposer(q, 'faire', 'finies'); };
  /** Mode focus : l'appli propose par quoi commencer. */
  const commencer = () => {
    // Une pause quand il reste peu de bonbons, sinon une quête qu'on peut se permettre.
    const peu = bonbonsCurrent <= 2;
    const ideales = listes.faire.filter(q => (peu ? q.type === 'repos' : q.type !== 'repos' && -variation(q) <= bonbonsCurrent));
    const choix = ideales.length ? ideales : listes.faire;
    if (choix.length) p.choisir(choix[0].id);
    setSeule(true);
  };
  // Le lien fait comme le glissement, pour qui ne peut pas maintenir et glisser.
  const ailleurs = onglet === 'coince' ? 'faire' : 'coince';
  const dessous = (q: Quete) => q.id === ouverte && (
    <>
      <SousQuete quete={q} />
      <BoutonPrincipal label="C’est fait !" onPress={() => finir(q)} style={styles.fait} />
      <LienDiscret label={ailleurs === 'coince' ? 'Ça coince' : 'Remettre dans « À faire »'} onPress={() => { setOuverte(null); p.deposer(q, onglet, ailleurs); }} />
    </>
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.page, { backgroundColor: darkMode ? th.bg : '#FDEFF3' }]}>
      {darkMode && <LinearGradient colors={NUIT.degrade} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />}
      <View ref={geste.page} collapsable={false} style={styles.page}>
        <ScrollView ref={geste.defilement} onScroll={geste.onScroll} scrollEventThrottle={16} scrollEnabled={!enMain && !tenu} contentContainerStyle={styles.contenu}>
          <View style={styles.entete}>
            <Text accessibilityRole="header" style={[text(25, berryFonts.titre), styles.titre, { color: titre }]}>Mes quêtes</Text>
            <BoutonRond petit icone="reglages" label="Paramètres rapides" onPress={p.ouvrirReglages} />
          </View>
          {!!total && <SceneMonstre monstre={p.monstre} reste={reste} total={total} />}
          <LienDiscret taille={15} label="Refaire le questionnaire" onPress={p.refaireLeTest} couleur={titre} />
          <BandeBonbons onTenir={setTenu} />
          {!!message && <Text style={[text(15, berryFonts.bouton), styles.message, { color: doux }]}>{message}</Text>}

          {seule ? (
            <>
              {duMoment && <Text style={[text(16, berryFonts.bouton), styles.message, { color: doux }]}>Une seule à la fois. On commence par celle-ci ?</Text>}
              {duMoment ? (
                <View style={styles.papier}>
                  <LigneQuete nom={duMoment.label} type={duMoment.type} variation={variation(duMoment)} onCrayon={() => p.modifier(duMoment)}>
                    <SousQuete quete={duMoment} />
                    <BoutonPrincipal label="C’est fait !" onPress={() => finir(duMoment)} style={styles.fait} />
                  </LigneQuete>
                </View>
              ) : <Text style={[text(17, berryFonts.bouton), styles.message, { color: doux }]}>Rien à faire.</Text>}
              <View style={styles.liens}>
                {listes.faire.length > 1 && <LienDiscret label="Une autre" onPress={p.autre} couleur={titre} />}
                <LienDiscret label="Toutes mes quêtes" onPress={() => setSeule(false)} couleur={titre} />
              </View>
            </>
          ) : (
            <>
              <Raccourcis noter={p.noter} routines={p.ouvrirRoutines} focus={commencer} idees={p.ouvrirIdees} />
              <BoutonPrincipal label="+ Ajouter une quête" onPress={p.ajouter} style={styles.ajouter} />
              {!!total && (
                <Carnet
                  listes={listes} onglet={onglet} onOnglet={o => { setOnglet(o); setOuverte(null); }} variation={variation}
                  glissement={glissement} deposer={p.deposer} modifier={p.modifier}
                  toucher={q => setOuverte(ouverte === q.id ? null : q.id)} dessous={dessous}
                />
              )}
              <Supplements {...p.supplements} titre={titre} doux={doux} />
            </>
          )}
        </ScrollView>
        <Fantome enMain={enMain} vise={!!survol} geste={geste} variation={enMain ? variation(enMain.quete) : 0} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  contenu: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 40, gap: 12 },
  entete: { minHeight: 50, marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 5 },
  titre: { flex: 1 },
  message: { textAlign: 'center' },
  ajouter: { minHeight: 72 },
  papier: { borderRadius: 20, padding: 12, backgroundColor: c.papier, boxShadow: `0px 5px 0px ${c.ombre}` },
  fait: { marginHorizontal: 20, marginTop: 2, marginBottom: 6 },
  liens: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-evenly', gap: 12 },
});
