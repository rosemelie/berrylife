import React from 'react';
import { Text } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';

export function TexteAvant() {
  const { text } = useBerryStyle();
  return (
    <Text style={[text(16.5, berryFonts.bouton), { color: c.texte, textAlign: 'center' }]}>
      Ce que tu ressens en ce moment peut être intense. Voici deux options rapides si tu en as besoin — ou continue directement si ça va.
    </Text>
  );
}
