import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { GUIDE } from '../../i18n/guide';
import { useTexteCommode } from '../../i18n/commode';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { imageNette } from '../boutons/imageNette';
import { LANTERNES } from '../matin/dessins';
import { NUITS } from '../matin/ressentis';
import { ONGLETS } from '../menu/MenuBas';
import { Ajuste } from '../parcours/Ajuste';
import { PageParcours } from '../parcours/PageParcours';
import { BocalBonbons } from '../quetes/BoiteBonbons';
import { MONSTRES } from '../quetes/dessins';
import { LigneQuete } from '../quetes/LigneQuete';

const PAGES = ['matin', 'energie', 'quetes', 'menu'] as const;
const RADIS = MONSTRES[2].dessins.enrage;

/** « Comment ça marche » : avant le premier matin, puis quand on veut depuis l'accueil et les Paramètres. */
export function Guide({ fini, quitter }: { fini: () => void; /** Revenir à la page d'avant le guide. */ quitter?: () => void }) {
  const { text, calm } = useBerryStyle();
  const { appLanguage, bonbonVocabulary } = useStore();
  const { t: commode } = useTexteCommode();
  const t = GUIDE[appLanguage] ?? GUIDE.fr;
  const [n, setN] = useState(0);
  const page = PAGES[n];
  const b = commode.bonbons[bonbonVocabulary][1];
  const mot = [text(16, berryFonts.bouton), styles.mot];

  const dessins = {
    matin: undefined,
    energie: <Ajuste forme={152 / 190} max={330}>{l => <View style={styles.sansAppui}><BocalBonbons nombre={9} echelle={l / 152} onTenir={() => {}} label="" /></View>}</Ajuste>,
    quetes: <Ajuste forme={1} max={300} enBas>{l => <Image source={imageNette(RADIS)} accessible={false} resizeMode="contain" style={{ width: l, height: l }} />}</Ajuste>,
    menu: <View style={styles.vide} />,
  };
  const suite = {
    matin: <View style={styles.rangee}>{NUITS.map(x => <Image key={x.id} source={LANTERNES[x.id]} accessible={false} resizeMode="contain" style={styles.lanterne} />)}</View>,
    energie: null,
    quetes: (
      <View style={styles.lignes}>
        <LigneQuete nom={t.quetes.tache} type="mission" variation={-3} />
        <LigneQuete nom={t.quetes.pause} type="repos" variation={2} />
        <Text style={mot}>{t.quetes.monstre}</Text>
      </View>
    ),
    menu: (
      <View style={[styles.lieux, calm && styles.calme]}>
        {ONGLETS.map(o => (
          <View key={o.route} accessible style={styles.lieu}>
            <Image source={o.image} accessible={false} style={styles.dessin} />
            <View style={styles.mots}>
              <Text style={[text(18, berryFonts.titre), { color: c.titre }]}>{o.nom}</Text>
              <Text style={[text(15.5, berryFonts.bouton), { color: c.texte }]}>{t.menu.lieux[o.nom]}</Text>
            </View>
          </View>
        ))}
      </View>
    ),
  };
  const aide = page === 'matin' ? t.matin.aide : page === 'menu' ? undefined : t[page].aide(b);

  return (
    <PageParcours
      cle={`guide-${page}`} titre={t[page].titre} aide={aide} titreRouge papier={page === 'menu' ? 'carte' : 'grand'} dessin={dessins[page]} court bulle={page === 'matin' ? t.matin.bulle : undefined}
      progres={{ n: n + 1, total: PAGES.length, texte: t.page(n + 1, PAGES.length) }}
      retour={n ? { label: t.retour, onPress: () => setN(n - 1) } : quitter && { label: t.retour, onPress: quitter }}
      suivant={n < PAGES.length - 1 ? { label: t.suivant, onPress: () => setN(n + 1) } : { label: t.fini, onPress: fini }}
    >
      {calm && dessins[page] && page !== 'menu' && <View style={styles.place}>{dessins[page]}</View>}
      {suite[page]}
    </PageParcours>
  );
}

const styles = StyleSheet.create({
  rangee: { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', paddingTop: 10, paddingBottom: 6 },
  lanterne: { width: 54, height: 70 },
  sansAppui: { pointerEvents: 'none' },
  vide: { height: 6 },
  lignes: { gap: 6, pointerEvents: 'none' },
  mot: { textAlign: 'center', color: c.texte, marginTop: 6 },
  place: { height: 230 },
  lieux: { marginTop: 10, gap: 4, padding: 14, borderRadius: 26, backgroundColor: c.papier, boxShadow: `0px 5px 0px ${c.ombre}` },
  calme: { boxShadow: '0px 0px 0px 2px #DDD2EA' },
  lieu: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72 },
  dessin: { width: 60, height: 60 },
  mots: { flex: 1 },
});
