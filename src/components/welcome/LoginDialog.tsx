import React, { useState } from 'react';
import { Dialog, StitchedButton, TextField, TextLink } from '../ui';

interface Props {
  visible: boolean;
  onClose: () => void;
  onLogin: (email: string) => void;
}

const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

// Aucune vraie connexion pour l'instant : il n'y a pas encore de serveur de comptes.
export function LoginDialog({ visible, onClose, onLogin }: Props) {
  const [withEmail, setWithEmail] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const close = () => {
    setWithEmail(false);
    setPassword('');
    setErrors({});
    onClose();
  };

  const submit = () => {
    const found = {
      email: isValidEmail(email) ? undefined : 'Entre une adresse e-mail valide.',
      password: password.length >= 6 ? undefined : 'Il faut 6 caractères minimum.',
    };
    setErrors(found);
    if (found.email || found.password) return;
    close();
    onLogin(email.trim());
  };

  const provider = (name: string) => {
    close();
    onLogin(`compte-${name}@berrylife.app`);
  };

  return (
    <Dialog title="Connexion" visible={visible} onClose={close}>
      {withEmail ? (
        <>
          <TextField
            label="Mon e-mail" value={email} error={errors.email} placeholder="toi@exemple.fr"
            onChangeText={v => { setEmail(v); setErrors(e => ({ ...e, email: undefined })); }}
            autoCapitalize="none" autoComplete="email" keyboardType="email-address"
          />
          <TextField
            label="Mon mot de passe" value={password} error={errors.password}
            onChangeText={v => { setPassword(v); setErrors(e => ({ ...e, password: undefined })); }}
            secureTextEntry autoComplete="current-password" onSubmitEditing={submit}
          />
          <StitchedButton label="Me connecter" onPress={submit} />
          <TextLink label="Retour" onPress={() => { setWithEmail(false); setErrors({}); }} />
        </>
      ) : (
        <>
          <StitchedButton label="Avec mon e-mail" onPress={() => setWithEmail(true)} />
          <StitchedButton label="Avec Google" variant="secondary" onPress={() => provider('google')} />
          <StitchedButton label="Avec Apple" variant="secondary" onPress={() => provider('apple')} />
          <TextLink label="Revenir voir Chérie" onPress={close} />
        </>
      )}
    </Dialog>
  );
}
