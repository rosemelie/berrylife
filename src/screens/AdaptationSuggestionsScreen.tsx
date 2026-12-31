import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '../nuit/rn';
import { useTaillePage } from '../hooks/useTaillePage';
import { changerMode } from '../components/VoileMode';
import { useGrandesLettres } from '../components/parcours/Champs';
import { BandesConfort, CadreConfort } from '../components/parcours/Confort';
import { PageParcours } from '../components/parcours/PageParcours';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useConforts } from '../hooks/useConforts';
import type { Confort } from '../data/questionnaire';
import { QUESTIONNAIRE } from '../i18n/questionnaire';
import { useStore } from '../store/useStore';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

/** Les conforts réglés d'après les réponses : on touche pour changer. */
export function AdaptationSuggestionsScreen() {
  const { calm, text } = useBerryStyle();
  const store = useStore();
  const { actif, changer } = useConforts();
  const conforts = { actif, changer: (cle: Confort) => (cle === 'lune' ? changerMode() : changer(cle)) };
  const grandes = useGrandesLettres();
  const { height } = useTaillePage();
  const [securite, setSecurite] = useState(false);
  const t = QUESTIONNAIRE[store.appLanguage] ?? QUESTIONNAIRE.fr;

  // À lire avant le premier message à un compagnon, pas seulement dans les CGU. Texte à faire relire avant la mise en ligne publique.
  if (securite) {
    return (
      <PageParcours cle="securite" titre={t.securite} retour={{ label: t.retour, onPress: () => setSecurite(false) }} suivant={{ label: t.compris, onPress: () => store.setHasSeenAdaptationSuggestions(true) }}>
        {t.securiteTexte.map(l => <Text key={l} style={[text(17, berryFonts.bouton), styles.centre]}>{l}</Text>)}
      </PageParcours>
    );
  }

  const cadre = !calm && !grandes && height >= 720;
  const note = <Text style={[text(15, berryFonts.bouton), styles.centre, styles.note]}>{t.changer}</Text>;
  return (
    <PageParcours cle="confort" titre={t.confort} aide={t.confortAide} titreRouge papier={cadre ? 'carte' : 'grand'} trajet="bandes" dessin={<View style={styles.vide} />} suivant={{ label: t.continuer, onPress: () => setSecurite(true) }}>
      {cadre ? <><View style={styles.cadre}><CadreConfort textes={t.conforts} {...conforts} /></View><View style={styles.papier}>{note}</View></> : <><BandesConfort textes={t.conforts} groupes={t.groupes} {...conforts} />{note}</>}
    </PageParcours>
  );
}

const styles = StyleSheet.create({
  centre: { textAlign: 'center', color: c.texte },
  note: { color: c.aide },
  vide: { height: 6 },
  cadre: { flexGrow: 1, marginVertical: 8 },
  papier: { alignSelf: 'center', paddingHorizontal: 18, paddingVertical: 8, borderRadius: 22, backgroundColor: c.papier },
});
