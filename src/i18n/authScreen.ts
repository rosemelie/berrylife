import { AppLanguage } from '../store/useStore';

// Traductions de l'écran d'entrée (AuthScreen) — branchées sur le sélecteur de
// langue de LangAccessIcons. Premier écran traduit ; le reste de l'app suit le
// même principe (dictionnaire par écran) au fur et à mesure.
export const AUTH_TEXT: Record<AppLanguage, {
  greeting: string;
  mail: string;
  google: string;
  apple: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  forgotPassword: string;
  submitLogin: string;
  signup: string;
  guest: string;
  errEmail: string;
  errPassword: string;
}> = {
  fr: {
    greeting: 'Ton petit espace pour avancer à ton rythme 🍓',
    mail: 'Connexion mail',
    google: 'Connexion Google',
    apple: 'Connexion Apple',
    emailLabel: 'Adresse e-mail',
    emailPlaceholder: 'toi@exemple.com',
    passwordLabel: 'Mot de passe',
    forgotPassword: 'Mot de passe oublié ?',
    submitLogin: 'Se connecter',
    signup: 'Inscription',
    guest: 'Je ne veux pas de compte',
    errEmail: 'Entre une adresse e-mail valide',
    errPassword: '6 caractères minimum',
  },
  en: {
    greeting: 'Your little space to move at your own pace 🍓',
    mail: 'Sign in with email',
    google: 'Sign in with Google',
    apple: 'Sign in with Apple',
    emailLabel: 'Email address',
    emailPlaceholder: 'you@example.com',
    passwordLabel: 'Password',
    forgotPassword: 'Forgot password?',
    submitLogin: 'Sign in',
    signup: 'Sign up',
    guest: "I don't want an account",
    errEmail: 'Enter a valid email address',
    errPassword: 'At least 6 characters',
  },
  es: {
    greeting: 'Tu pequeño espacio para avanzar a tu ritmo 🍓',
    mail: 'Iniciar sesión por correo',
    google: 'Iniciar sesión con Google',
    apple: 'Iniciar sesión con Apple',
    emailLabel: 'Correo electrónico',
    emailPlaceholder: 'tu@ejemplo.com',
    passwordLabel: 'Contraseña',
    forgotPassword: '¿Olvidaste tu contraseña?',
    submitLogin: 'Iniciar sesión',
    signup: 'Registrarse',
    guest: 'No quiero una cuenta',
    errEmail: 'Introduce un correo electrónico válido',
    errPassword: 'Mínimo 6 caracteres',
  },
};
