import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, ScrollView, Text, View } from '../../nuit/rn';
import { useNavigation } from '@react-navigation/native';
import Svg, { Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { Fleche } from '../boutons';
import { FondImage } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { VISUELS } from '../boutons/visuels';
import { BoutonLavande } from '../quetes/BoutonsLavande';
import { Cadre, LARGEUR_MAX, useMesures, usePage, useRetour } from './Cadre';
import { boutonCalme, GabaritCalme, ListeCalme } from './Calme';
import { CarteMonde } from './Carte';
import { DECOR } from './dessins';
import { COLLECTION, IdMonde } from './exemples';
import { BoutonReglages, Bulle } from './Tetes';

const gagnees = COLLECTION.filter(m => m.finies === m.total).length;
const COMPTE = `${gagnees} carte${gagnees > 1 ? 's' : ''} gagnée${gagnees > 1 ? 's' : ''} sur\u00A0${COLLECTION.length}`;

/** Les six places d'une page du classeur : centre et haut de la carte, inclinaison. */
export const PLACES = [
  { x: 134, y: 33, angle: -1.5 }, { x: 267, y: 33, angle: 1.4 },
  { x: 132, y: 224, angle: 1.2 }, { x: 269, y: 224, angle: -1.2 },
  { x: 134, y: 414, angle: -1.2 }, { x: 266, y: 414, angle: 1.4 },
];
const RUBANS = [{ x: 133, y: 38, angle: -4 }, { x: 269, y: 229, angle: 5 }, { x: 133, y: 419, angle: -4 }];

interface Page { montre: IdMonde; montrer: (monde: IdMonde) => void; aide: () => void; mondes: () => void }

/** Écran 3. « Ma collection » */
export function EcranCollection() {
  const nav = useNavigation() as any;
  const { calm } = useBerryStyle();
  const [montre, montrer] = useState<IdMonde>('douceur');
  useRetour(() => nav.navigate('Jardin'));
  const page: Page = { montre, montrer, mondes: () => nav.navigate('Mondes'), aide: () => nav.navigate('Safe Place', { initialTab: 'crise' }) };
  return <Cadre>{calm ? <Calme {...page} /> : <Normale {...page} />}</Cadre>;
}

/** Le jardin de jour, derrière le classeur. */
export function DecorDeJour() {
  const [page, setPage] = useState({ l: 0, h: 0 });
  const l = Math.max(page.l, (page.h * 786) / 1704);
  const h = (l * 1704) / 786;
  // Sur un téléphone, l'arbre et les fanions partent du haut. Sur un écran large, on montre le milieu.
  const top = page.h - h > -150 ? 0 : (page.h - h) / 2;
  return (
    <View style={styles.decor} onLayout={({ nativeEvent: { layout } }) => setPage({ l: layout.width, h: layout.height })}>
      {page.l > 0 && <Image source={DECOR.jour} accessible={false} style={{ position: 'absolute', left: (page.l - l) / 2, top, width: l, height: h }} />}
    </View>
  );
}

/** La bulle du haut : son étiquette et le compte des cartes. */
export function BulleCompte({ nom, children }: { nom: string; children: string }) {
  const { text } = useBerryStyle();
  return <Bulle nom={nom} style={styles.bulle}><Text style={[text(16, berryFonts.bouton), styles.compte]}>{children}</Text></Bulle>;
}

export function Ruban({ x, y, angle, largeur = 50, k }: { x: number; y: number; angle: number; largeur?: number; k: number }) {
  const h = largeur * 0.37;
  return <Image source={imageNette(VISUELS.ruban[0].source)} accessible={false} resizeMode="stretch" style={{ position: 'absolute', left: (x - largeur / 2) * k, top: (y - h / 2) * k, width: largeur * k, height: h * k, transform: [{ rotate: `${angle}deg` }] }} />;
}

function Normale({ aide }: Page) {
  const { bientot } = usePage();
  const { k, haut } = useMesures();
  const [page, setPage] = useState(0);
  const cartes = COLLECTION.slice(page * 6, page * 6 + 6);
  return (
    <View style={styles.page}>
      <DecorDeJour />
      <ScrollView contentContainerStyle={{ paddingTop: Math.max(haut, 14), paddingBottom: 20 }}>
        <View style={styles.colonne}>
          <View style={styles.haut}>
            <BulleCompte nom="Ma collection">{COMPTE}</BulleCompte>
            <View style={styles.reglages}><BoutonReglages /></View>
          </View>
          <View style={{ height: 650 * k }}>
            <View accessibilityRole="tablist">
              <OngletCote k={k} label="Chapitres" haut={41} long={112} actif onPress={() => {}} />
              <OngletCote k={k} label="Moi et…" haut={164} long={100} onPress={bientot} />
              <OngletCote k={k} label="SOS" haut={275} long={82} onPress={aide} />
            </View>
            <Image source={imageNette(DECOR.classeurGrand)} accessible={false} style={[styles.classeur, { width: 360 * k, height: 650 * k }]} />
            <Svg width={360 * k} height={650 * k} viewBox="0 0 360 650" fill="none" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" style={styles.classeur}>
              <Path d="M200 211l3 7 8 .6-6 5.4 2 8-7-4-7 4 2-8-6-5.4 8-.6z" stroke="#EE93B8" />
              <Path d="M65 405q-3 4 1 7t1 8q-2 3 3 6" stroke="#7DB7E8" />
              <Path d="M321 405q7 3 3 8t0 7q3 4 0 8" stroke="#F0B95B" />
            </Svg>
            {cartes.map((m, i) => (
              <View key={m.id} style={{ position: 'absolute', left: (PLACES[i].x - 63) * k, top: (PLACES[i].y - 1) * k, transform: [{ rotate: `${PLACES[i].angle}deg` }] }}>
                <CarteMonde monde={m} largeur={127 * k} />
              </View>
            ))}
            {RUBANS.slice(0, Math.ceil(cartes.length / 2)).map(r => <Ruban key={r.y} {...r} k={k} />)}
            {page === 0
              ? <Fleche sens="droite" label="Les autres cartes" onPress={() => setPage(1)} style={[styles.fleche, { left: 342 * k - 23, top: 607 * k - 25 }]} />
              : <Fleche sens="gauche" label="Les premières cartes" onPress={() => setPage(0)} style={[styles.fleche, { left: 48 * k - 23, top: 607 * k - 25 }]} />}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

/** Un onglet couché sur le côté droit du classeur. */
function OngletCote({ label, haut, long, actif, onPress, k }: { label: string; haut: number; long: number; actif?: boolean; onPress: () => void; k: number }) {
  const { text } = useBerryStyle();
  const l = long * k;
  const h = 46 * k;
  const police = text(14.5, berryFonts.bouton);
  const fontSize = Math.min(police.fontSize!, (l - 14) / label.length / (police.fontFamily === berryFonts.dyslexia ? 0.74 : 0.56));
  return (
    <Pressable
      accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: !!actif }} aria-selected={!!actif} onPress={onPress}
      style={{ position: 'absolute', left: (actif ? 341 : 338) * k, top: haut * k, width: Math.max(44, h), height: l }}
    >
      <View style={{ position: 'absolute', left: (h - l) / 2, top: (l - h) / 2, width: l, height: h, transform: [{ rotate: '90deg' }], paddingBottom: 10 * k, alignItems: 'center', justifyContent: 'center' }}>
        <FondImage visuels={actif ? VISUELS.ongletActif : VISUELS.onglet} taille={{ l, h }} />
        <Text numberOfLines={1} style={[police, { fontSize, lineHeight: fontSize * 1.35, color: actif ? c.titre : c.texte }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

function Calme({ montre, montrer, mondes }: Page) {
  const [liste, setListe] = useState(false);
  const place = COLLECTION.findIndex(m => m.id === montre);
  const carte = COLLECTION[place];
  if (liste) return <ListeCalme titre="Toutes les cartes" lignes={COLLECTION} choisie={montre} choisir={m => montrer(m.id)} retour={() => setListe(false)} />;
  return (
    <GabaritCalme
      entete="Ma collection" dessin={<CarteMonde monde={carte} largeur={184} taille={20} />} bas={67} titre={carte.nom} phrase={COMPTE}
      liens={[{ label: 'Toutes les cartes', onPress: () => setListe(true) }, { label: 'Mes petits mondes', onPress: mondes }]}
    >
      <BoutonLavande label="Une autre carte" onPress={() => montrer(COLLECTION[(place + 1) % COLLECTION.length].id)} style={boutonCalme} />
    </GabaritCalme>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden', backgroundColor: '#A8D3FA' },
  decor: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  colonne: { width: '100%', maxWidth: LARGEUR_MAX, alignSelf: 'center' },
  haut: { minHeight: 64, paddingLeft: 66, paddingRight: 66 },
  bulle: { minHeight: 70, marginTop: 4, marginBottom: -10, paddingTop: 18 },
  compte: { textAlign: 'center', color: c.bulle },
  reglages: { position: 'absolute', right: 9, top: 0 },
  classeur: { position: 'absolute', left: 0, top: 0 },
  fleche: { position: 'absolute', width: 46, height: 49.5 },
});
