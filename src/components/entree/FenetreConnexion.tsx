import React, { useState } from 'react';
import { Platform, StyleSheet, TextInputProps } from 'react-native';
import { Text, TextInput, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useTexteEntree } from '../../hooks/useTexteEntree';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire, LienDiscret } from '../boutons';
import { remettreDonnees } from '../../web/donnees';
import { Fenetre } from './Fenetre';

const emailValide = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

interface Props {
  visible: boolean;
  onFermer: () => void;
  onConnexion: (email: string) => void;
}

// Pas encore de serveur de comptes : aucune vraie vérification n'est faite.
export function FenetreConnexion({ visible, onFermer, onConnexion }: Props) {
  const t = useTexteEntree();
  const [parEmail, setParEmail] = useState(false);
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreurs, setErreurs] = useState<{ email?: string; motDePasse?: string }>({});

  const [mauvais, setMauvais] = useState(false);
  const { text } = useBerryStyle();

  const revenir = () => { setParEmail(false); setMotDePasse(''); setErreurs({}); };
  const fermer = () => { revenir(); onFermer(); };
  const entrer = (adresse: string) => { fermer(); onConnexion(adresse); };

  const valider = () => {
    const trouvees = {
      email: emailValide(email) ? undefined : t.errEmail,
      motDePasse: motDePasse.length >= 6 ? undefined : t.errMotDePasse,
    };
    setErreurs(trouvees);
    if (!trouvees.email && !trouvees.motDePasse) entrer(email.trim());
  };

  return (
    <Fenetre titre={t.login} visible={visible} onFermer={fermer}>
      {parEmail ? (
        <>
          <Champ
            label={t.email} value={email} erreur={erreurs.email} placeholder={t.exemple}
            onChangeText={v => { setEmail(v); setErreurs(e => ({ ...e, email: undefined })); }}
            autoCapitalize="none" autoComplete="email" keyboardType="email-address"
          />
          <Champ
            label={t.motDePasse} value={motDePasse} erreur={erreurs.motDePasse}
            onChangeText={v => { setMotDePasse(v); setErreurs(e => ({ ...e, motDePasse: undefined })); }}
            secureTextEntry autoComplete="current-password" onSubmitEditing={valider}
          />
          <BoutonPrincipal label={t.connecter} onPress={valider} />
          <LienDiscret label={t.retour} onPress={revenir} />
        </>
      ) : (
        <>
          <BoutonPrincipal label={t.parMail} onPress={() => setParEmail(true)} />
          <BoutonSecondaire label={t.google} onPress={() => entrer('compte-google@berrylife.app')} />
          <BoutonSecondaire label={t.apple} onPress={() => entrer('compte-apple@berrylife.app')} />
          {Platform.OS === 'web' && <LienDiscret label={t.mesDonnees} onPress={async () => setMauvais((await remettreDonnees(() => true)) === 'mauvais')} />}
          {mauvais && <Text accessibilityLiveRegion="polite" style={[text(15, berryFonts.bouton), { color: c.titre }]}>{t.mauvaisFichier}</Text>}
          <LienDiscret label={t.revenir} onPress={fermer} />
        </>
      )}
    </Fenetre>
  );
}

function Champ({ label, erreur, ...reste }: TextInputProps & { label: string; erreur?: string }) {
  const { text } = useBerryStyle();
  const [actif, setActif] = useState(false);
  const { lineHeight: _, ...police } = text(17, berryFonts.bouton);
  return (
    <View style={styles.champ}>
      <Text style={[text(17, berryFonts.bouton), { color: c.texte }]}>{label}</Text>
      <TextInput
        {...reste}
        accessibilityLabel={label}
        placeholderTextColor={c.bloque}
        onFocus={() => setActif(true)}
        onBlur={() => setActif(false)}
        style={[styles.saisie, police, (actif || !!erreur) && styles.saisieActive]}
      />
      {!!erreur && <Text accessibilityLiveRegion="polite" style={[text(15, berryFonts.bouton), { color: c.titre }]}>{erreur}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  champ: { gap: 6 },
  // 16 points au moins : en dessous, Safari zoome sur la page.
  saisie: {
    minHeight: 54, minWidth: 0, borderWidth: 2.5, borderRadius: 27, borderColor: c.ombre, paddingHorizontal: 20,
    color: c.texte, backgroundColor: c.blanc, outlineWidth: 0,
  },
  saisieActive: { borderColor: c.titre },
});
