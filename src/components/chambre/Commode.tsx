import { useNuit } from '../../nuit/useNuit';
import React, { useRef, useState } from 'react';
import { estBas } from '../../data/bonbonStades';
import { ImageSourcePropType, StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import Svg, { Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useTexteCommode } from '../../i18n/commode';
import { effectiveDateStr, pointFait, useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { LienDiscret } from '../boutons';
import { FondImage, Taille } from '../boutons/FondImage';
import { Visuel } from '../boutons/visuels';
import { imageNette } from '../boutons/imageNette';
import { Compte } from '../commode/Compte';
import { Conseils } from '../commode/Conseils';
import { Demain } from '../commode/Demain';
import { CALME, NORMAL } from '../commode/dessins';
import { Ouverture } from '../commode/Ouverture';
import { MOMENTS } from '../commode/preparation';
import { chiffre, lavande, useMotBonbon } from '../quetes/bonbons';
import { BocalBonbons } from '../quetes/BoiteBonbons';
import { CarteJauges } from '../jauges/CarteJauges';
import { dessinsDe } from '../jauges/dessins';

const POUTRE = require('../../../assets/chambre/poutre.webp');
const LAPIN = require('../../../assets/chambre/lapin.webp');
const CHAMPIGNON = require('../../../assets/chambre/champignon.webp');
const COMMODE = require('../../../assets/chambre/commode.webp');
const TIROIR = require('../../../assets/chambre/tiroir.webp');
const CARNET = require('../../../assets/journal/carnet.webp');

const etiquette = (source: ImageSourcePropType): Visuel[] => [{ l: 200, h: 52, source }];
const TISSUS = {
  jaune: etiquette(require('../../../assets/pages/cf-l-cloche.webp')),
  bleu: etiquette(require('../../../assets/pages/cf-l-tel.webp')),
  peche: etiquette(require('../../../assets/pages/cf-l-livre.webp')),
};

const RAYURES = Array.from({ length: 60 }, (_, i) => i);

/** Sous la chambre : le bocal du jour, posé sur la commode, et ses tiroirs. */
export function Commode({ k, largeur, haut, bas, refaire, voirJauges, montrer, onTenir }: { k: number; largeur: number; haut: number; bas: number; refaire: () => void; /** Ouvre la page des jauges, en Overstimulated. */ voirJauges: () => void; /** Fait défiler jusqu'à ce tiroir. */ montrer: (tiroir: View) => void; /** Un bonbon est tenu : la page ne défile pas. */ onTenir: (tenu: boolean) => void }) {
  const { text, calm } = useBerryStyle();
  const mot = useMotBonbon();
  const { t } = useTexteCommode();
  const { bonbonsCurrent: reste, bonbonsMax, hideIfLow, preparations, bonbonResetHour, separateGaugesEnabled, companion } = useStore();
  const fait = useStore(pointFait);
  // Une fois demain préparé, le tiroir montre ce qu'il contient.
  const pour = effectiveDateStr(bonbonResetHour, 1);
  const posees = preparations.find(p => p.pour === pour)?.quetes ?? [];
  const cache = hideIfLow && estBas(reste, bonbonsMax);
  // Le texte grand a besoin de place : la carte passe alors au-dessus du bocal.
  const police = text(15, berryFonts.bouton);
  const etroit = (police.fontSize ?? 15) > 17;
  const l = 390 * k;

  return (
    <View style={[styles.bas, { paddingTop: haut + Math.max(74, Math.min(96, 58 * k + 32)), paddingBottom: bas + 40, backgroundColor: calm ? '#FFF3F6' : '#FFDCE9' }]}>
      {calm && <View style={styles.separation} />}
      {!calm && (
        <>
          <View style={styles.rayures}>{RAYURES.map(i => <View key={i} style={[styles.rayure, { left: (14 + i * 40) * k, width: 20 * k }]} />)}</View>
          <Image source={POUTRE} accessible={false} resizeMode="stretch" style={[styles.poutre, { width: largeur, height: 40 * k }]} />
        </>
      )}
      <View style={{ width: l }}>
        <View style={[styles.pose, etroit && styles.empile, { paddingHorizontal: 24 * k }]}>
          {/* Bas, et la personne ne veut pas le voir : le bocal s’en va avec le chiffre. */}
          {!cache && (
            <View style={[{ marginBottom: -8 * k }, etroit && styles.dessous]}>
              <BocalBonbons nombre={Math.min(12, Math.abs(reste))} triste={reste < 0} echelle={k} onTenir={onTenir} label={`Le bocal : ${mot(reste)} sur ${bonbonsMax}`} />
            </View>
          )}
          <View style={[styles.droite, etroit && styles.large]}>
            <View style={styles.carte}>
              <Text style={[text(16, berryFonts.bouton), styles.texte]}>Mon énergie</Text>
              <Text style={[text(24, berryFonts.titre), styles.nombre]}>{cache ? 'doucement' : `${chiffre(reste)} sur ${bonbonsMax}`}</Text>
              <LienDiscret taille={15.5} label={fait ? 'Refaire le point' : 'Faire le point'} onPress={refaire} />
            </View>
            {!calm && !etroit && (
              <View style={[styles.objets, { gap: 4 * k }]}>
                <Image source={LAPIN} accessible={false} resizeMode="contain" style={{ width: 40 * k, height: 67 * k }} />
                <Image source={CHAMPIGNON} accessible={false} resizeMode="contain" style={{ width: 80 * k, height: 70 * k }} />
              </View>
            )}
          </View>
        </View>
        <View style={[calm ? styles.cartes : [styles.commode, { paddingTop: 36 * k, paddingHorizontal: 11 * k, paddingBottom: 14 * k }], { marginHorizontal: 14 * k, gap: 11 * k }]}>
          {!calm && <Image source={COMMODE} accessible={false} resizeMode="stretch" style={{ position: 'absolute', left: -8 * k, right: -8 * k, top: -4 * k, width: 378 * k, height: 39 * k }} />}
          {separateGaugesEnabled && (calm
            ? <Facade k={k} titre="Tête et corps" phrase="Voir mes jauges" dessin={imageNette(dessinsDe(companion).tete)} cote={62} onPress={voirJauges} />
            : <CarteJauges k={k} />)}
          <Tiroir k={k} titre={t.compte[0]} phrase={t.compte[1]} dessin={(calm ? CALME : NORMAL).loupe} tissu={TISSUS.jaune} montrer={montrer}>{() => <Compte faireLePoint={refaire} />}</Tiroir>
          <Tiroir k={k} titre={t.demain[0]} phrase={t.demain[1]} dessin={imageNette(calm ? CALME.cuillere : NORMAL.cuillere)} tissu={TISSUS.bleu} liste={posees.map(q => ({ id: q.id, nom: q.label, moment: t.moments[q.moment] }))} montrer={montrer}>
            {fermer => <Demain large={(calm ? 362 : 340) * k} fermer={fermer} />}
          </Tiroir>
          <Tiroir k={k} titre={t.conseils[0]} phrase={t.conseils[1]} dessin={CARNET} tissu={TISSUS.peche} montrer={montrer}>{() => <Conseils />}</Tiroir>
        </View>
      </View>
    </View>
  );
}

interface PropsFacade { k: number; titre: string; phrase: string; dessin: ImageSourcePropType; /** Un dessin carré, plus grand que les autres. */ cote?: number; /** La couleur de l'étiquette. */ tissu?: Visuel[]; ouvert?: boolean; onPress: () => void; ref?: React.Ref<View> }

/** Le devant d'un tiroir : le dessin, le titre et le bouton. `ouvert` : il se déplie. */
function Facade({ k, titre, phrase, dessin, cote, tissu = TISSUS.jaune, ouvert, onPress, ref }: PropsFacade) {
  const nuit = useNuit();
  const { text, calm } = useBerryStyle();
  // La poignée est dessinée dans le bas du fond, qui s'étire avec le texte : le texte s'arrête au-dessus.
  const [mots, setMots] = useState(0);
  const [taille, setTaille] = useState<Taille>();
  const sousLeTexte = calm ? 10 : Math.max(40 * k, (mots + 10) * 0.48);
  return (
    <Pressable
      ref={ref} accessibilityState={{ expanded: ouvert }} aria-expanded={ouvert}
      accessibilityRole="button" accessibilityLabel={[titre, phrase].join('. ')} onPress={onPress}
      style={({ pressed }) => [styles.tiroir, { minHeight: 108 * k, paddingBottom: sousLeTexte }, calm && styles.tiroirCalme, pressed && styles.appui]}
    >
      {!calm && <Image source={TIROIR} accessible={false} resizeMode="stretch" style={styles.plein} />}
      {/* Au milieu de toute la façade, et pas seulement du texte. */}
      <Image source={dessin} accessible={false} resizeMode="contain" style={{ width: (cote ?? 58) * k, height: (cote ?? 66) * k, marginRight: cote ? (58 - cote) * k : 0, transform: [{ translateY: (sousLeTexte - 10) / 2 }] }} />
      <View style={styles.mots} onLayout={e => setMots(e.nativeEvent.layout.height)}>
        <Text style={[text(21, berryFonts.titre), { color: c.titre }, nuit && styles.titreNuit]}>{titre}</Text>
        <View style={styles.bouton} onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}>
          <FondImage visuels={calm ? CALME.plusNuit : tissu} taille={taille} />
          <Text style={[text(16, berryFonts.bouton), styles.centre, { color: calm ? lavande.bouton : c.texte }]}>{phrase}</Text>
          {/* Dans un View : sinon il passe sous l'étiquette. */}
          <View><Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={calm ? lavande.bouton : nuit ? '#FFFFFF' : '#7A2A1C'} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round"><Path d={ouvert ? 'M4 16l8-8l8 8' : 'M4 8l8 8l8-8'} /></Svg></View>
        </View>
      </View>
    </Pressable>
  );
}

interface Prevue { id: number; nom: string; moment: string }
const COURTE = 5;

/** Ce qui est prévu, sur un papier qui sort du tiroir : le dessin du tiroir, lui, ne s'étire pas. */
function ListePrevue({ liste }: { liste: Prevue[] }) {
  const { text, calm } = useBerryStyle();
  const [tout, setTout] = useState(false);
  const reste = liste.length - COURTE;
  return (
    <View style={[styles.papier, calm && styles.papierCalme]}>
      {(tout ? liste : liste.slice(0, COURTE)).map((q, i) => (
        <View key={q.id} style={[styles.prevue, i > 0 && styles.couture]}>
          <Text style={[text(16, berryFonts.bouton), styles.nomPrevu]}>{q.nom}</Text>
          <Text style={[text(14, berryFonts.bouton), { color: c.secondaire }]}>{q.moment}</Text>
        </View>
      ))}
      {reste > 0 && <LienDiscret taille={15} label={tout ? 'Montrer moins' : reste > 1 ? `Voir les ${reste} autres` : 'Voir la dernière'} onPress={() => setTout(!tout)} />}
    </View>
  );
}

/** Tout le tiroir se touche, pour l'ouvrir et le refermer. Son contenu se déplie dessous, sans changer de page. */
function Tiroir({ montrer, liste = [], children, ...devant }: Omit<PropsFacade, 'ouvert' | 'onPress' | 'ref'> & { liste?: Prevue[]; montrer: (tiroir: View) => void; children: (fermer: () => void) => React.ReactNode }) {
  const facade = useRef<View>(null);
  const [ouvert, setOuvert] = useState(false);
  const defiler = () => { if (facade.current) montrer(facade.current); };
  const basculer = () => { if (ouvert) defiler(); setOuvert(!ouvert); };
  return (
    <View>
      <Facade {...devant} ref={facade} ouvert={ouvert} onPress={basculer} />
      {!ouvert && !!liste.length && <ListePrevue liste={liste} />}
      <Ouverture ouvert={ouvert} onPret={defiler}>{children(basculer)}</Ouverture>
    </View>
  );
}

const styles = StyleSheet.create({
  titreNuit: { color: '#FFFFFF' },
  bas: { alignItems: 'center', overflow: 'hidden' },
  plein: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  rayures: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, pointerEvents: 'none' },
  rayure: { position: 'absolute', top: 0, bottom: 0, backgroundColor: '#FFD0E1' },
  separation: { position: 'absolute', left: 0, right: 0, top: 0, height: 14, backgroundColor: c.blanc, borderBottomWidth: 3, borderColor: '#DDD2EA' },
  poutre: { position: 'absolute', left: 0, top: 0 },
  pose: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, zIndex: 1 },
  empile: { flexDirection: 'column-reverse', alignItems: 'center' },
  dessous: { marginTop: 6 },
  droite: { flex: 1, alignSelf: 'stretch', justifyContent: 'space-between', gap: 6 },
  large: { flex: 0, alignSelf: 'center', minWidth: 230 },
  objets: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', marginBottom: -3 },
  carte: { alignItems: 'center', paddingHorizontal: 8, paddingTop: 11, borderRadius: 24, backgroundColor: c.blanc, boxShadow: '0px 5px 0px #F4B9D6' },
  texte: { color: c.texte, textAlign: 'center' },
  nombre: { color: c.titre, textAlign: 'center' },
  cartes: { marginTop: 14 },
  tiroir: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingLeft: 22, paddingRight: 14, paddingTop: 10 },
  tiroirCalme: { borderRadius: 24, borderWidth: 2, borderColor: '#DDD2EA', backgroundColor: c.blanc },
  appui: { transform: [{ translateY: 3 }], opacity: 0.88 },
  mots: { flex: 1, gap: 2 },
  bouton: { alignSelf: 'flex-start', minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 13, paddingTop: 6, paddingBottom: 9 },
  centre: { textAlign: 'center' },
  papier: { marginTop: -6, marginHorizontal: 20, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6, borderBottomLeftRadius: 18, borderBottomRightRadius: 18, backgroundColor: '#FFF6DC', boxShadow: '0px 4px 0px #EBCB8A' },
  papierCalme: { backgroundColor: c.blanc, boxShadow: '0px 4px 0px #DDD2EA' },
  prevue: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 10 },
  couture: { borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#EBCB8A' },
  nomPrevu: { flex: 1, color: c.texte },
  commode: { backgroundColor: c.blanc, borderRadius: 16, boxShadow: '0px 7px 0px #F0C6D8' },
});
