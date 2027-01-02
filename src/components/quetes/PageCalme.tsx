import React, { useEffect, useState } from 'react';
import { estBas } from '../../data/bonbonStades';
import { BackHandler, StyleSheet } from 'react-native';
import { Image, Pressable, ScrollView, Text, View } from '../../nuit/rn';
import { useTaillePage } from '../../hooks/useTaillePage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts } from '../../theme/berry';
import { BoutonRond, LienDiscret } from '../boutons';
import { imageNette } from '../boutons/imageNette';
import { BOITE, BoiteBonbons } from './BoiteBonbons';
import { lavande, useMotBonbon } from './bonbons';
import { AjouterLavande, BoutonLavande } from './BoutonsLavande';
import { Carnet } from './Carnet';
import { CALME, DESSINS } from './dessins';
import { Fantome } from './Fantome';
import { ProprietesPage } from './PageQuetes';
import { SousQuete } from './SousQuete';
import { Supplements } from './Supplements';
import { Onglet, Quete } from './types';

const NAPPE = { l: 1100, h: 376 };

/** « Mes quêtes » en Overstimulated : la boîte de bonbons et une seule quête, la liste derrière un lien. */
export function PageCalme(p: ProprietesPage) {
  const [liste, setListe] = useState(false);
  // Une quête touchée sur l'accueil : on quitte la liste pour la montrer.
  useEffect(() => { if (p.seule) { setListe(false); p.setSeule(false); } }, [p.seule]);
  return liste ? <ToutesMesQuetes {...p} retour={() => setListe(false)} /> : <UneQuete {...p} voirListe={() => setListe(true)} />;
}

