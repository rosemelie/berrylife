import React from 'react';
import { StyleSheet } from 'react-native';
import { Image } from '../../nuit/rn';
import { DECORS } from './dessins';

const DECOR = { l: 1370, h: 848 };
export interface Page { l: number; h: number }

/** Le même pique-nique que la première page, le matin, le jour ou la nuit. */
export function DecorPiqueNique({ page, nuit, jour }: { page: Page; nuit?: boolean; jour?: boolean }) {
  const k = Math.max(page.h / DECOR.h, page.l / DECOR.l);
  return (
    <Image
      source={nuit ? DECORS.nuit : jour ? DECORS.jour : DECORS.matin} accessible={false} resizeMode="stretch"
      style={[styles.decor, { width: DECOR.l * k, height: DECOR.h * k, left: (page.l - DECOR.l * k) / 2, top: page.h - DECOR.h * k }]}
    />
  );
}

const styles = StyleSheet.create({ decor: { position: 'absolute', pointerEvents: 'none' } });
