/**
 * Les briques de React Native, qui passent à la nuit avec le mode sombre.
 * De jour, elles rendent exactement la brique d'origine.
 */
import React, { forwardRef } from 'react';
import * as RN from 'react-native';
import { teinter } from './couleurs';
import { imageDeNuit } from './images';
import { useNuit } from './useNuit';

function habiller<P extends object>(Brique: React.ComponentType<any>, deNuit: (props: any) => object) {
  return forwardRef<any, P>((props, ref) => {
    const nuit = useNuit();
    return <Brique ref={ref} {...props} {...(nuit ? deNuit(props) : null)} />;
  }) as unknown as React.ComponentType<any>;
}

const style = (p: any) => ({ style: teinter(p.style) });
const appui = (p: any) => ({
  style: typeof p.style === 'function' ? (etat: unknown) => teinter(p.style(etat)) : teinter(p.style),
});

export type View = RN.View;
export const View = habiller<RN.ViewProps>(RN.View, style) as unknown as typeof RN.View;

export type Text = RN.Text;
export const Text = habiller<RN.TextProps>(RN.Text, style) as unknown as typeof RN.Text;

export type TextInput = RN.TextInput;
export const TextInput = habiller<RN.TextInputProps>(RN.TextInput, (p) => ({
  ...style(p),
  placeholderTextColor: '#C9B8E6',
})) as unknown as typeof RN.TextInput;

export type ScrollView = RN.ScrollView;
export const ScrollView = habiller<RN.ScrollViewProps>(RN.ScrollView, (p) => ({
  ...style(p),
  contentContainerStyle: teinter(p.contentContainerStyle),
})) as unknown as typeof RN.ScrollView;

export type Pressable = RN.View;
export const Pressable = habiller<RN.PressableProps>(RN.Pressable, appui) as unknown as typeof RN.Pressable;

export type TouchableOpacity = RN.View;
export const TouchableOpacity = habiller<RN.TouchableOpacityProps>(RN.TouchableOpacity, style) as unknown as typeof RN.TouchableOpacity;

export type Image = RN.Image;
export const Image = habiller<RN.ImageProps>(RN.Image, (p) => ({
  source: imageDeNuit(p.source),
})) as unknown as typeof RN.Image;

export type ImageBackground = RN.ImageBackground;
export const ImageBackground = habiller<RN.ImageBackgroundProps>(RN.ImageBackground, (p) => ({
  ...style(p),
  source: imageDeNuit(p.source),
})) as unknown as typeof RN.ImageBackground;
