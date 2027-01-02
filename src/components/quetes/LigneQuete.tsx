import { Apparence } from '../../store/useStore';
import { COULEURS, useDessin } from '../planning/commun';
import React, { useMemo, useRef, useState } from 'react';
import { PanResponder, Platform, StyleSheet, ViewStyle } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { clavierWeb } from '../entree/ObjetAGlisser';
import { lavande, useMotBonbon } from './bonbons';
import { BONBONS, Couleur, DESSINS, LIGNES } from './dessins';
import { Onglet, Quete } from './types';
import { Glisser } from './useGlisser';

export const PAR_TYPE: Record<string, { ligne: keyof typeof LIGNES; bonbon: Couleur }> = {
  routine: { ligne: 'bleue', bonbon: 'bleu' },
  mission: { ligne: 'jaune', bonbon: 'jaune' },
  repos: { ligne: 'verte', bonbon: 'vert' },
  attaque: { ligne: 'creme', bonbon: 'peche' },
};
/** Une quête ouverte : un seul bloc de sa couleur, avec ses étapes et ses boutons. */
const BLOC: Record<string, { bord: string; fond: string }> = {
  routine: { bord: '#8CC4E8', fond: '#EEF7FD' },
  mission: { bord: '#EBC257', fond: '#FFF9E6' },
  repos: { bord: '#9CCB74', fond: '#F2F9EA' },
  attaque: { bord: '#E8B184', fond: '#FFF5EC' },
};
export const DEFAUT = { ligne: 'creme', bonbon: 'lilas' } as const;

const MAINTIEN_MS = 350;
const BOUGE = 8;

interface Props {
  nom: string;
  type: string;
  /** Négatif : elle demande des bonbons. Positif : elle en rend. */
  variation: number;
  finie?: boolean;
  /** Des boutons sont ouverts dessous. */
  ouverte?: boolean;
  /** « Demain », « Ven. 8 janv. »… */
  echeance?: string;
  onPress?: () => void;
  onCrayon?: () => void;
  /** Sur une quête finie, l'étoile l'annule. */
  onEtoile?: () => void;
  /** Pour la maintenir et la poser dans un autre onglet. */
  glisser?: { geste: Glisser; quete: Quete; depuis: Onglet; deposer: (vers: Onglet) => void };
  /** Elle est en train d'être déplacée : sa place reste vide. */
  absente?: boolean;
  children?: React.ReactNode;
  /** Le dessin et la couleur choisis pour cette quête. */
  apparence?: Apparence;
}

