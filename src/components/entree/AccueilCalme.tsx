import React, { useRef, useState } from 'react';
import { useStore } from '../../store/useStore';
import { Animated, StyleSheet } from 'react-native';
import { Image, View } from '../../nuit/rn';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMouvementReduit } from '../../hooks/useSansAnimation';
import { useTexteEntree } from '../../hooks/useTexteEntree';
import { phrasesDeCherie } from '../../i18n/authScreen';
import { imageNette } from '../boutons/imageNette';
import { BulleCherie } from './BulleCherie';
import { CherieBol, FORME } from './CherieBol';
import { Dessin, ZoneCaresse } from './objets';
import { ObjetAGlisser, Point } from './ObjetAGlisser';
import { useSoins } from './useSoins';

const LOGO = require('../../../assets/entree/logo.webp');
const TABLE = require('../../../assets/accueil-calme/table.webp');
const CUILLERE_VIDE = require('../../../assets/accueil-calme/cuillere.webp');
const CUILLERE_PLEINE = require('../../../assets/accueil-calme/cuillere-pleine.webp');
const VERRES = [
  require('../../../assets/accueil-calme/verre-plein.webp'),
  require('../../../assets/accueil-calme/verre-moitie.webp'),
  require('../../../assets/accueil-calme/verre-presque-vide.webp'),
];

// Tailles de la maquette, multipliées par `z`. `x` part du milieu de l'écran, `y` du fond de la table.
const NAPPE = { l: 1100, h: 132, bord: 104 };
const VERRE = { x: -186, y: 26, width: 50, height: 67.2 };
const CUILLERE = { x: 126, y: 12, width: 80, height: 81 };
/** Le point qui touche la bouche : bord du verre, creux de la cuillère une fois tournée. */
const BOUT_VERRE = { x: 36, y: 6 };
const BOUT_CUILLERE = { x: 36.5, y: 15 };
const ANGLE_CUILLERE = '38deg';
const DROIT = new Animated.Value(0);
/** Les épaules de Chérie arrivent au fond de la table à cette part de sa largeur. */
const EPAULES = 316 / 360;
/** Pas la place (téléphone couché) : on ne montre ni Chérie, ni ses affaires. */
const CHERIE_MIN = 120;
/** Entre la nappe et le nom de Chérie. */
const ECART = 21;

interface Props {
  page: { l: number; h: number };
  /** Une phrase fixe. Sinon la bulle suit ce que Chérie dit quand on s'occupe d'elle. */
  phrase?: string;
  /** Place gardée sous la nappe sur un téléphone. */
  reserve: number;
  /** Les boutons, sous la bulle. */
  children: React.ReactNode;
}

/**
 * Première page en Overstimulated : Chérie à table, son bol entre les bras. On s'occupe d'elle comme
 * en Normal. Rien ne bouge tout seul : elle mâche quand on la nourrit, et rebondit sous une caresse.
 */
