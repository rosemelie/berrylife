import React from 'react';
import { useStore } from '../../store/useStore';
import { Dialog, StitchedButton, ToggleRow } from '../ui';

export function QuickSettingsDialog({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const store = useStore();
  const large = store.textSize === 'L' || store.textSize === 'XL';
  return (
    <Dialog title="Paramètres rapides" visible={visible} onClose={onClose}>
      <ToggleRow
        label="Overstimulated" hint="Version calme, sans décor"
        value={store.overstimulatedMode} onChange={store.toggleOverstimulated}
      />
      <ToggleRow label="Sans animation" value={store.reduceAnimations} onChange={() => store.toggle('reduceAnimations')} />
      <ToggleRow label="Texte plus grand" value={large} onChange={on => store.setTextSize(on ? 'L' : 'M')} />
      <ToggleRow label="Police dyslexie" value={store.dyslexiaFont} onChange={store.toggleDyslexia} />
      <StitchedButton label="C’est bon" onPress={onClose} />
    </Dialog>
  );
}
