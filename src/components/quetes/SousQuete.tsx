import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Pressable, Text, TextInput, View } from '../../nuit/rn';
import { ETAPES, MINI } from '../../data/quetes';
import { etapesDe } from '../../data/taches';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, LienDiscret } from '../boutons';
import { imageNette } from '../boutons/imageNette';
import { CALME, NORMAL } from '../commode/dessins';
import { Fenetre } from '../entree/Fenetre';
import { ImageFixe } from '../ImageFixe';
import { lavande } from './bonbons';
import { BoutonLavande } from './BoutonsLavande';
import { CALME as LAVANDE } from './dessins';
import { Quete } from './types';

/** Sous une quête ouverte : ses étapes à cocher, et la version mini quand il y en a une. */
export function SousQuete({ quete, sansEditer }: { quete: Quete; /** Le crayon de la quête change déjà ses étapes. */ sansEditer?: boolean }) {
  const { calm, text } = useBerryStyle();
  const { etapes, etapesCochees, cocherEtape, basculerMini } = useStore();
  const [decoupe, setDecoupe] = useState(false);
  // La version mini est déjà un seul petit geste.
  // Le découpage est celui des missions.
  const mission = quete.type === 'mission';
  const noms = quete.entiere || !mission ? [] : etapes[quete.id] ?? ETAPES[quete.id] ?? etapesDe(quete.label);
  const cochees = etapesCochees[quete.id] ?? [];
  const cases = (calm ? CALME : NORMAL).cases;
  const lien = calm ? { vague: LAVANDE.vague, couleur: lavande.lien } : {};
  return (
    <View style={styles.bloc}>
      {!!quete.pourquoi && <Text style={[text(15, berryFonts.bouton), styles.pourquoi]}>{quete.pourquoi}</Text>}
      {noms.map((nom, rang) => {
        const faite = cochees.includes(rang);
        return (
          <Pressable
            key={`${rang}-${nom}`} accessibilityRole="checkbox" accessibilityLabel={nom}
            accessibilityState={{ checked: faite }} aria-checked={faite}
            onPress={() => cocherEtape(quete.id, rang)} style={styles.etape}
          >
            <ImageFixe sources={cases.map(imageNette)} montre={faite ? 1 : 0} style={styles.case} />
            <Text style={[text(16, berryFonts.bouton), styles.nom, faite && styles.faite]}>{nom}</Text>
          </Pressable>
        );
      })}
      <View style={styles.liens}>
        {(!!quete.entiere || !!MINI[quete.id]) && (
          <LienDiscret taille={15} label={quete.entiere ? 'Version entière' : 'Version mini'} onPress={() => basculerMini(quete.id)} {...lien} />
        )}
        {!sansEditer && !quete.entiere && mission && <LienDiscret taille={15} label="Changer les étapes" onPress={() => setDecoupe(true)} {...lien} />}
      </View>
      {decoupe && <FenetreEtapes quete={quete} onFermer={() => setDecoupe(false)} />}
    </View>
  );
}

function FenetreEtapes({ quete, onFermer }: { quete: Quete; onFermer: () => void }) {
  const { calm, text } = useBerryStyle();
  const Bouton = calm ? BoutonLavande : BoutonPrincipal;
  const lien = calm ? { vague: LAVANDE.vague, couleur: lavande.lien } : {};
  const { etapes, setEtapes } = useStore();
  const [noms, setNoms] = useState<string[]>(etapes[quete.id] ?? ETAPES[quete.id] ?? etapesDe(quete.label));
  const [saisie, setSaisie] = useState('');
  const avecSaisie = () => (saisie.trim() ? [...noms, saisie.trim()] : noms);
  const ajouter = () => { setNoms(avecSaisie()); setSaisie(''); };
  return (
    <Fenetre titre="En petites étapes" visible onFermer={onFermer}>
      <Text style={[text(16, berryFonts.bouton), styles.centre]}>{quete.label}</Text>
      {noms.map((nom, rang) => (
        <View key={`${rang}-${nom}`} style={styles.etape}>
          <Text style={[text(16, berryFonts.bouton), styles.nom]}>{rang + 1}. {nom}</Text>
          <LienDiscret taille={15} label="Retirer" onPress={() => setNoms(noms.filter((_, i) => i !== rang))} {...lien} />
        </View>
      ))}
      <TextInput
        accessibilityLabel="Nouvelle étape" placeholder="la première chose à faire" placeholderTextColor={c.bloque}
        value={saisie} onChangeText={setSaisie} onSubmitEditing={ajouter} submitBehavior="submit" maxLength={60}
        style={[text(17, berryFonts.bouton), styles.champ]}
      />
      <LienDiscret label="Ajouter cette étape" onPress={ajouter} {...lien} />
      <Bouton label="C’est bon" onPress={() => { setEtapes(quete.id, avecSaisie()); onFermer(); }} />
    </Fenetre>
  );
}

const styles = StyleSheet.create({
  pourquoi: { color: c.titre, textAlign: 'center', paddingHorizontal: 12, paddingBottom: 4 },
  bloc: { gap: 2, paddingHorizontal: 8, paddingBottom: 4, alignSelf: 'stretch' },
  etape: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 },
  case: { width: 28, height: 28 },
  nom: { flex: 1, color: c.texte },
  faite: { textDecorationLine: 'line-through', opacity: 0.6 },
  liens: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-evenly', gap: 12, paddingVertical: 4 },
  centre: { textAlign: 'center', color: c.secondaire },
  champ: { minHeight: 50, borderRadius: 18, borderWidth: 2, borderColor: c.ombre, backgroundColor: c.blanc, paddingHorizontal: 16, color: c.texte },
});