function UneQuete(p: ProprietesPage & { voirListe: () => void }) {
  const { text } = useBerryStyle();
  const mot = useMotBonbon();
  const haut = useSafeAreaInsets().top;
  const { width } = useTaillePage();
  const { bonbonsCurrent: reste, bonbonsMax, hideIfLow } = useStore();
  const [tenu, setTenu] = useState(false);

  const quete = p.duMoment;
  const cache = hideIfLow && estBas(reste, bonbonsMax);
  const ilReste = cache ? 'Vas-y doucement aujourd’hui' : reste < 0 ? `Tu es à ${mot(reste)}` : `Il te reste ${mot(reste)}`;
  const effet = quete ? p.variation(quete) : 0;
  const phrase = !quete ? ilReste
    : effet > 0 ? `Ça te rend ${mot(effet)}`
    : !effet ? 'Ça ne prend rien'
    : cache ? `Ça prend ${mot(-effet)}`
    : -effet > reste ? `Ça prend ${mot(-effet)}, il t’en reste ${reste}`
    : `Ça prend ${mot(-effet)} sur tes ${reste}`;
  const echelle = Math.min(1, (width - 16) / BOITE.l);
  const large = Math.max(NAPPE.l, width);

  return (
    <View style={styles.page}>
      <ScrollView scrollEnabled={!tenu} contentContainerStyle={styles.contenu}>
        <View style={[styles.table, { paddingTop: haut }]}>
          <View style={[styles.nappe, { top: haut, width: large, marginLeft: -large / 2 }]}>
            <Image source={imageNette(DESSINS.nappe)} style={styles.plein} resizeMode="stretch" accessible={false} />
          </View>
          <View style={styles.colonne}>
            <View style={styles.entete}>
              <Text accessibilityRole="header" style={[text(25, berryFonts.titre), styles.titre]}>Mes quêtes</Text>
              <BoutonRond petit icone="reglages" label="Paramètres rapides" onPress={p.ouvrirReglages} />
            </View>
            <View style={[styles.boite, { transform: [{ scale: echelle }] }]}>
              <BoiteBonbons nombre={reste} label={ilReste} onTenir={setTenu} />
            </View>
          </View>
        </View>

        <View style={[styles.colonne, styles.quete]}>
          <Text style={[text(quete && quete.label.length > 22 ? 22 : 28, berryFonts.titre), styles.nom]}>{quete ? quete.label : 'Rien à faire'}</Text>
          <Text accessibilityLiveRegion="polite" style={[text(16, berryFonts.bouton), styles.phrase]}>{phrase}</Text>
          {quete && <SousQuete quete={quete} />}
          {quete && <BoutonLavande label="Je la fais" onPress={() => p.deposer(quete, 'faire', 'finies')} style={styles.faire} />}
          <View style={styles.liens}>
            {p.listes.faire.length > 1 && <LienDiscret label="Une autre" onPress={p.autre} vague={CALME.vague} couleur={lavande.lien} />}
            {quete && <LienDiscret label="Ça coince" onPress={() => p.deposer(quete, 'faire', 'coince')} vague={CALME.vague} couleur={lavande.lien} />}
            <LienDiscret label="Toutes mes quêtes" onPress={p.voirListe} vague={CALME.vague} couleur={lavande.lien} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function ToutesMesQuetes(p: ProprietesPage & { retour: () => void }) {
  const { listes, glissement: { geste, enMain, survol }, retour } = p;
  const { text } = useBerryStyle();
  const mot = useMotBonbon();
  const haut = useSafeAreaInsets().top;
  const { bonbonsCurrent, bonbonsMax, hideIfLow } = useStore();
  const [onglet, setOnglet] = useState<Onglet>('faire');

  useEffect(() => {
    const abonnement = BackHandler.addEventListener('hardwareBackPress', () => { retour(); return true; });
    return () => abonnement.remove();
  }, [retour]);

  // La quête touchée devient celle de la première page. Si elle coinçait, elle revient dans « À faire ».
  const choisir = (q: Quete) => {
    if (onglet === 'coince') p.deposer(q, 'coince', 'faire');
    p.choisir(q.id);
    retour();
  };

  return (
    <View ref={geste.page} collapsable={false} style={[styles.page, { paddingTop: haut }]}>
      <ScrollView ref={geste.defilement} onScroll={geste.onScroll} scrollEventThrottle={16} scrollEnabled={!enMain} contentContainerStyle={[styles.contenu, styles.colonne, styles.liste]}>
        <View style={styles.enteteListe}>
          <Pressable accessibilityRole="button" accessibilityLabel="Retour" onPress={retour} style={styles.fleche}>
            <Svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke={lavande.titre} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><Path d="M15 5l-7 7 7 7" /></Svg>
          </Pressable>
          <Text accessibilityRole="header" style={[text(23, berryFonts.titre), styles.titre]}>Toutes mes quêtes</Text>
          <BoutonRond petit icone="reglages" label="Paramètres rapides" onPress={p.ouvrirReglages} />
        </View>
        {!!p.message && <Text style={[text(15, berryFonts.bouton), styles.phrase]}>{p.message}</Text>}
        <Carnet
          listes={listes} onglet={onglet} onOnglet={setOnglet} variation={p.variation} glissement={p.glissement}
          deposer={p.deposer} toucher={choisir} modifier={p.modifier}
        >
          <AjouterLavande label="Une quête" onPress={p.ajouter} style={styles.ajouter} />
          <View style={styles.liens}>
            <LienDiscret label="Ma liste du jour" onPress={p.noter} vague={CALME.vague} couleur={lavande.lien} />
            <LienDiscret label="Mes routines" onPress={p.ouvrirRoutines} vague={CALME.vague} couleur={lavande.lien} />
            <LienDiscret label="Mon planning" onPress={() => p.aller('Planning')} vague={CALME.vague} couleur={lavande.lien} />
            <LienDiscret label="Idées de pause" onPress={p.ouvrirIdees} vague={CALME.vague} couleur={lavande.lien} />
          </View>
          <Text style={[text(16.5, berryFonts.bouton), styles.reste]}>
            {hideIfLow && estBas(bonbonsCurrent, bonbonsMax) ? 'Vas-y doucement aujourd’hui' : bonbonsCurrent < 0 ? `Tu es à ${mot(bonbonsCurrent)}` : `Il te reste ${mot(bonbonsCurrent)}`}
          </Text>
        </Carnet>
        <Supplements {...p.supplements} titre={lavande.titre} doux={lavande.doux} />
      </ScrollView>
      <Fantome enMain={enMain} vise={!!survol} geste={geste} variation={enMain ? p.variation(enMain.quete) : 0} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: lavande.fond },
  contenu: { flexGrow: 1, paddingBottom: 40 },
  // La nappe est plus large que l'écran : on la centre et on coupe les côtés. Au-dessus, sa couleur va jusqu'en haut.
  table: { overflow: 'hidden', backgroundColor: '#F6C9D6' },
  nappe: { position: 'absolute', left: '50%', height: NAPPE.h, pointerEvents: 'none' },
  plein: { width: '100%', height: '100%' },
  colonne: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  entete: { height: 66, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 21, paddingRight: 15 },
  titre: { flex: 1, color: lavande.titre },
  boite: { alignSelf: 'center', marginBottom: NAPPE.h - 66 - BOITE.h },
  quete: { alignItems: 'center', gap: 6, paddingHorizontal: 20, paddingTop: 14 },
  nom: { textAlign: 'center', color: lavande.texte },
  phrase: { textAlign: 'center', color: lavande.doux },
  faire: { width: 305, maxWidth: '100%', marginTop: 14 },
  liens: { width: '100%', marginTop: 18, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-evenly', gap: 12 },
  liste: { paddingHorizontal: 14, gap: 12 },
  enteteListe: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 6 },
  fleche: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  ajouter: { alignSelf: 'center', width: 200, marginTop: 12 },
  reste: { textAlign: 'center', color: lavande.texte, paddingTop: 16, paddingBottom: 10 },
});
