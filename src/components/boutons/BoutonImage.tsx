import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityRole, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Pressable } from '../../nuit/rn';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { FondImage, Taille } from './FondImage';
import { Visuel } from './visuels';

/** L'état appuyé reste visible au moins ce temps, même si on touche très vite. */
const APPUI_MIN_MS = 140;

interface Props {
  label: string;
  onPress: () => void;
  visuels: Visuel[];
  /** Image de l'état choisi. */
  visuelsChoisis?: Visuel[];
  /** Image de l'état appuyé. Sans elle, le bouton s'enfonce un peu. */
  visuelsAppuyes?: Visuel[];
  selected?: boolean;
  disabled?: boolean;
  role?: AccessibilityRole;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode | ((appuye: boolean) => React.ReactNode);
}

/** Base commune de tous les boutons dessinés. */
export function BoutonImage({
  label, onPress, visuels, visuelsChoisis, visuelsAppuyes, selected, disabled, role = 'button', style, children,
}: Props) {
  const sansAnimation = useSansAnimation();
  const [taille, setTaille] = useState<Taille>();
  const [appuye, setAppuye] = useState(false);
  const debut = useRef(0);
  const minuteur = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(minuteur.current), []);

  const choisi = !!selected && !!visuelsChoisis;
  const montreAppui = appuye && !disabled;
  const cochable = role === 'radio' || role === 'checkbox';

  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, selected, checked: cochable ? !!selected : undefined }}
      aria-selected={role === 'tab' ? !!selected : undefined}
      aria-checked={cochable ? !!selected : undefined}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => {
        clearTimeout(minuteur.current);
        debut.current = Date.now();
        setAppuye(true);
      }}
      onPressOut={() => {
        const reste = APPUI_MIN_MS - (Date.now() - debut.current);
        clearTimeout(minuteur.current);
        minuteur.current = setTimeout(() => setAppuye(false), Math.max(0, reste));
      }}
      onLayout={({ nativeEvent: { layout } }) => {
        if (layout.width > 0 && layout.height > 0) setTaille({ l: layout.width, h: layout.height });
      }}
      style={[
        styles.base,
        montreAppui && !visuelsAppuyes && (sansAnimation ? styles.appuiCalme : styles.appui),
        style,
      ]}
    >
      <FondImage visuels={visuels} taille={taille} visible={!choisi && !(montreAppui && visuelsAppuyes)} />
      {visuelsChoisis && <FondImage visuels={visuelsChoisis} taille={taille} visible={choisi} />}
      {visuelsAppuyes && <FondImage visuels={visuelsAppuyes} taille={taille} visible={montreAppui} />}
      {typeof children === 'function' ? children(montreAppui) : children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  appui: { transform: [{ translateY: 3 }], opacity: 0.88 },
  appuiCalme: { opacity: 0.75 },
});
