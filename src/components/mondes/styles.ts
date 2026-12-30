import { StyleSheet } from 'react-native';
import { couleursBoutons as c } from '../../theme/berry';
import { LARGEUR_MAX } from './Cadre';

/** Ce que les écrans 4, 5 et 6 ont en commun. */
export const stylesExercice = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFF1F3' },
  colonne: { width: '100%', maxWidth: LARGEUR_MAX, alignSelf: 'center' },
  bocaux: { flexDirection: 'row', paddingHorizontal: 7.5 },
  bocal: { flex: 1 },
  reponses: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 15 },
  reponse: { flexGrow: 1, flexBasis: 140 },
  principal: { alignSelf: 'center', width: 300, maxWidth: '92%' },
  aide: { textAlign: 'center', color: c.aide },
});
