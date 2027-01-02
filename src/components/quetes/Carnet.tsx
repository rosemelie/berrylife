import { nomHeure } from '../../data/planning';
import React from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { useNuit } from '../../nuit/useNuit';
import Svg, { Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonImage } from '../boutons/BoutonImage';
import { Visuel } from '../boutons/visuels';
import { lavande } from './bonbons';
import { CALME, LIGNES } from './dessins';
import { LigneQuete } from './LigneQuete';
import { importanceDe, Importance, Listes, Onglet, Quete } from './types';
import { PRIORITES } from './priorites';
import { nomEcheance } from '../../data/echeance';
import { effectiveDateStr, useStore } from '../../store/useStore';
import { useGlisser } from './useGlisser';
import { useTexteCommode } from '../../i18n/commode';

const NOMS: [Onglet, string][] = [['faire', 'À faire'], ['coince', 'Ça coince'], ['finies', 'Finies']];
const RIEN: Visuel[] = [{ l: 1, h: 1, source: { uri: 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==' } }];
/** La case choisie prend la couleur de son tissu. */
const TISSU: Record<Onglet, Visuel[]> = {
  faire: LIGNES.jaune,
  coince: [{ l: 200, h: 54, source: require('../../../assets/pages/cf-l-livre.webp'), entiere: true }],
  finies: LIGNES.verte,
};
const VIDE: Record<Onglet, string> = {
  faire: 'Rien à faire ici.',
  coince: 'Rien ne coince.',
  finies: 'Ce que tu finis viendra ici.',
};

/** Comment ranger une quête ailleurs. */
const AIDE: Record<Onglet, string> = {
  faire: 'Maintiens une quête, glisse-la en haut.',
  coince: 'Maintiens une quête, glisse-la en haut.',
  finies: 'Touche l’étoile d’une quête pour la refaire.',
};

interface Props {
  listes: Listes;
  onglet: Onglet;
  onOnglet: (o: Onglet) => void;
  variation: (q: Quete) => number;
  glissement: ReturnType<typeof useGlisser>;
  deposer: (q: Quete, depuis: Onglet, vers: Onglet) => void;
  toucher: (q: Quete) => void;
  modifier: (q: Quete) => void;
  /** Les boutons sous une quête ouverte. */
  dessous?: (q: Quete) => React.ReactNode;
  /** Sous la liste, dans la même page. */
  children?: React.ReactNode;
}

/** Les trois onglets et leur liste. En Normal, la page accroche l'en-tête en haut : voir PageNormale. */
export function Carnet(p: Props) {
  return <View><EnTeteCarnet {...p} /><ListeCarnet {...p} /></View>;
}

/** Les onglets, et la flèche qui dit où poser une quête. */
export function EnTeteCarnet({ listes, onglet, onOnglet, glissement }: Pick<Props, 'listes' | 'onglet' | 'onOnglet' | 'glissement'>) {
  const { calm, text } = useBerryStyle();
  const nuit = useNuit();
  const { geste, survol } = glissement;
  return (
    <View style={!calm && styles.enTete}>
      <View style={[styles.onglets, !calm && styles.sommaire]} accessibilityRole="tablist" accessibilityLabel="Mes quêtes">
        {NOMS.map(([id, nom], i) => {
          const actif = id === onglet;
          const label = `${nom} · ${listes[id].length}`;
          return (
            <View key={id} ref={geste.cadre(id)} collapsable={false} style={[styles.onglet, !calm && i > 0 && styles.pli, survol === id && styles.vise, survol === id && calm && styles.viseCalme]}>
              {calm ? (
                <BoutonImage
                  label={label} role="tab" selected={actif} onPress={() => onOnglet(id)}
                  visuels={CALME.onglet} visuelsChoisis={CALME.ongletActif} style={[styles.bouton, actif && styles.actif]}
                >
                  <Text style={[text(15.5, berryFonts.bouton), styles.centre, { color: lavande.bouton }]}>{label}</Text>
                </BoutonImage>
              ) : (
                <BoutonImage
                  label={label} role="tab" selected={actif} onPress={() => onOnglet(id)}
                  visuels={RIEN} visuelsChoisis={TISSU[id]} style={styles.case}
                >
                  <Text style={[text(27, berryFonts.titre), { color: actif ? c.texte : c.secondaire }]}>{listes[id].length}</Text>
                  <Text numberOfLines={1} style={[text(15.5, berryFonts.bouton), { color: actif ? c.texte : c.secondaire }]}>{nom}</Text>
                </BoutonImage>
              )}
            </View>
          );
        })}
      </View>
      {/* Toujours là : sans cette phrase, rien ne dit qu'une quête se déplace. */}
      <View style={[styles.aide, calm && styles.aideCalme]}>
        <Svg style={styles.fixe} width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={calm ? lavande.lien : nuit ? '#F0609A' : c.titre} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"><Path d="M12 20V5M6 11l6-6l6 6" /></Svg>
        <Text style={[text(15, berryFonts.bouton), styles.motAide, { color: calm ? lavande.doux : c.secondaire }]}>{AIDE[onglet]}</Text>
      </View>
    </View>
  );
}

/** La liste de l'onglet choisi. */
export function ListeCarnet({ listes, onglet, variation, glissement, deposer, toucher, modifier, dessous, children }: Props) {
  const { calm, text } = useBerryStyle();
  const { geste, enMain } = glissement;
  const heure = useStore(s => s.bonbonResetHour);
  const apparences = useStore(s => s.apparences);
  const aujourdhui = effectiveDateStr(heure);
  const { t } = useTexteCommode();
  return (
      <View style={[styles.page, calm ? styles.pageCalme : styles.pagePosee]}>
        {listes[onglet].map((q, i) => (
          <React.Fragment key={q.id}>
          {/* L'affiche des priorités : un titre avant chaque groupe de « À faire ». */}
          {onglet === 'faire' && (i === 0 || importanceDe(listes.faire[i - 1]) !== importanceDe(q)) && <TitrePriorite importance={importanceDe(q)} />}
          <LigneQuete
            nom={q.label} apparence={apparences[q.id]} echeance={[q.echeance && nomEcheance(q.echeance, aujourdhui), q.heure ? nomHeure(q.heure) : !q.echeance && q.moment && t.moments[q.moment]].filter(Boolean).join(', ') || undefined} type={q.type} variation={variation(q)}
            finie={onglet === 'finies'} ouverte={dessous && onglet !== 'finies' ? !!dessous(q) : undefined}
            onPress={onglet === 'finies' ? undefined : () => toucher(q)}
            onEtoile={onglet === 'finies' ? () => deposer(q, 'finies', 'faire') : undefined}
            onCrayon={() => modifier(q)}
            glisser={{ geste, quete: q, depuis: onglet, deposer: vers => deposer(q, onglet, vers) }}
            absente={enMain?.quete.id === q.id}
          >
            {onglet !== 'finies' && dessous?.(q)}
          </LigneQuete>
          </React.Fragment>
        ))}
        {!listes[onglet].length && <Text style={[text(16, berryFonts.bouton), styles.vide, calm && styles.videCalme]}>{VIDE[onglet]}</Text>}
        {children}
      </View>
  );
}

function TitrePriorite({ importance }: { importance: Importance }) {
  const { text } = useBerryStyle();
  const p = PRIORITES.find(x => x.id === importance)!;
  return (
    <View accessibilityRole="header" style={[styles.priorite, { backgroundColor: p.fond }]}>
      <Text style={[text(15, berryFonts.titre), { color: p.couleur }]}>{'★'.repeat(p.etoiles)}  {p.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  priorite: { alignSelf: 'flex-start', marginTop: 6, marginBottom: 2, paddingHorizontal: 12, paddingVertical: 3, borderRadius: 14 },
  onglets: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 4, gap: 2, zIndex: 1 },
  // En Normal : un papier dont le haut reste accroché quand la liste défile.
  enTete: { paddingTop: 10, paddingHorizontal: 10, paddingBottom: 6, borderTopLeftRadius: 22, borderTopRightRadius: 22, backgroundColor: c.papier, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: '#F0A9C6' },
  sommaire: { paddingHorizontal: 0, gap: 0, alignItems: 'stretch', marginBottom: 8 },
  pli: { borderLeftWidth: 2, borderStyle: 'dashed', borderColor: '#F0A9C6', borderRadius: 0 },
  case: { minHeight: 76, marginHorizontal: 4, paddingTop: 4, paddingBottom: 9 },
  aideCalme: { marginTop: -3, paddingTop: 10, backgroundColor: c.papier, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  pagePosee: { paddingTop: 6, borderRadius: 0, borderBottomLeftRadius: 22, borderBottomRightRadius: 22 },
  onglet: { flex: 1, borderRadius: 18 },
  vise: { boxShadow: `0px 0px 0px 3px ${c.titre}` },
  viseCalme: { boxShadow: `0px 0px 0px 3px ${lavande.lien}` },
  bouton: { minHeight: 46, paddingHorizontal: 4, paddingVertical: 6 },
  actif: { minHeight: 50 },
  centre: { textAlign: 'center' },
  page: { borderRadius: 20, padding: 12, gap: 3, backgroundColor: c.papier, boxShadow: `0px 5px 0px ${c.ombre}` },
  pageCalme: { borderTopLeftRadius: 0, borderTopRightRadius: 0, paddingTop: 2, boxShadow: `0px 5px 0px ${lavande.ombre}` },
  aide: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 6, paddingBottom: 6 },
  fixe: { flexShrink: 0 },
  motAide: { flexShrink: 1 },
  vide: { textAlign: 'center', paddingVertical: 16, paddingHorizontal: 12, color: c.secondaire },
  videCalme: { color: lavande.doux },
});