export function AccueilCalme({ page, phrase, reserve, children }: Props) {
  const t = useTexteEntree();
  // Avec « Cacher la nourriture » : pas de cuillère à donner. Le bol d'étoiles reste à dessiner.
  const discret = useStore(s => !!s.tcaModeDepuis);
  const bol = discret ? 'etoiles' : 'soupe';
  const mouvement = !useMouvementReduit();
  const insets = useSafeAreaInsets();
  const [contenu, setContenu] = useState(0);
  const [trempee, setTrempee] = useState(false);
  const pleine = useRef(false);
  const tremper = (oui: boolean) => { pleine.current = oui; setTrempee(oui); };

  const utile = page.h - insets.top - insets.bottom;
  const tablette = page.l >= 700 && page.h >= 1000;
  const petit = page.h < 700;
  const z = tablette ? 1.4 : petit ? 0.8 : 1;
  const ecart = tablette ? 44 : petit ? 12 : ECART;

  // Si le texte est grand, la bulle et les boutons prennent plus de place et la table monte.
  const bord = page.h - insets.bottom - Math.max(tablette ? 330 : petit ? 0 : reserve + 0.16 * Math.max(0, utile - 760), ecart + contenu);
  const fond = bord - NAPPE.bord * z;

  const logo = tablette ? { l: 336, haut: 34 } : petit ? { l: 166, haut: 10 } : utile >= 800 ? { l: 240, haut: 34 } : { l: 198, haut: 12 };
  const hautLogo = logo.haut + insets.top;
  const hauteurLogo = (logo.l * 590) / 1219;
  const l = Math.min((fond - hautLogo - hauteurLogo - 1) / EPAULES, page.l, 640);
  const h = l * FORME;
  const avecCherie = l >= CHERIE_MIN;
  const milieu = page.l / 2;
  const haut = fond - EPAULES * l;
  const bouche = { x: milieu, y: haut + 0.505 * h };

  const place = (o: Point) => ({ x: milieu + o.x * z, y: fond + o.y * z });
  const taille = (o: { width: number; height: number }) => ({ width: o.width * z, height: o.height * z });
  const point = (p: Point) => ({ x: p.x * z, y: p.y * z });
  const trajet = (objet: Point, bout: Point) => {
    const p = place(objet);
    return { x: bouche.x - p.x - bout.x * z, y: bouche.y - p.y - bout.y * z };
  };
  const soins = useSoins({
    bol, sansDemande: discret, sansAnimation: true, enBoucle: true, montrerCuillere: true,
    cuillereABouche: trajet(CUILLERE, BOUT_CUILLERE), verreABouche: trajet(VERRE, BOUT_VERRE),
  });

  // La cuillère se remplit en passant au-dessus du bol. La zone est large : aller droit vers la bouche suffit.
  const suivreCuillere = (p: Point | null) => {
    if (!p) return tremper(false);
    if (!pleine.current && Math.abs(p.x - milieu) < 0.32 * l && p.y > bouche.y + 0.08 * h && p.y < haut + 0.93 * h) tremper(true);
  };
  const commun = {
    bouche, portee: 0.2 * l, actif: soins.actif, sansAnimation: true, angle: DROIT, pivot: 'center',
    onProche: (proche: boolean) => soins.setHumeur(proche ? 'faim' : 'normal'),
  };
  const cuilleree = trempee || soins.cuillereEnBouche;
  const largeurNappe = NAPPE.l * z;

  return (
    <>
      <View style={[StyleSheet.absoluteFill, styles.dessins]} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={[styles.bas, { top: bord }]} />
        {(page.l > largeurNappe ? [0, -1, 1] : [0]).map(cote => (
          // Écran plus large que la nappe : elle continue en miroir.
          <Image
            key={cote} source={imageNette(TABLE)} accessible={false} resizeMode="stretch"
            style={{
              position: 'absolute', top: fond, left: milieu + (cote - 0.5) * largeurNappe, width: largeurNappe, height: NAPPE.h * z,
              transform: [{ scaleX: cote ? -1 : 1 }],
            }}
          />
        ))}
        {avecCherie && (
          <View style={{ position: 'absolute', left: milieu - l / 2, top: haut, width: l, height: h }}>
            <CherieBol humeur={soins.humeur} caresses={soins.caresses} mouvement={mouvement} largeur={l} />
          </View>
        )}
      </View>

      <Image
        source={LOGO} accessibilityRole="image" accessibilityLabel="Berry Life" resizeMode="stretch"
        style={{ position: 'absolute', top: hautLogo, left: milieu - logo.l / 2, width: logo.l, height: hauteurLogo }}
      />

      {avecCherie && (
        <>
          <ZoneCaresse
            label={t.caresser} pas={0.2 * l} onCaresse={soins.caresser}
            style={{ position: 'absolute', left: milieu - 0.34 * l, top: haut, width: 0.68 * l, height: 0.4 * h }}
          />
          {!discret && (
            <ObjetAGlisser
              {...commun} label={t.donnerSoupe}
              repos={place(CUILLERE)} taille={taille(CUILLERE)} bout={point(BOUT_CUILLERE)}
              position={soins.cuillere} onDonner={soins.nourrir} onBouge={suivreCuillere} pret={() => pleine.current}
            >
              <View style={[StyleSheet.absoluteFill, { transform: [{ rotate: ANGLE_CUILLERE }] }]}>
                <Dessin source={imageNette(CUILLERE_VIDE)} visible={!cuilleree} />
                <Dessin source={imageNette(CUILLERE_PLEINE)} visible={cuilleree} />
              </View>
            </ObjetAGlisser>
          )}
          <ObjetAGlisser
            {...commun} label={t.donnerABoire}
            repos={place(VERRE)} taille={taille(VERRE)} bout={point(BOUT_VERRE)}
            position={soins.verre} onDonner={soins.abreuver}
          >
            {VERRES.map((source, i) => <Dessin key={i} source={imageNette(source)} visible={i === soins.gorgees} />)}
          </ObjetAGlisser>
        </>
      )}

      <View
        onLayout={({ nativeEvent: { layout } }) => setContenu(layout.height)}
        style={[styles.contenu, { top: bord + ecart }]}
      >
        <BulleCherie texte={phrase ?? soins.phrase} phrases={phrase ? undefined : phrasesDeCherie(t, bol)} />
        {children}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  dessins: { pointerEvents: 'none', overflow: 'hidden' },
  bas: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#F3ECF8' },
  contenu: { position: 'absolute', alignSelf: 'center', width: 342, maxWidth: '94%', paddingBottom: 10, gap: 13 },
});
