import React, { useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useTexteCommode } from '../../i18n/commode';
import { Moment } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { lavande } from '../quetes/bonbons';
import { Quete } from '../quetes/types';
import { CALME, COULEURS, NORMAL } from './dessins';

/** Comme versés à la main : chacun un peu de travers. */
const PENCHES = [-14, 19, 8, -24, 27, -6];
/** Centres des bonbons, autour du milieu de la cuillère, pour une cuillère de 112 de large. */
const PLACES: Record<number, number[][]> = {
  1: [[0, 0]],
  2: [[-16, 7], [15, -9]],
  3: [[5, -23], [-17, 6], [15, 15]],
  4: [[-12, -20], [15, -13], [-15, 10], [9, 19]],
  5: [[-9, -27], [17, -17], [-18, 0], [9, 10], [-9, 26]],
  6: [[-14, -23], [12, -29], [-20, 4], [7, -2], [-7, 28], [19, 21]],
};

interface Props {
  moment: Moment;
  quetes: Quete[];
  /** Ce que coûtent les quêtes de ce moment. */
  cout: number;
  /** Rang de la première couleur. */
  couleur: number;
  largeur: number;
  /** Hauteur de la cuillère au-dessus de l'étiquette. */
  visible: number;
  ouvrir: () => void;
  /** Seulement pour la nuit : appui long. */
  enlever?: () => void;
  confirmer?: () => void;
}

/** Une cuillère et son étiquette. Toucher l'une ou l'autre ouvre le choix. */
export function Cuillere({ moment, quetes, cout, couleur, largeur, visible, ouvrir, enlever, confirmer }: Props) {
  const { text, calm } = useBerryStyle();
  const { t, compter } = useTexteCommode();
  const [taille, setTaille] = useState<Taille>();
  const d = calm ? CALME : NORMAL;
  const f = largeur / 112;
  const nombre = Math.min(6, cout);
  const bonbon = (nombre > 3 ? 27 : 37) * f;
  const plus = quetes.length - 2;
  const texte = [text(14, berryFonts.bouton), styles.centre, { color: lavande.texte }];
  const nom = t.moments[moment];
  const lu = [nom, ...(quetes.length ? [...quetes.map(q => q.label), ...(cout ? [compter(cout)] : [])] : [t.choisir])].join(', ');

  return (
    <View style={styles.colonne}>
      <Pressable
        accessibilityRole="button" accessibilityLabel={lu}
        accessibilityActions={enlever && [{ name: 'activate' }, { name: 'enlever', label: t.enleverNuit }]}
        onAccessibilityAction={enlever && (e => (e.nativeEvent.actionName === 'enlever' ? enlever() : ouvrir()))}
        onPress={ouvrir} onLongPress={confirmer} delayLongPress={500}
        style={({ pressed }) => [styles.touche, SANS_SELECTION, pressed && styles.appui]}
      >
        <View aria-hidden style={{ width: largeur, height: visible, marginBottom: -6 }}>
          <View style={styles.coupe}>
            <Image source={imageNette(d.cuillere)} accessible={false} style={{ width: largeur, height: 290 * f }} />
          </View>
          {nombre ? PLACES[nombre].map(([x, y], i) => (
            <Image
              key={i} source={imageNette(COULEURS[(couleur + i) % COULEURS.length])} accessible={false}
              style={{ position: 'absolute', width: bonbon, height: bonbon, left: (CENTRE.x + x) * f - bonbon / 2, top: (CENTRE.y + y) * f - bonbon / 2, transform: [{ rotate: `${PENCHES[(couleur + i) % 6]}deg` }] }}
            />
          )) : <Image source={imageNette(d.plus)} accessible={false} style={{ position: 'absolute', width: 48 * f, height: 48 * f, left: (CENTRE.x - 24) * f, top: (CENTRE.y - 24) * f }} />}
        </View>
        <View style={styles.etiquette} onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}>
          <FondImage visuels={d.etiquette} taille={taille} />
          <Text style={[text(17, berryFonts.titre), styles.centre, { color: calm ? lavande.bouton : c.titre }]}>{nom}</Text>
          {cout > 6 && <Text style={texte}>{compter(cout)}</Text>}
          {quetes.slice(0, 2).map(q => <Text key={q.id} numberOfLines={2} style={texte}>{q.label}</Text>)}
          {plus > 0 && <Text style={texte}>{t.autres(plus)}</Text>}
          {!quetes.length && <Text style={texte}>{t.choisir}</Text>}
        </View>
      </Pressable>
      {/* Le web n'a pas d'actions pour le lecteur d'écran : un bouton lu, mais pas dessiné. */}
      {enlever && Platform.OS === 'web' && <Pressable accessibilityRole="button" accessibilityLabel={t.enleverNuit} onPress={enlever} style={styles.lu} />}
    </View>
  );
}

const CENTRE = { x: 49, y: 58 };
const SANS_SELECTION = Platform.OS === 'web' ? ({ userSelect: 'none', WebkitTouchCallout: 'none' } as object) : null;

const styles = StyleSheet.create({
  colonne: { flex: 1 },
  touche: { flexGrow: 1, alignItems: 'center' },
  appui: { transform: [{ translateY: 3 }], opacity: 0.88 },
  coupe: { height: '100%', overflow: 'hidden' },
  etiquette: { alignSelf: 'stretch', flexGrow: 1, minHeight: 104, paddingHorizontal: 2, paddingTop: 10, paddingBottom: 14, gap: 2 },
  centre: { textAlign: 'center' },
  lu: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
});
