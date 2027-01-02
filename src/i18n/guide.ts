import { AppLanguage } from '../store/useStore';

/** « Comment ça marche » : quatre pages, une idée par page. `b` : bonbons ou étoiles, au choix de la personne. */
const fr = {
  ouvrir: 'Comment ça marche ?', ouvrirAide: 'l’appli en 4 petites pages', suivant: 'Suivant', retour: 'Retour', fini: 'J’ai compris', page: (n: number, total: number) => `${n} sur ${total}`,
  matin: { bulle: 'Comment as-tu dormi ?', titre: 'Le matin, tu dis comment tu vas', aide: 'Ta nuit, ton corps, ta tête. 5 questions rapides, et tu peux en passer.' },
  energie: { titre: 'Ton énergie tient dans un bocal', aide: (b: string) => `Beaucoup de ${b} : tu as de l’énergie. Peu de ${b} : on y va doucement.` },
  quetes: { titre: 'Une quête, c’est une chose à faire', aide: (b: string) => `Une tâche prend des ${b}. Une pause t’en rend.`, tache: 'Les courses', pause: 'Une petite pause', monstre: 'Ce légume est fâché. Chaque quête finie le calme.' },
  menu: {
    titre: 'Où trouver quoi',
    lieux: { 'Safe Place': 'me calmer, trouver de l’aide', Quêtes: 'ce que je fais aujourd’hui', Planning: 'prévoir demain et la semaine', Accueil: 'mon compagnon, mon énergie', Écosystème: 'apprendre à mieux me connaître', Journal: 'écrire et garder mes souvenirs' },
  },
};
type TexteGuide = typeof fr;

const en: TexteGuide = {
  ouvrir: 'How does it work?', ouvrirAide: 'the app in 4 short pages', suivant: 'Next', retour: 'Back', fini: 'Got it', page: (n, total) => `${n} of ${total}`,
  matin: { bulle: 'How did you sleep?', titre: 'In the morning, say how you are', aide: 'Your night, your body, your mind. 5 quick questions, and you can skip any.' },
  energie: { titre: 'Your energy fits in a jar', aide: b => `Lots of ${b}: you have energy. Few ${b}: we take it slow.` },
  quetes: { titre: 'A quest is one thing to do', aide: b => `A task takes ${b}. A break gives some back.`, tache: 'Groceries', pause: 'A short break', monstre: 'This veggie is upset. Each finished quest calms it down.' },
  menu: {
    titre: 'Where to find things',
    lieux: { 'Safe Place': 'calm down, find help', Quêtes: 'what I do today', Planning: 'plan tomorrow and the week', Accueil: 'my companion, my energy', Écosystème: 'get to know myself better', Journal: 'write and keep memories' },
  },
};

const es: TexteGuide = {
  ouvrir: '¿Cómo funciona?', ouvrirAide: 'la app en 4 páginas cortas', suivant: 'Siguiente', retour: 'Atrás', fini: 'Entendido', page: (n, total) => `${n} de ${total}`,
  matin: { bulle: '¿Cómo has dormido?', titre: 'Por la mañana, dices cómo estás', aide: 'Tu noche, tu cuerpo, tu cabeza. 5 preguntas rápidas, y puedes saltarlas.' },
  energie: { titre: 'Tu energía cabe en un tarro', aide: b => `Hay ${b} de sobra: tienes energía. Quedan pocos: vamos con calma.` },
  quetes: { titre: 'Una misión es una cosa por hacer', aide: b => `Una tarea gasta ${b}. Una pausa te los devuelve.`, tache: 'La compra', pause: 'Una pequeña pausa', monstre: 'Esta verdura está enfadada. Cada misión terminada la calma.' },
  menu: {
    titre: 'Dónde está cada cosa',
    lieux: { 'Safe Place': 'calmarme, encontrar ayuda', Quêtes: 'lo que hago hoy', Planning: 'preparar mañana y la semana', Accueil: 'mi acompañante, mi energía', Écosystème: 'conocerme mejor', Journal: 'escribir y guardar recuerdos' },
  },
};

export const GUIDE: Record<AppLanguage, TexteGuide> = { fr, en, es };
