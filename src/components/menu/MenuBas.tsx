import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import { useTaillePage } from '../../hooks/useTaillePage';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts } from '../../theme/berry';

const NAPPE = require('../../../assets/menu/nappe.webp');

// `route` : le nom interne de la page, gardé tel quel.
export const ONGLETS = [
  { route: 'Safe Place', nom: 'Safe Place', image: require('../../../assets/menu/safe-place.webp') },
  { route: 'Quête', nom: 'Quêtes', image: require('../../../assets/menu/quetes.webp') },
  { route: 'Planning', nom: 'Planning', image: require('../../../assets/menu/planning.webp') },
  { route: 'Accueil', nom: 'Accueil', image: require('../../../assets/menu/accueil.webp') },
  { route: 'Jardin', nom: 'Écosystème', image: require('../../../assets/menu/ecosysteme.webp') },
  { route: 'Journal', nom: 'Journal', image: require('../../../assets/menu/journal.webp') },
] as const;

/** Le menu du bas. Le compagnon s'ouvre depuis la chambre, et le Parcours depuis le Journal. */
export function MenuBas({ state, descriptors, navigation }: BottomTabBarProps) {
  const ecran = useTaillePage();
  const [mesure, setMesure] = useState(0);
  const width = mesure || ecran.width;
  const { bottom } = useSafeAreaInsets();
  const { text, calm } = useBerryStyle();
  const sombre = useStore(s => s.darkMode);
  const active = state.routes[state.index];
  if ((StyleSheet.flatten(descriptors[active.key].options.tabBarStyle) as { display?: string } | undefined)?.display === 'none') return null;

  const k = Math.min(width / 390, 1.35);
  // Les six noms tiennent chacun sur une ligne : un nom long prend plus de place qu’un court.
  const police = text(13 * Math.min(k, 1.25), berryFonts.bouton);
  const fontSize = Math.min(police.fontSize ?? 13, (Math.min(width, 620) - 24) / (police.fontFamily === berryFonts.dyslexia ? 38 : 29));
  // Le bord arrondi de la nappe passe par-dessus la page.
  const bord = calm ? 0 : 16 * k;
  const ici = ['Parcours', 'CycleTracking', 'GenderJourney'].includes(active.name) ? 'Journal' : active.name === 'Jauges' ? 'Accueil' : ['Mondes', 'Monde', 'Collection', 'AncienJardin'].includes(active.name) ? 'Jardin' : active.name;

  return (
    <View onLayout={({ nativeEvent: { layout } }) => setMesure(layout.width)} style={[styles.menu, { paddingBottom: Math.min(22, bottom) + 6, paddingTop: 4 * k + bord, marginTop: -bord }]}>
      <View style={[styles.fond, calm ? (sombre ? styles.sombre : styles.calme) : { top: bord - 10 * k }]}>
        {!calm && <Image source={NAPPE} accessible={false} resizeMode="stretch" style={{ width: '100%', height: Math.max(width / 3, 150) }} />}
      </View>
      <View accessibilityRole="tablist" style={styles.onglets}>
        {ONGLETS.map(({ route, nom, image }) => {
          const choisi = ici === route;
          const cote = (choisi && !calm ? 66 : 49) * k;
          return (
            <Pressable
              key={route} accessibilityRole="tab" accessibilityLabel={nom} accessibilityState={{ selected: choisi }} aria-selected={choisi}
              onPress={() => {
                const cible = state.routes.find(r => r.name === route);
                const evenement = navigation.emit({ type: 'tabPress', target: cible?.key, canPreventDefault: true });
                if (active.name !== route && !evenement.defaultPrevented) navigation.navigate(route);
              }}
              style={styles.onglet}
            >
              {/* Le dessin choisi dépasse en haut, sans agrandir le menu. */}
              <View style={[styles.dessin, { height: 49 * k }]}>
                <Image source={image} accessible={false} style={{ width: cote, height: cote, opacity: calm && !choisi ? 0.75 : 1 }} />
              </View>
              <Text numberOfLines={1} style={[police, styles.nom, { fontSize, lineHeight: Math.round(fontSize * 1.35) }, { color: sombre ? (choisi ? '#FFB3C4' : '#E9DDF2') : choisi ? '#A8000C' : '#5C2A1C' }]}>{nom}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  menu: { zIndex: 5 },
  fond: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden' },
  calme: { backgroundColor: '#FFFFFF', borderTopWidth: 3, borderColor: '#F6D6E2' },
  sombre: { backgroundColor: '#1a1520', borderTopWidth: 1.5, borderColor: '#3a3050' },
  onglets: { flexDirection: 'row', width: '100%', maxWidth: 620, alignSelf: 'center' },
  onglet: { flexGrow: 1, flexShrink: 1, flexBasis: 'auto', minHeight: 68, alignItems: 'center' },
  dessin: { justifyContent: 'flex-end', alignItems: 'center' },
  nom: { textAlign: 'center' },
});
