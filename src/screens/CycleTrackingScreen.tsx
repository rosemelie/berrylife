import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../nuit/rn';
import { useNavigation } from '@react-navigation/native';
import { BoutonPrincipal, Fleche, LienDiscret } from '../components/boutons';
import { Coussin, PageNappe } from '../components/suivi/PageNappe';
import { useStore } from '../store/useStore';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../theme/berry';
import { aujourdhui, direLeJour } from '../components/journal/jours';

const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const TYPES: any = {
  rules: { etoile: require('../../assets/quetes/bonbon_rose.webp'), mot: 'Règles' },
  fertile: { etoile: require('../../assets/quetes/bonbon_jaune.webp'), mot: 'Fertile' },
  luteal: { etoile: require('../../assets/quetes/bonbon_vert.webp'), mot: 'Lutéale' },
};

export function CycleTrackingScreen() {
  const nav = useNavigation() as any;
  const { cycleDays, toggleCycleDay, contraceptionDates, toggleContraceptionToday } = useStore();
  const { text } = useBerryStyle();
  const now = new Date();
  const [mois, setMois] = useState(now.getMonth());
  const [an, setAn] = useState(now.getFullYear());
  const prise = contraceptionDates.includes(now.toISOString().split('T')[0]);
  // Jours d'affilée, seulement à partir de deux : rien à perdre, rien à rattraper.
  const prises = new Set(contraceptionDates);
  const d = new Date();
  let serie = 0;
  while (prises.has(d.toISOString().split('T')[0])) { serie++; d.setDate(d.getDate() - 1); }
  const offset = (new Date(an, mois, 1).getDay() + 6) % 7;
  const nb = new Date(an, mois + 1, 0).getDate();
  const cases: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: nb }, (_, i) => i + 1)];
  while (cases.length % 7) cases.push(null);
  const tourner = (p: number) => { const x = new Date(an, mois + p, 1); setMois(x.getMonth()); setAn(x.getFullYear()); };
  return (
    <PageNappe titre="Cycle" texte={direLeJour(aujourdhui())}>
      <View style={s.tete}>
        <Fleche sens="gauche" label="Mois précédent" onPress={() => tourner(-1)} />
        <View style={s.pastille}><Text style={[text(18, berryFonts.titre), { color: c.titre }]}>{MOIS[mois]} {an}</Text></View>
        <Fleche sens="droite" label="Mois suivant" onPress={() => tourner(1)} />
      </View>
      <Coussin h={cases.length > 35 ? 340 : 300}>
        <View style={{ width: 294, marginBottom: 6 }}>
          <View style={s.ligne}>{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j, i) => <Text key={i} style={[text(13, berryFonts.bouton), s.jourNom]}>{j}</Text>)}</View>
          {Array.from({ length: cases.length / 7 }, (_, r) => (
            <View key={r} style={s.ligne}>
              {cases.slice(r * 7, r * 7 + 7).map((n, i) => {
                if (!n) return <View key={i} style={s.case} />;
                const t = TYPES[cycleDays[`${an}-${mois + 1}-${n}`] as any];
                const auj = n === now.getDate() && mois === now.getMonth() && an === now.getFullYear();
                return (
                  <Pressable
                    key={i} style={s.case}
                    accessibilityRole="button" accessibilityLabel={`${n} ${MOIS[mois]}, ${t ? t.mot : 'rien de noté'}`}
                    onPress={() => toggleCycleDay(`${an}-${mois + 1}-${n}`)}>
                    {t && <Image source={t.etoile} resizeMode="contain" style={s.etoile} />}
                    <View style={[s.rond, auj && s.auj]}><Text style={[text(15, berryFonts.bouton), { color: c.texte }]}>{n}</Text></View>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </Coussin>
      <View style={s.legende}>
        {Object.values(TYPES).map((t: any) => (
          <View key={t.mot} style={s.item}><Image source={t.etoile} resizeMode="contain" style={s.petite} /><Text style={[text(14, berryFonts.bouton), { color: c.texte }]}>{t.mot}</Text></View>
        ))}
      </View>
      <BoutonPrincipal label={!prise ? 'Contraception prise ?' : serie > 1 ? `Prise ✓ · ${serie} jours` : 'Contraception prise ✓'} onPress={toggleContraceptionToday} style={{ width: 300 }} />
      <Text style={[text(13, berryFonts.bouton), s.aide]}>Touche un jour. Ça reste sur ton téléphone.</Text>
      <View style={s.lien}><LienDiscret label="Retour au journal" onPress={() => nav.navigate('Journal')} /></View>
    </PageNappe>
  );
}

const s = StyleSheet.create({
  tete: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pastille: { minWidth: 190, alignItems: 'center', paddingVertical: 8, borderRadius: 24, backgroundColor: c.papier, boxShadow: `0px 4px 0px ${c.ombre}` },
  ligne: { flexDirection: 'row' },
  jourNom: { width: 42, textAlign: 'center', color: c.aide },
  case: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  etoile: { position: 'absolute', width: 44, height: 44 },
  petite: { width: 24, height: 24 },
  rond: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  auj: { borderWidth: 3, borderColor: c.titre },
  legende: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 4, borderRadius: 20, backgroundColor: c.papier },
  item: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  aide: { color: c.aide, textAlign: 'center' },
  lien: { paddingHorizontal: 16, borderRadius: 24, backgroundColor: c.papier },
});
