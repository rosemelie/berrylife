import { useNuit } from '../../nuit/useNuit';
import React, { useRef, useState } from 'react';
import { estBas } from '../../data/bonbonStades';
import { ImageSourcePropType, StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useProchaine } from '../../hooks/useProchaine';
import { useTexteCommode } from '../../i18n/commode';
import { effectiveDateStr, Moment, pointFait, useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { LienDiscret } from '../boutons';
import { imageNette } from '../boutons/imageNette';
import { Compte } from '../commode/Compte';
import { Conseils } from '../commode/Conseils';
import { Demain } from '../commode/Demain';
import { CALME, NORMAL } from '../commode/dessins';
import { Ouverture } from '../commode/Ouverture';
import { MOMENTS } from '../commode/preparation';
import { chiffre, lavande, useMotBonbon } from '../quetes/bonbons';
import { majuscule, nomJour } from '../../data/planning';
import { BocalBonbons } from '../quetes/BoiteBonbons';
import { CarteJauges } from '../jauges/CarteJauges';
import { dessinsDe } from '../jauges/dessins';

const POUTRE = require('../../../assets/chambre/poutre.webp');
const LAPIN = require('../../../assets/chambre/lapin.webp');
const CHAMPIGNON = require('../../../assets/chambre/champignon.webp');
const COMMODE = require('../../../assets/chambre/commode.webp');
const TIROIR = require('../../../assets/chambre/tiroir.webp');
const POIGNEE = require('../../../assets/chambre/poignee.webp');
const CALENDRIER = require('../../../assets/chambre/calendrier.webp');

const RAYURES = Array.from({ length: 60 }, (_, i) => i);

/** Sous la chambre : le bocal du jour, posé sur la commode, et ses tiroirs. */
export function Commode({ k, largeur, haut, bas, refaire, voirQuete, voirJauges, montrer, onTenir, calendrier }: { k: number; largeur: number; haut: number; bas: number; refaire: () => void; /** Ouvre cette quête, seule. */ voirQuete: (id?: number) => void; /** Ouvre la page des jauges, en Overstimulated. */ voirJauges: () => void; /** Fait défiler jusqu'à ce tiroir. */ montrer: (tiroir: View) => void; /** Un bonbon est tenu : la page ne défile pas. */ onTenir: (tenu: boolean) => void; /** Ouvre le calendrier. */ calendrier: () => void }) {
  const { text, calm } = useBerryStyle();
  const mot = useMotBonbon();
  const { t, jourLong } = useTexteCommode();
  const { bonbonsCurrent: reste, bonbonsMax, hideIfLow, preparations, bonbonResetHour, separateGaugesEnabled, companion } = useStore();
  const fait = useStore(pointFait);
  // Une fois demain préparé, le tiroir montre ce qu'il contient.
  const pour = effectiveDateStr(bonbonResetHour, 1);
  const posees = preparations.find(p => p.pour === pour)?.quetes ?? [];
  const s = useStore();
  const prochaine = useProchaine();
  // Le prochain rendez-vous, écrit sous le petit calendrier.
  const jour = effectiveDateStr(bonbonResetHour);
  const rdv = [...s.evenements].filter(x => x.date >= jour).sort((a, b) => a.date.localeCompare(b.date) || (a.heure ?? '').localeCompare(b.heure ?? ''))[0];
  const quand = rdv && (rdv.date === jour ? 'Aujourd’hui' : majuscule(nomJour(rdv.date)));
  const cache = hideIfLow && estBas(reste, bonbonsMax);
  // Le texte grand a besoin de place : la carte passe alors au-dessus du bocal.
  const police = text(15, berryFonts.bouton);
  const etroit = (police.fontSize ?? 15) > 17;
  const l = 390 * k;

  const petit = (
    <Pressable accessibilityRole="button" accessibilityLabel={rdv ? `Mon calendrier. Prochain : ${rdv.nom}, ${nomJour(rdv.date)}` : 'Mon calendrier'} onPress={calendrier} style={({ pressed }) => [styles.petit, pressed && styles.appui]}>
      <Image source={CALENDRIER} accessible={false} resizeMode="contain" style={{ width: 62 * k, height: 60 * k }} />
      <View style={styles.date}><Text numberOfLines={1} style={[text(12.5, berryFonts.titre), { color: c.titre }]}>{quand ?? 'Calendrier'}</Text></View>
    </Pressable>
  );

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
              <LienDiscret taille={15.5} label={fait ? 'Refaire le questionnaire' : 'Faire le questionnaire'} onPress={refaire} />
            </View>
            {!calm && !etroit && (
              <View style={[styles.objets, { gap: 4 * k }]}>
                <Image source={LAPIN} accessible={false} resizeMode="contain" style={{ width: 40 * k, height: 67 * k }} />
                {petit}
                <Image source={CHAMPIGNON} accessible={false} resizeMode="contain" style={{ width: 56 * k, height: 49 * k }} />
              </View>
            )}
            {/* Sans les décorations (écran calme, grandes lettres), le calendrier reste là. */}
            {(calm || etroit) && <View style={styles.objets}>{petit}</View>}
          </View>
        </View>
        <View style={[calm ? styles.cartes : [styles.commode, { paddingTop: 36 * k, paddingHorizontal: 11 * k, paddingBottom: 14 * k }], { marginHorizontal: 14 * k, gap: (calm ? 11 : 19) * k }]}>
          {!calm && <Image source={COMMODE} accessible={false} resizeMode="stretch" style={{ position: 'absolute', left: -8 * k, right: -8 * k, top: -4 * k, width: 378 * k, height: 39 * k }} />}
          {separateGaugesEnabled && (calm
            ? <Facade k={k} titre="Tête et corps" phrase="Voir mes jauges" dessin={imageNette(dessinsDe(companion).tete)} cote={62} onPress={voirJauges} />
            : <CarteJauges k={k} />)}
          {/* De ce qui presse à ce qui peut attendre : maintenant, demain, puis comprendre. */}
          <Facade k={k} titre={t.prochaine[0]} phrase={prochaine?.label ?? t.prochaine[fait || !s.morningQuiz ? 1 : 2]} dessin={(calm ? CALME : NORMAL).drapeau} onPress={() => voirQuete(prochaine?.id)} />
          <Tiroir k={k} titre={t.demain[0]} phrase={jourLong(pour)} dessin={imageNette(calm ? CALME.cuillere : NORMAL.cuillere)} liste={posees.map(q => ({ id: q.id, nom: q.label, moment: q.moment }))} montrer={montrer}>
            {fermer => <Demain large={(calm ? 362 : 340) * k} fermer={fermer} />}
          </Tiroir>
          <Tiroir k={k} titre={t.compte[0]} phrase={t.compte[1]} dessin={(calm ? CALME : NORMAL).loupe} montrer={montrer}>{() => <Compte faireLePoint={refaire} />}</Tiroir>
          <Tiroir k={k} titre={t.conseils[0]} phrase={t.conseils[1]} dessin={(calm ? CALME : NORMAL).mot} montrer={montrer}>{() => <Conseils />}</Tiroir>
        </View>
      </View>
    </View>
  );
}

