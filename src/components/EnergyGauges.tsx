import React from 'react';
import { StyleSheet } from 'react-native';
import { View, Text } from '../nuit/rn';
import { LinearGradient } from 'expo-linear-gradient';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { Echelle } from './boutons';
import { getBonbonStade, STADE_LABEL } from '../data/bonbonStades';

// Jauges séparées physique / douleur (cahier des charges, section Bonbonnière — option).
// La jauge "mentale" n'est pas un état distinct : c'est la bonbonnière elle-même
// (bonbonsCurrent/bonbonsMax), affichée en bocal plutôt qu'en pot d'étoiles — pas de
// check-in indépendant à saisir, elle suit ce que fait déjà le test énergétique.
// Physique et douleur se règlent avec l'échelle de 0 à 10.
function painLabel(v: number) {
  if (v <= 2) return 'Aucune';
  if (v <= 4) return 'Légère';
  if (v <= 6) return 'Gênante';
  if (v <= 8) return 'Forte';
  return 'Intense';
}

export function EnergyGauges() {
  const { bonbonsCurrent, bonbonsMax, energyPhysical, energyPain, setEnergyGauge, darkMode } = useStore();
  const th = useTheme();

  const mentalRatio = bonbonsMax > 0 ? Math.max(0, Math.min(bonbonsCurrent / bonbonsMax, 1)) : 0;
  const mentalStade = getBonbonStade(bonbonsCurrent, bonbonsMax);
  // Sur les cartes sombres, le rouge et le violet des modèles ne se lisent pas.
  const surSombre = darkMode ? { couleurNombre: th.textMain, couleurMots: th.textMain } : undefined;

  let hint = "Ajuste les jauges pour voir comment elles réagissent 💜";
  if (energyPhysical <= 3 && mentalRatio >= 0.6) {
    hint = "💜 Ton esprit est clair mais ton corps est à plat — privilégie des quêtes qui demandent peu d'effort physique aujourd'hui.";
  } else if (energyPain >= 7) {
    hint = "🩹 La douleur est forte aujourd'hui — repose-toi, aucune quête n'est obligatoire.";
  }

  return (
    <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
      <Text style={[s.title, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(14) }]}>🌡️ Mes jauges</Text>

      {/* Mental — bocal, reflète la bonbonnière (pas de valeur indépendante) */}
      <View style={s.mental}>
        <Text style={[s.titre, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(15) }]}>🧠 Mental</Text>
        <View style={s.jarWrap}>
          <View style={[s.jarLid, { borderColor: th.textMain }]} />
          <View style={[s.jar, { borderColor: th.textMain }]}>
            <LinearGradient colors={['#F9B0F0', '#D558BC']} style={[s.jarFill, { height: `${mentalRatio * 100}%` as any }]} />
          </View>
        </View>
        <Text style={{ color: th.textMain, fontFamily: th.heading, fontSize: th.fs(15) }}>{bonbonsCurrent}/{bonbonsMax}</Text>
        <Text style={{ color: th.textSub, fontFamily: th.body, fontSize: th.fs(13) }}>{STADE_LABEL[mentalStade]}</Text>
      </View>

      <View style={s.jauge}>
        <Text style={[s.titre, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(15) }]}>💪 Physique</Text>
        <Echelle
          valeur={energyPhysical} onChange={v => setEnergyGauge('energyPhysical', v)}
          question="Physique" gauche="Pas du tout" droite="Beaucoup" {...surSombre}
        />
      </View>

      <View style={s.jauge}>
        <Text style={[s.titre, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(15) }]}>🩹 Douleur</Text>
        <Echelle
          valeur={energyPain} onChange={v => setEnergyGauge('energyPain', v)}
          question="Douleur" gauche="Pas du tout" droite="Très forte" {...surSombre}
        />
        <Text style={[s.sous, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(13) }]}>{painLabel(energyPain)}</Text>
      </View>

      <Text style={[s.hint, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(13) }]}>{hint}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  // Marges intérieures serrées sur les côtés : l'échelle prend toute la largeur.
  card: { borderRadius: 18, borderWidth: 1.5, paddingVertical: 14, paddingHorizontal: 8, marginHorizontal: 16, marginTop: 10 },
  title: { textAlign: 'center', marginBottom: 10 },
  titre: { textAlign: 'center' },
  mental: { alignItems: 'center', gap: 4 },
  jauge: { marginTop: 18, gap: 2 },
  sous: { textAlign: 'center' },

  jarWrap: { alignItems: 'center' },
  jarLid: { width: 28, height: 8, backgroundColor: '#F8CB62', borderWidth: 2, borderRadius: 4, marginBottom: -2, zIndex: 2 },
  jar: { width: 42, height: 48, borderWidth: 2.5, borderTopLeftRadius: 6, borderTopRightRadius: 6, borderBottomLeftRadius: 14, borderBottomRightRadius: 14, backgroundColor: '#FEEEFC', overflow: 'hidden' },
  jarFill: { position: 'absolute', bottom: 0, left: 0, right: 0 },

  hint: { textAlign: 'center', marginTop: 14, paddingHorizontal: 8 },
});
