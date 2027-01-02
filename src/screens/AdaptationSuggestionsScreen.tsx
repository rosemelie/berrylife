import React, { useState } from 'react';
import { Linking, StyleSheet } from 'react-native';
import { Pressable, Text, View } from '../nuit/rn';
import { useTaillePage } from '../hooks/useTaillePage';
import { changerMode } from '../components/VoileMode';
import { useGrandesLettres } from '../components/parcours/Champs';
import { BandesConfort, CadreConfort } from '../components/parcours/Confort';
import { PageParcours } from '../components/parcours/PageParcours';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useConforts } from '../hooks/useConforts';
import { Guide } from '../components/guide/Guide';
import type { Confort } from '../data/questionnaire';
import { QUESTIONNAIRE } from '../i18n/questionnaire';
import { useStore } from '../store/useStore';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

/** Les mêmes numéros que la page d'aide. */
const NUMEROS = [
  { numero: '3114', lien: 'tel:3114', qui: 'Idées noires. Gratuit, jour et nuit.' },
  { numero: '15', lien: 'tel:15', qui: 'SAMU, urgence médicale' },
  { numero: '112', lien: 'tel:112', qui: 'Urgences, partout en Europe' },
  { numero: '114', lien: 'sms:114', qui: 'Par SMS, si tu ne peux pas parler' },
];

/** Les conforts réglés d'après les réponses : on touche pour changer. */
export function AdaptationSuggestionsScreen() {
  const { calm, text } = useBerryStyle();
  const store = useStore();
  const { actif, changer } = useConforts();
  const conforts = { actif, changer: (cle: Confort) => (cle === 'lune' ? changerMode() : changer(cle)) };
  const grandes = useGrandesLettres();
  const { height } = useTaillePage();
  /** Les conforts, puis « Comment ça marche », puis les numéros d'aide. */
  const [etape, setEtape] = useState<'conforts' | 'guide' | 'securite'>('conforts');
  const t = QUESTIONNAIRE[store.appLanguage] ?? QUESTIONNAIRE.fr;

  // À lire avant le premier message à un compagnon, pas seulement dans les CGU. Texte à faire relire avant la mise en ligne publique.
  if (etape === 'guide') return <Guide quitter={() => setEtape('conforts')} fini={() => setEtape('securite')} />;
  if (etape === 'securite') {
    return (
      <PageParcours cle="securite" titre={t.securite} papier="rien" retour={{ label: t.retour, onPress: () => setEtape('guide') }} suivant={{ label: t.compris, onPress: () => store.setHasSeenAdaptationSuggestions(true) }}>
        <View style={styles.securite}>
          <Text accessibilityRole="header" style={[text(20, berryFonts.titre), styles.centre]}>{t.securite}</Text>
          {t.securiteTexte.map(l => <Text key={l} style={[text(15.5, berryFonts.bouton), styles.centre]}>{l}</Text>)}
          {NUMEROS.map(({ numero, lien, qui }) => (
            <Pressable key={numero} accessibilityRole="link" accessibilityLabel={`${numero}, ${qui}`} onPress={() => { Linking.openURL(lien).catch(() => {}); }} style={styles.numero}>
              <Text style={[text(19, berryFonts.titre), styles.chiffre]}>{numero}</Text>
              <Text style={[text(14, berryFonts.bouton), styles.qui]}>{qui}</Text>
            </Pressable>
          ))}
        </View>
      </PageParcours>
    );
  }

  const cadre = !calm && !grandes && height >= 720;
  const note = <Text style={[text(15, berryFonts.bouton), styles.centre, styles.note]}>{t.changer}</Text>;
  return (
    <PageParcours cle="confort" titre={t.confort} aide={t.confortAide} titreRouge papier={cadre ? 'carte' : 'grand'} trajet="bandes" dessin={<View style={styles.vide} />} suivant={{ label: t.continuer, onPress: () => setEtape('guide') }}>
      {cadre ? <><View style={styles.cadre}><CadreConfort textes={t.conforts} {...conforts} /></View><View style={styles.papier}>{note}</View></> : <><BandesConfort textes={t.conforts} groupes={t.groupes} {...conforts} />{note}</>}
    </PageParcours>
  );
}

const styles = StyleSheet.create({
  centre: { textAlign: 'center', color: c.texte },
  note: { color: c.aide },
  vide: { height: 6 },
  securite: { alignSelf: 'center', width: '100%', maxWidth: 420, gap: 8, padding: 16, borderRadius: 26, backgroundColor: c.papier, boxShadow: `0px 5px 0px ${c.ombre}` },
  numero: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 14, borderRadius: 16, borderWidth: 2, borderColor: '#D9254A', backgroundColor: c.blanc },
  chiffre: { color: c.titre, minWidth: 56 },
  qui: { flex: 1, color: c.texte },
  cadre: { flexGrow: 1, marginVertical: 8 },
  papier: { alignSelf: 'center', paddingHorizontal: 18, paddingVertical: 8, borderRadius: 22, backgroundColor: c.papier },
});