interface PropsFacade { k: number; titre: string; phrase: string; dessin: ImageSourcePropType; /** Un dessin carré, plus grand que les autres. */ cote?: number; ouvert?: boolean; onPress: () => void; ref?: React.Ref<View> }

/** Le devant d'un tiroir : le dessin, le titre et le bouton. `ouvert` : il se déplie. */
function Facade({ k, titre, phrase, dessin, cote, ouvert, onPress, ref }: PropsFacade) {
  const nuit = useNuit();
  const { text, calm } = useBerryStyle();
  return (
    <Pressable
      ref={ref} accessibilityState={{ expanded: ouvert }} aria-expanded={ouvert}
      accessibilityRole="button" accessibilityLabel={[titre, phrase].join('. ')} onPress={onPress}
      style={({ pressed }) => [styles.tiroir, { minHeight: 88 * k }, calm && styles.tiroirCalme, pressed && styles.appui]}
    >
      {!calm && <Image source={TIROIR} accessible={false} resizeMode="stretch" style={styles.plein} />}
      {/* La poignée dépasse du bord du bas : le tiroir reste peu haut. */}
      {!calm && <Image source={POIGNEE} accessible={false} resizeMode="contain" style={{ position: 'absolute', left: '50%', bottom: -13 * k, width: 54 * k, height: 26 * k, marginLeft: -27 * k }} />}
      <Image source={dessin} accessible={false} resizeMode="contain" style={{ width: (cote ?? 58) * k, height: (cote ?? 60) * k, marginRight: cote ? (58 - cote) * k : 0 }} />
      <View style={styles.mots}>
        <Text style={[text(21, berryFonts.titre), { color: c.titre }, nuit && styles.titreNuit]}>{titre}</Text>
        <Text style={[text(16.5, berryFonts.bouton), { color: c.texte }]}>{phrase}</Text>
      </View>
    </Pressable>
  );
}

interface Prevue { id: number; nom: string; moment: Moment }

/** Ce qui est prévu, rangé par moment. Le papier reste ouvert tant qu'il y a quelque chose. */
function ListePrevue({ liste }: { liste: Prevue[] }) {
  const { text, calm } = useBerryStyle();
  const { t } = useTexteCommode();
  return (
    <View style={[styles.papier, calm && styles.papierCalme]}>
      {MOMENTS.map(m => [m, liste.filter(q => q.moment === m)] as const).filter(([, l]) => l.length).map(([m, l], i) => (
        <View key={m} style={[styles.moment, i > 0 && styles.couture]}>
          <Text accessibilityRole="header" style={[text(17, berryFonts.titre), { color: c.titre }]}>{t.moments[m]}</Text>
          {l.map(q => <Text key={q.id} style={[text(16, berryFonts.bouton), styles.nomPrevu]}>{q.nom}</Text>)}
        </View>
      ))}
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
  petit: { alignItems: 'center' },
  date: { marginTop: -4, paddingHorizontal: 8, paddingVertical: 1, borderRadius: 10, backgroundColor: c.blanc },
  tiroir: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingLeft: 20, paddingRight: 12, paddingTop: 10, paddingBottom: 14, zIndex: 1 },
  tiroirCalme: { borderRadius: 24, borderWidth: 2, borderColor: '#DDD2EA', backgroundColor: c.blanc },
  appui: { transform: [{ translateY: 3 }], opacity: 0.88 },
  mots: { flex: 1, gap: 2 },
  papier: { marginTop: -6, marginHorizontal: 20, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6, borderBottomLeftRadius: 18, borderBottomRightRadius: 18, backgroundColor: '#FFF6DC', boxShadow: '0px 4px 0px #EBCB8A' },
  papierCalme: { backgroundColor: c.blanc, boxShadow: '0px 4px 0px #DDD2EA' },
  moment: { paddingVertical: 8, gap: 4 },
  couture: { borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#EBCB8A' },
  nomPrevu: { color: c.texte, paddingLeft: 12 },
  commode: { backgroundColor: c.blanc, borderRadius: 16, boxShadow: '0px 7px 0px #F0C6D8' },
});