/** Une quête de la liste : en couleur en Normal, blanche en Overstimulated. */
export function LigneQuete({ nom, echeance, type, variation, finie, ouverte, onPress, onCrayon, onEtoile, glisser, absente, children, apparence }: Props) {
  const monDessin = useDessin()(apparence?.dessin);
  const couleur = apparence?.couleur;
  const { calm, text } = useBerryStyle();
  const mot = useMotBonbon();
  const [taille, setTaille] = useState<Taille>();
  const ligne = useRef<View>(null);
  const actuel = useRef({ onPress, glisser });
  actuel.current = { onPress, glisser };
  const vientDeGlisser = useRef(false);

  const gestes = useMemo(() => {
    let minuteur: ReturnType<typeof setTimeout> | undefined;
    let tenue = false;
    let bouge = false;
    const fin = () => { clearTimeout(minuteur); const avant = tenue; tenue = false; return avant; };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => !tenue,
      // Sur Android, la page doit pouvoir défiler quand on commence le geste sur une quête.
      onShouldBlockNativeResponder: () => false,
      onPanResponderGrant: () => {
        bouge = false;
        vientDeGlisser.current = false;
        clearTimeout(minuteur);
        minuteur = setTimeout(() => {
          const g = actuel.current.glisser;
          if (!g) return;
          tenue = true;
          vientDeGlisser.current = true;
          g.geste.prendre(g.quete, g.depuis, ligne);
        }, MAINTIEN_MS);
      },
      onPanResponderMove: (_, g) => {
        if (tenue) return actuel.current.glisser?.geste.bouger(g.dy, g.moveX, g.moveY);
        if (Math.hypot(g.dx, g.dy) > BOUGE) { bouge = true; clearTimeout(minuteur); }
      },
      onPanResponderRelease: () => {
        if (fin()) return actuel.current.glisser?.geste.poser();
        // Sur le web, c'est le clic qui compte (voir plus bas).
        if (Platform.OS !== 'web' && !bouge) actuel.current.onPress?.();
      },
      onPanResponderTerminate: () => { if (fin()) actuel.current.glisser?.geste.lacher(); },
    });
  }, []);

  const bloc = BLOC[type] ?? BLOC.attaque;
  const style = PAR_TYPE[type] ?? DEFAUT;
  const energie = variation ? `, ${variation > 0 ? 'rend' : 'demande'} ${mot(Math.abs(variation))}` : '';
  const toucher = onPress && {
    accessibilityRole: 'button' as const,
    accessibilityState: { expanded: ouverte },
    'aria-expanded': ouverte,
    ...clavierWeb(onPress),
    ...(Platform.OS === 'web' ? { onClick: () => { if (!vientDeGlisser.current) onPress(); } } : {}),
  };
  // Sans geste, pour les lecteurs d'écran.
  const ailleurs = glisser
    ? ([['faire', 'Mettre dans « À faire »'], ['coince', 'Mettre dans « Ça coince »']] as [Onglet, string][]).filter(([id]) => id !== glisser.depuis)
    : [];
  const etoile = (
    <View style={[styles.rond, !calm && styles.rondBlanc]}>
      <Image source={monDessin ?? imageNette(BONBONS[couleur ?? style.bonbon])} resizeMode="contain" style={calm ? styles.etoileCalme : styles.etoile} accessible={false} />
    </View>
  );

  return (
    <View style={[absente && styles.absente, ouverte && !calm && [styles.bloc, { borderColor: bloc.bord, backgroundColor: bloc.fond }]]}>
      <View
        ref={ligne} style={[styles.ligne, !onCrayon && styles.sansCrayon]}
        onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}
      >
        <FondImage visuels={calm ? LIGNES.calme : couleur ? COULEURS[couleur].ligne : LIGNES[style.ligne]} taille={taille} />
        {onEtoile && (
          <Pressable accessibilityRole="button" accessibilityLabel={`Annuler : ${nom}`} onPress={onEtoile} style={styles.annuler}>{etoile}</Pressable>
        )}
        <View
          {...gestes.panHandlers} {...toucher}
          accessible accessibilityLabel={nom + energie + (echeance ? `, pour ${echeance}` : '') + (finie ? ', finie' : '')}
          accessibilityActions={[...(onPress ? [{ name: 'activate' }] : []), ...ailleurs.map(([name, label]) => ({ name, label }))]}
          onAccessibilityAction={e => {
            const { actionName } = e.nativeEvent;
            if (actionName === 'activate') onPress?.(); else glisser?.deposer(actionName as Onglet);
          }}
          style={[styles.corps, onEtoile ? styles.corpsFini : styles.corpsSeul, SANS_SELECTION]}
        >
          {!onEtoile && etoile}
          <View style={styles.nom}>
            <Text style={[text(16.5, berryFonts.bouton), styles.motNom]}>{nom}</Text>
            {!!echeance && <Text style={[text(13, berryFonts.bouton), styles.date]}>{echeance}</Text>}
          </View>
          {!!variation && (
            <View style={styles.cout}>
              <Text style={[text(17, berryFonts.bouton), { color: variation > 0 ? '#2F6B1E' : calm ? lavande.doux : '#5A2413' }]}>
                {variation > 0 ? '+' : '−'}{Math.abs(variation)}
              </Text>
              <Image source={imageNette(BONBONS.rose)} style={styles.petit} accessible={false} />
            </View>
          )}
        </View>
        {onCrayon && (
          <Pressable accessibilityRole="button" accessibilityLabel={`Modifier : ${nom}`} onPress={onCrayon} style={({ pressed }) => [styles.crayon, pressed && styles.appui]}>
            <Image source={imageNette(calm ? DESSINS.crayonCalme : DESSINS.crayon)} style={styles.dessinCrayon} accessible={false} />
          </Pressable>
        )}
      </View>
      {children}
    </View>
  );
}

const SANS_SELECTION = (Platform.OS === 'web' ? { userSelect: 'none', WebkitTouchCallout: 'none', touchAction: 'pan-y' } : {}) as ViewStyle;

const styles = StyleSheet.create({
  bloc: { borderWidth: 3, borderRadius: 28, padding: 3, paddingBottom: 10, marginVertical: 5 },
  absente: { opacity: 0.25 },
  ligne: { minHeight: 60, flexDirection: 'row', alignItems: 'center', paddingRight: 3, paddingBottom: 6 },
  sansCrayon: { paddingRight: 14 },
  corps: { flex: 1, minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 5 },
  corpsSeul: { paddingLeft: 7 },
  corpsFini: { paddingLeft: 8 },
  annuler: { minWidth: 50, minHeight: 50, paddingLeft: 7, alignItems: 'center', justifyContent: 'center' },
  rond: { width: 41, height: 41, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  rondBlanc: { backgroundColor: c.blanc },
  etoile: { width: 31, height: 31 },
  etoileCalme: { width: 37, height: 37 },
  nom: { flex: 1 },
  motNom: { color: c.texte },
  date: { color: c.titre },
  cout: { flexDirection: 'row', alignItems: 'center', gap: 1 },
  petit: { width: 23, height: 23 },
  crayon: { width: 46, minHeight: 50, alignItems: 'center', justifyContent: 'center' },
  dessinCrayon: { width: 40, height: 40 },
  appui: { opacity: 0.6 },
});
