// La roue des émotions : les mots, leurs définitions et la règle qui choisit le mot.
// Aucun affichage ici. L'écran appelle seulement resultatRoue().
// Textes à faire relire par un·e psychologue avant la mise en ligne.

export type EmotionRoue =
  | 'joie'
  | 'tristesse'
  | 'degout'
  | 'peur'
  | 'colere'
  | 'anxiete'
  | 'envie'
  | 'ennui'
  | 'embarras'
  | 'confiance'
  | 'surprise'
  | 'calme';

export const NOMS_ROUE: Record<EmotionRoue, string> = {
  joie: "Joie",
  tristesse: "Tristesse",
  degout: "Dégoût",
  peur: "Peur",
  colere: "Colère",
  anxiete: "Anxiété",
  envie: "Envie",
  ennui: "Ennui",
  embarras: "Embarras",
  confiance: "Confiance",
  surprise: "Surprise",
  calme: "Calme",
};

type Mot = {
  genre: 'm' | 'f';
  /** Niveaux 1 et 2, niveau 3, niveaux 4 et 5. */
  def: readonly [string, string, string];
  /** La grande description, la même à tous les niveaux. */
  long: string;
  /** Le Berry Tip : un petit geste à essayer, dans sa propre carte. */
  tip: string;
};

export const MOTS_ROUE: Record<string, Mot> = {
  "Joie": { genre: 'f', def: ["Un petit sourire qui pointe.", "Une joie sincère et chaleureuse.", "Un bonheur débordant, difficile à contenir."],
    long: "Quelque chose te fait du bien, et ton corps le sait : tu respires mieux, tu souris plus vite, tout semble un peu plus léger. La joie peut être grande ou toute petite, elle compte pareil. Tu n'as pas besoin de la mériter ni de l'expliquer. Elle peut arriver pour une grande nouvelle, un bon repas ou un rayon de soleil.",
    tip: "Si tu veux garder cette joie, note dans ton Journal ce qui l'a fait venir." },
  "Tristesse": { genre: 'f', def: ["Une petite pointe de mélancolie.", "Une tristesse qui pèse, mais qui passe.", "Un chagrin profond qui submerge."],
    long: "La tristesse arrive souvent quand on perd quelque chose, quand on est déçu·e ou quand on se sent seul·e. Elle ralentit tout, parce que ton corps demande du réconfort. Pleurer, te taire ou te mettre sous une couverture, ça a le droit d'exister. Elle ne suit pas toujours une logique : elle peut revenir longtemps après, à cause d'un détail.",
    tip: "Tu peux t'offrir une boisson chaude, un câlin ou un moment de repos, sans culpabiliser." },
  "Dégoût": { genre: 'm', def: ["Un léger rejet.", "Un dégoût net et assumé.", "Une aversion totale, viscérale."],
    long: "Quelque chose ne te convient pas, et tout ton corps dit non. Ça peut venir d'une odeur, d'une texture, d'une situation ou de la façon dont quelqu'un se comporte. Cette réaction sert à te protéger, tu n'as pas à te forcer. Certaines personnes ressentent les odeurs et les textures beaucoup plus fort que d'autres, et c'est bien réel.",
    tip: "Si tu le peux, éloigne-toi, puis retrouve une odeur ou une matière que tu aimes." },
  "Peur": { genre: 'f', def: ["Une petite appréhension.", "Une peur qui serre le ventre.", "Une terreur qui paralyse tout entier."],
    long: "C'est ton système d'alarme : il s'allume pour te protéger d'un danger, réel ou imaginé. Le cœur bat vite, le ventre se serre, on a envie de fuir ou de ne plus bouger. Avoir peur ne veut pas dire que tu es faible. Ton corps réagit avant même que tu aies le temps de réfléchir.",
    tip: "Si tu n'es pas en danger là, tout de suite, pose tes pieds au sol et souffle lentement." },
  "Colère": { genre: 'f', def: ["Un agacement léger.", "Une colère qui monte, difficile à ignorer.", "Une rage brûlante, presque incontrôlable."],
    long: "La colère dit souvent qu'une limite a été dépassée ou que quelque chose est injuste. Elle donne beaucoup d'énergie d'un coup : chaleur, mâchoire serrée, envie de crier. La ressentir n'est pas mal, et ça ne fait pas de toi une mauvaise personne. Elle cache parfois autre chose dessous, comme de la peine, de la fatigue ou de la peur.",
    tip: "Bouge un peu, marche ou secoue les mains, avant de décider quoi en faire." },
  "Anxiété": { genre: 'f', def: ["Un léger souci.", "Une inquiétude qui prend de la place.", "Une détresse qui paralyse."],
    long: "Ton esprit essaie de prévoir tout ce qui pourrait mal se passer, pour mieux te préparer. Le souci, c'est qu'il tourne parfois sans s'arrêter, même quand rien n'arrive. Tu peux avoir la gorge serrée, le ventre noué ou du mal à te concentrer. Ce n'est pas un manque de courage, c'est une alarme réglée un peu trop fort.",
    tip: "Pour revenir au présent, nomme cinq choses que tu vois autour de toi." },
  "Envie": { genre: 'f', def: ["Un petit désir passager.", "Une envie qui titille, insistante.", "Une convoitise dévorante."],
    long: "Il y a quelque chose que tu voudrais avoir, faire ou devenir. Parfois ça te porte, parfois ça pique, surtout quand tu regardes ce que les autres ont. L'envie montre ce qui compte pour toi. Elle peut porter sur un objet, un talent, une amitié ou une façon de vivre.",
    tip: "Demande-toi ce que cette envie raconte de tes propres désirs, plutôt que de te comparer." },
  "Ennui": { genre: 'm', def: ["Un ennui léger, sans gravité.", "Un ennui qui s'installe, pesant.", "Un vide total, écrasant."],
    long: "Rien n'accroche, le temps s'étire et tout paraît un peu plat. L'ennui dit souvent qu'il manque quelque chose : du nouveau, du sens, ou simplement du repos. Il peut être vraiment pénible quand ton cerveau a besoin de stimulation. Ce n'est pas de la paresse, et ça n'a rien à voir avec ta valeur.",
    tip: "Essaie une petite chose différente, très courte, ou donne-toi le droit de ne rien faire." },
  "Embarras": { genre: 'm', def: ["Une petite gêne.", "Un embarras qui pique les joues.", "Une honte immense, difficile à porter."],
    long: "Tu as l'impression que tout le monde a vu, et tu voudrais te cacher un instant. Les joues chauffent, on repense à ce qu'on a dit ou fait. C'est parce que tu tiens à ta place parmi les autres. Ces moments arrivent à tout le monde, et les autres les oublient souvent bien plus vite que toi.",
    tip: "Rappelle-toi un moment gênant vécu par quelqu'un d'autre : tu l'avais sûrement presque oublié." },
  "Confiance": { genre: 'f', def: ["Une petite assurance qui pointe.", "Une confiance solide et posée.", "Une certitude totale, inébranlable."],
    long: "Tu sens que tu peux t'appuyer sur quelqu'un, sur une situation ou sur toi. Les épaules descendent, tu surveilles moins ce qui se passe autour. La confiance se construit petit à petit, et elle a le droit d'avoir des limites. Quand elle est là, on ose plus facilement parler, essayer ou se tromper.",
    tip: "Garde en tête ce qui t'aide à te sentir comme ça." },
  "Surprise": { genre: 'f', def: ["Un moment inattendu, plutôt sympa.", "Un choc agréable qui bouscule.", "Un bouleversement total de tes attentes."],
    long: "Quelque chose est arrivé sans prévenir, et ton cerveau rattrape son retard. Ça peut être agréable ou pas du tout, surtout si tu as besoin de savoir les choses à l'avance. Tu as le droit de ne pas réagir tout de suite. Même une bonne surprise peut fatiguer, parce qu'il faut tout réorganiser dans ta tête.",
    tip: "Prends un instant pour comprendre ce qui vient de changer." },
  "Calme": { genre: 'm', def: ["Une légère détente.", "Un calme profond et stable.", "Une paix totale, un silence intérieur complet."],
    long: "Ton corps n'a rien à surveiller pour le moment. La respiration est plus lente, les pensées font moins de bruit. Ce n'est pas du vide ni de la paresse, c'est un vrai repos. Il peut sembler étrange si tu as l'habitude d'être en alerte, et c'est normal d'avoir besoin de t'y faire.",
    tip: "Profite de ce qui t'entoure, sans chercher à en faire quelque chose." },
  "Extase": { genre: 'f', def: ["Un bonheur intense mais léger.", "Une joie débordante qui envahit tout.", "Un état de félicité totale, presque irréel."],
    long: "La joie prend toute la place, comme une vague chaude qui monte d'un coup. Tu peux avoir envie de rire, de pleurer ou de sauter partout. C'est très beau, et ça peut aussi fatiguer, parce que c'est très intense. Pendant un moment, plus rien d'autre n'existe.",
    tip: "Savoure, et prévois un moment doux pour redescendre tranquillement." },
  "Mélancolie": { genre: 'f', def: ["Un flou doux entre rire et larme.", "Un sentiment nostalgique doux-amer.", "Une tristesse profonde mêlée de beauté."],
    long: "C'est une tristesse douce, avec un peu de beauté dedans. Une chanson, une photo ou une saison peuvent la faire venir. Tu souris presque, et en même temps quelque chose te manque. C'est souvent le signe que quelque chose a beaucoup compté pour toi.",
    tip: "Tu n'as rien à réparer, tu peux juste rester un peu avec ce souvenir." },
  "Plaisir coupable": { genre: 'm', def: ["Un petit plaisir qui te gêne un peu.", "Ça te plaît et ça te dérange en même temps.", "Tu aimes ça autant que tu t'en veux d'aimer ça."],
    long: "Tu aimes quelque chose, et une petite voix te dit que tu ne devrais pas. Ça peut être une série, une musique, un goût ou une façon de t'amuser. Cette gêne vient souvent du regard des autres plus que de toi. Si ça ne fait de mal à personne, ni à toi, tu as le droit d'aimer ça.",
    tip: "Offre-toi un petit moment avec ce que tu aimes, sans t'excuser." },
  "Frisson": { genre: 'm', def: ["Un petit trouble agréable.", "Ça fait peur, et c'est excitant.", "Ton cœur bat fort, entre la peur et le plaisir."],
    long: "C'est la peur qui amuse : un manège, une histoire qui fait peur, une première fois. Ton cœur bat vite, mais une partie de toi en redemande. Les deux peuvent exister ensemble, sans que ce soit bizarre. Ce qui le rend agréable, c'est que tu sais que tu es en sécurité.",
    tip: "Tu peux t'arrêter dès que ça ne t'amuse plus." },
  "Fougue": { genre: 'f', def: ["Un élan vif et décidé.", "Une énergie vive qui a envie d'agir.", "Un feu intérieur difficile à retenir."],
    long: "Tu as du feu dans le ventre et envie que ça bouge. Cette énergie mélange le plaisir et un petit côté rebelle. Elle est précieuse pour créer, défendre une idée ou te lancer. Elle peut te rendre très direct·e, et surprendre les gens autour.",
    tip: "Choisis une seule chose où mettre cette énergie, pour ne pas t'éparpiller ni t'épuiser." },
  "Exaltation": { genre: 'f', def: ["Un enthousiasme bouillonnant.", "Une excitation mêlée d'appréhension.", "Un état d'hyperactivité émotionnelle intense."],
    long: "Tu es très excité·e par ce qui arrive, et un peu inquiet·e en même temps. Les idées vont vite, le corps ne tient pas en place. De l'extérieur, on voit surtout l'enthousiasme, mais à l'intérieur ça peut être beaucoup. Tu peux avoir du mal à dormir ou à penser à autre chose.",
    tip: "Pense à boire, à manger et à souffler entre deux élans." },
  "Enthousiasme": { genre: 'm', def: ["Une envie qui te fait sourire.", "Tu as hâte, et ça te porte.", "Un élan immense, tu voudrais commencer tout de suite."],
    long: "Tu as une envie qui te réjouit, et tu voudrais déjà y être. Les idées arrivent, tu as envie d'en parler à tout le monde. C'est un super moteur pour commencer quelque chose. Ton enthousiasme a le droit d'être grand, même si les autres trouvent que tu en fais trop.",
    tip: "Note tes idées maintenant, et choisis juste la première petite étape." },
  "Lassitude": { genre: 'f', def: ["Un plaisir un peu moins vif que d'habitude.", "Ce qui te plaisait ne te fait plus grand-chose.", "Même ce que tu aimes te fatigue."],
    long: "Ce que tu aimes d'habitude ne te fait plus autant d'effet. Ça ne veut pas dire que tu ne l'aimeras plus jamais. Parfois on a trop fait la même chose, parfois on est simplement fatigué·e. Ton cerveau a peut-être besoin de nouveau, ou au contraire de moins de choses.",
    tip: "Laisse cette activité de côté un moment, elle pourra revenir plus tard." },
  "Amusement": { genre: 'm', def: ["Un sourire malgré toi.", "Un rire teinté de gêne légère.", "Une hilarité qui efface toute gêne."],
    long: "Quelque chose te fait rire, même si c'est un peu gênant. C'est le petit fou rire au mauvais moment, ou la maladresse dont on se moque gentiment. Rire de soi peut faire du bien quand c'est doux. Si le rire cache une vraie gêne, tu as aussi le droit de le dire.",
    tip: "Raconte ce moment à quelqu'un qui rit avec toi, pas de toi." },
  "Optimisme": { genre: 'm', def: ["Une pointe d'espoir léger.", "Une confiance tournée vers l'avenir.", "Une conviction inébranlable que tout ira bien."],
    long: "Tu sens que les choses peuvent bien se passer. Tu ne sais pas tout, mais tu as assez confiance pour avancer. Ce n'est pas faire semblant que tout va bien, c'est laisser une place au bon. Tu peux être optimiste et garder quelques doutes, l'un n'empêche pas l'autre.",
    tip: "Profites-en pour prévoir une petite chose qui te fera plaisir." },
  "Émerveillement": { genre: 'm', def: ["Un petit sourire de surprise.", "Une fascination joyeuse et inattendue.", "Un éblouissement total face à la beauté du moment."],
    long: "Quelque chose de beau t'attrape sans prévenir : un ciel, un détail, une phrase, une découverte. Pendant un instant, le reste disparaît. Certaines personnes ressentent ça très fort, et c'est une richesse. Ça n'a pas besoin d'être important pour les autres.",
    tip: "Prends le temps de regarder encore, rien ne presse." },
  "Contentement": { genre: 'm', def: ["Un bien-être discret.", "Une satisfaction tranquille et posée.", "Une plénitude calme qui remplit tout l'être."],
    long: "Tu as ce qu'il te faut, là, maintenant. Ce n'est pas une grande joie qui fait du bruit, c'est une chaleur tranquille. On passe souvent à côté, parce qu'elle est discrète. Tu n'as envie d'être ni ailleurs, ni quelqu'un d'autre.",
    tip: "Reste un peu avec cette chaleur, tu n'as rien à ajouter." },
  "Désespoir": { genre: 'm', def: ["Un découragement passager.", "Une douleur sourde et persistante.", "Un sentiment d'impasse totale."],
    long: "Tout paraît bouché, et tu n'arrives plus à imaginer que ça change. C'est une douleur très lourde, et ce n'est ni une faiblesse ni ta faute. Quand on souffre autant, le cerveau cache les autres chemins, même s'ils existent. Ce que tu ressens est réel, et tu mérites d'être aidé·e.",
    tip: "Ne reste pas seul·e avec ça : parle à quelqu'un de confiance, ou touche « Besoin d'aide ? » juste en dessous." },
  "Amertume": { genre: 'f', def: ["Un petit goût de déçu.", "Une déception qui laisse un mauvais goût.", "Une déception profonde, difficile à avaler."],
    long: "Une déception n'est pas bien passée, et elle laisse un mauvais goût. Tu repenses à ce qui aurait dû être différent. L'amertume dit souvent que tu avais donné beaucoup, ou espéré beaucoup. Elle peut revenir quand tu vois d'autres personnes avoir ce que tu attendais.",
    tip: "Tu peux écrire ce que tu n'as pas pu dire, puis le déchirer." },
  "Désarroi": { genre: 'm', def: ["Un moment où tu te sens un peu perdu·e.", "Tu ne sais plus à quoi te raccrocher.", "Tu te sens complètement perdu·e, sans repère."],
    long: "Tu te sens perdu·e, comme si les repères habituels avaient bougé. Tu ne sais pas quoi faire, ni parfois quoi ressentir. Tu n'as pas besoin de tout résoudre maintenant. Ça arrive souvent après un changement, une dispute ou une mauvaise nouvelle.",
    tip: "Retrouve une chose connue, un objet, un lieu ou une personne, et commence par là." },
  "Rancœur": { genre: 'f', def: ["Un souvenir qui pique encore.", "Une blessure qui reste, avec de la colère dedans.", "Une blessure ancienne qui fait toujours très mal."],
    long: "Quelqu'un ou quelque chose t'a blessé·e, et ce n'est pas réparé. La colère reste, parce que la tristesse dessous n'a pas été entendue. Tu n'es pas obligé·e de pardonner, ni de le faire vite. La rancœur peut se réveiller des mois plus tard, pour un mot ou un lieu.",
    tip: "Mettre des mots sur ce qui t'a fait mal peut déjà alléger un peu." },
  "Accablement": { genre: 'm', def: ["Une journée un peu lourde à porter.", "Tout pèse trop lourd d'un coup.", "Le poids est si grand que tu ne sais plus par où commencer."],
    long: "Il y a trop de choses à porter en même temps. Même une petite tâche peut sembler énorme, et ce n'est pas de la paresse. Ton corps et ta tête disent qu'ils ont atteint leur limite. Tu peux avoir envie de pleurer, de dormir ou de tout annuler.",
    tip: "Pose tout ce qui peut attendre, et demande de l'aide pour une seule chose." },
  "Déception": { genre: 'f', def: ["Un espoir légèrement douché.", "Une attente non comblée qui fait mal.", "Un effondrement de tes espoirs."],
    long: "Tu espérais quelque chose, et ce n'est pas arrivé comme tu voulais. Ça fait mal parce que ça comptait pour toi. Tu as le droit d'être triste, même si les autres trouvent que ce n'est pas grave. La déception peut venir de quelqu'un, d'un projet, ou de toi.",
    tip: "Laisse passer un peu de temps avant de décider si tu veux réessayer." },
  "Cafard": { genre: 'm', def: ["Un brin de morosité.", "Un vague à l'âme persistant.", "Un moral au plus bas, plus rien ne fait envie."],
    long: "Tout est gris, sans raison précise. Tu n'as pas très envie de bouger, ni de parler, ni de choisir. Ça arrive, et ça passe souvent par petits bouts. Même les choses faciles demandent un effort de plus.",
    tip: "Ouvre une fenêtre, mets une musique que tu connais bien, et si ça dure, parles-en à quelqu'un." },
  "Regret": { genre: 'm', def: ["Une petite chose que tu aurais aimé faire autrement.", "Tu aurais voulu que ça se passe autrement.", "Un moment que tu rejoues sans cesse dans ta tête."],
    long: "Tu repenses à un moment et tu voudrais l'avoir vécu autrement. Ça montre que tu as des valeurs et que tu fais attention. Mais tu as fait avec ce que tu savais et l'énergie que tu avais ce jour-là. Aujourd'hui tu vois la situation autrement, parce que tu as appris des choses depuis.",
    tip: "Tu peux réparer une petite chose si c'est possible, ou te parler comme à une amie ou un ami." },
  "Réconfort": { genre: 'm', def: ["Un peu de douceur dans un moment triste.", "Tu es triste, mais tu te sens soutenu·e.", "Tu peux pleurer, tu sais que tu n'es pas seul·e."],
    long: "Il y a de la peine, et il y a aussi quelqu'un ou quelque chose qui te tient. Un message, un animal, une couverture ou un souvenir suffisent parfois. Accepter du soutien, ce n'est pas être un poids. La tristesse ne disparaît pas tout de suite, mais elle devient plus facile à porter.",
    tip: "Laisse-toi porter un peu, tu n'as pas à aller bien tout de suite." },
  "Consternation": { genre: 'f', def: ["Un moment figé, surpris et triste.", "Un choc qui laisse sans voix.", "Un abattement profond face à l'inattendu."],
    long: "Tu ne t'attendais pas à ça, et la nouvelle te laisse sans mots. Tu peux te sentir vide, figé·e ou comme dans un mauvais rêve. Ton cerveau a besoin de temps pour comprendre. Certaines personnes pleurent, d'autres ne montrent rien, et les deux sont possibles.",
    tip: "Ne prends pas de grande décision maintenant, et reste près d'une personne ou d'un lieu rassurant." },
  "Acceptation": { genre: 'f', def: ["Un calme qui vient doucement.", "Une paix avec ce qui fait mal.", "Une sérénité totale face à la perte."],
    long: "Ce n'est pas être d'accord, ni oublier. C'est arrêter un instant de lutter contre ce qui est déjà là. La peine peut encore exister, mais elle prend moins toute la place. Ça va et ça vient, et tu as le droit d'avancer à ton rythme.",
    tip: "Pose une main sur ton cœur et dis-toi : « c'est là, et je fais de mon mieux »." },
  "Aversion": { genre: 'f', def: ["Une chose que tu préfères éviter.", "Un dégoût clairement ressenti.", "Une répulsion physique et mentale."],
    long: "Tu ne veux vraiment pas de ça près de toi. Ton corps recule, se tend ou a envie de partir. Ça peut arriver avec une texture, un bruit, un lieu ou une personne, même si les autres ne comprennent pas. Ton « non » suffit, tu n'as pas à le prouver.",
    tip: "Prépare une phrase courte à garder sous la main, comme « non merci, je n'aime pas ça »." },
  "Horreur": { genre: 'f', def: ["Quelque chose te met mal à l'aise.", "Quelque chose te repousse et t'effraie.", "Une image ou une idée insupportable à regarder."],
    long: "Ce que tu as vu, entendu ou imaginé est trop dur à regarder. Le corps peut trembler, se figer ou avoir la nausée. Tu as le droit de détourner les yeux et de fermer la page. Ce n'est pas être fragile, c'est ta façon de te protéger.",
    tip: "Entoure-toi de choses douces, et parle à quelqu'un si les images reviennent." },
  "Mépris": { genre: 'm', def: ["Un regard condescendant fugace.", "Un dédain assumé et permanent.", "Une hostilité totale teintée de dégoût."],
    long: "Tu regardes quelqu'un ou quelque chose de haut, parce que ça va contre ce que tu trouves juste. Parfois ça protège d'une blessure ou d'une colère qu'on n'arrive pas à dire. Le ressentir ne fait pas de toi quelqu'un de méchant. Le mépris crée de la distance, et ça peut rassurer un moment.",
    tip: "Demande-toi ce qui t'a blessé·e ou choqué·e dessous." },
  "Répulsion": { genre: 'f', def: ["Un malaise léger.", "Un écœurement net.", "Une nausée émotionnelle intense."],
    long: "Quelque chose te met très mal à l'aise, et tu veux de la distance. Ta tête s'inquiète pendant que ton corps dit non. C'est un signal à écouter, surtout si une personne ne respecte pas tes limites. Tu peux avoir envie de te laver les mains, de sortir ou de changer de pièce.",
    tip: "Éloigne-toi dès que tu peux, et parles-en à quelqu'un de confiance si besoin." },
  "Jalousie": { genre: 'f', def: ["Un pincement doux.", "Un désir amer de ce que l'autre a.", "Une envie corrosive et obsessionnelle."],
    long: "Quelqu'un a ce que tu voudrais, ou tu as peur de perdre ta place. C'est une émotion inconfortable, dont on a souvent honte. Pourtant presque tout le monde la connaît. Elle peut te montrer ce qui te manque : du temps, de l'attention, de la sécurité ou de la reconnaissance.",
    tip: "Écris « ce qui me manque, c'est… » et termine la phrase, juste pour toi." },
  "Cynisme": { genre: 'm', def: ["Un humour piquant.", "Un doute généralisé envers tout.", "Un rejet total de toute sincérité."],
    long: "Tu n'y crois plus trop, et tu préfères en rire ou lever les yeux au ciel. C'est souvent une carapace, après trop de déceptions. Elle protège, mais elle peut aussi t'éloigner de ce qui te ferait du bien. Attendre le pire évite d'être surpris·e, mais ça laisse peu de place au reste.",
    tip: "Cherche une seule petite chose qui te semble encore sincère." },
  "Malaise": { genre: 'm', def: ["Un inconfort subtil.", "Une tension peu facile à nommer.", "Un sentiment d'étrangeté profond."],
    long: "Quelque chose cloche, et tu n'arrives pas à dire quoi. L'ambiance, une remarque ou un regard suffisent parfois. Tu n'as pas besoin d'une explication parfaite pour écouter ce ressenti. Ton corps remarque souvent les choses avant que tu trouves les mots.",
    tip: "Tu as le droit de changer de sujet, de sortir ou de rentrer chez toi." },
  "Scepticisme": { genre: 'm', def: ["Un doute discret.", "Une méfiance qui prend racine.", "Un rejet total de ce qu'on te propose."],
    long: "On te dit que tout va bien, mais tu n'es pas convaincu·e. Tu veux des preuves, du temps ou des détails. Poser des questions, ce n'est pas être difficile. Tu as peut-être déjà été déçu·e en croyant trop vite.",
    tip: "Attends d'en savoir assez avant de dire oui." },
  "Choc": { genre: 'm', def: ["Une surprise désagréable.", "Un dégoût qui te prend de court.", "Une sidération totale, presque nauséeuse."],
    long: "Tu ne t'y attendais pas, et c'est très désagréable. Le corps peut se figer, chauffer ou avoir envie de partir. Tu n'as pas à trouver la bonne réaction. Tu peux repenser à la scène plusieurs fois, le temps que ton cerveau la range.",
    tip: "Éloigne-toi si tu peux, bois un peu d'eau, et reviens-y plus tard si tu le veux." },
  "Indifférence": { genre: 'f', def: ["Un léger détachement.", "Un désintérêt calme et posé.", "Une froideur totale, plus rien ne touche."],
    long: "Ça ne te touche pas, ou ça ne te touche plus. Parfois c'est simplement que le sujet ne t'intéresse pas. Parfois ton cerveau baisse le volume parce qu'il a eu trop d'émotions. Les deux sont possibles, et tu n'es pas une personne froide pour autant.",
    tip: "Vérifie d'abord si tu as faim, soif ou sommeil, avant de chercher plus loin." },
  "Terreur": { genre: 'f', def: ["Une frayeur passagère.", "Une peur intense qui immobilise.", "Un effroi total qui prend le corps en otage."],
    long: "La peur est si forte qu'elle prend tout ton corps. Tu peux trembler, te figer, avoir du mal à parler ou à respirer. Ton alarme est au maximum, ce n'est pas toi qui exagères. Le temps peut sembler s'arrêter, et les sons devenir bizarres. Tu n'as pas choisi cette réaction, et elle va finir par redescendre.",
    tip: "Si tu es en danger, éloigne-toi et appelle le 112. Sinon, touche un objet solide et souffle lentement." },
  "Méfiance": { genre: 'f', def: ["Un petit doute, tu observes.", "Tu restes sur tes gardes, prêt·e à te défendre.", "Tu te protèges de tout, tout le temps."],
    long: "Tu gardes tes distances et tu observes. Quelque chose, maintenant ou dans ton passé, t'a appris à faire attention. Ça peut te protéger, et ça peut aussi beaucoup fatiguer. Tu remarques peut-être chaque changement de ton ou de regard.",
    tip: "Tu as le droit de donner ta confiance petit à petit, à qui la respecte." },
  "Panique": { genre: 'f', def: ["Une agitation brève.", "Une montée de stress intense.", "Une alerte qui déborde, dans le corps et dans la tête."],
    long: "L'alarme s'emballe : cœur rapide, souffle court, vertiges, impression de perdre le contrôle. C'est très impressionnant, mais la vague finit par redescendre. La panique peut arriver sans raison visible, même dans un endroit calme. Après, on se sent souvent vidé·e, et c'est normal d'avoir besoin de repos.",
    tip: "Souffle longuement, plus longtemps que tu n'inspires, et sens tes pieds au sol. Si c'est la première fois, ou si une douleur t'inquiète, demande un avis médical." },
  "Hésitation": { genre: 'f', def: ["Une petite retenue avant d'y aller.", "Tu en as envie, mais tu n'oses pas encore.", "Tu es bloqué·e entre l'envie et la peur."],
    long: "Une partie de toi veut y aller, l'autre préfère attendre. Choisir peut demander beaucoup d'énergie, même pour de petites choses. Hésiter veut dire que tu prends la question au sérieux. Tu peux passer beaucoup de temps à imaginer toutes les fins possibles.",
    tip: "Essaie une version toute petite de ton envie, pour voir ce que ça te fait." },
  "Inquiétude": { genre: 'f', def: ["Une petite question qui trotte dans la tête.", "Un état de préoccupation permanent.", "Une angoisse diffuse et épuisante."],
    long: "Tu as du temps, et ta tête le remplit avec des « et si ». Quand il n'y a rien pour l'occuper, elle va chercher les soucis. Tout paraît souvent plus grand le soir, ou quand on est fatigué·e. Ça ne veut pas dire que tout est vrai.",
    tip: "Écris ce qui t'inquiète, puis entoure ce que tu peux vraiment changer. Le reste peut attendre dans un coin de la page." },
  "Timidité": { genre: 'f', def: ["Une retenue passagère.", "Un repli sur soi fréquent.", "Un blocage profond en présence des autres."],
    long: "Tu voudrais peut-être parler, mais le regard des autres te retient. Les mots se bloquent, les joues chauffent. Ce n'est pas un défaut, et tu n'as pas à devenir quelqu'un de bruyant. Avec les bonnes personnes, la timidité prend souvent moins de place.",
    tip: "Un petit signe, un message écrit ou une seule personne à la fois, c'est déjà beaucoup." },
  "Prudence": { genre: 'f', def: ["Une petite vigilance.", "Un besoin de prendre son temps.", "Une extrême prudence, chaque pas est pesé."],
    long: "Tu veux bien avancer, mais en regardant où tu mets les pieds. Tu as assez confiance pour essayer, et assez de peur pour rester attentif·ve. C'est un bon équilibre. Aller doucement n'est pas un manque de courage.",
    tip: "Prends le temps de poser tes questions et prévois une façon de t'arrêter." },
  "Effroi": { genre: 'm', def: ["Une peur soudaine.", "Une frayeur intense et immédiate.", "Un effroi total qui glace le sang."],
    long: "Tu as eu très peur d'un seul coup. Le corps sursaute avant même que tu comprennes ce qui se passe. Même quand c'est fini, il peut rester tendu un moment. Tu peux trembler, avoir froid ou avoir envie de pleurer, sans savoir pourquoi.",
    tip: "Laisse les tremblements passer, enveloppe-toi dans quelque chose et souffle doucement." },
  "Vigilance": { genre: 'f', def: ["Une attention discrète.", "Un calme attentif, prêt à réagir.", "Une vigilance totale, rien n'échappe à ton regard."],
    long: "Tu es calme, mais tu gardes un œil ouvert. Tu remarques les bruits, les mouvements et les changements. C'est utile dans un endroit nouveau, et fatigant si ça dure toute la journée. Tu peux avoir du mal à te détendre, même quand tout va bien.",
    tip: "Cherche un lieu où tu n'as rien à surveiller, même dix minutes." },
  "Rage": { genre: 'f', def: ["Une colère vive mais courte.", "Une fureur difficile à contenir.", "Un état d'explosion émotionnelle totale."],
    long: "La colère déborde et tout ton corps veut exploser. Il y a souvent beaucoup de douleur ou d'injustice dessous. L'émotion a le droit d'être là, mais sans te faire de mal, ni en faire aux autres. La rage peut faire peur, même à toi, et elle finit toujours par redescendre.",
    tip: "Éloigne-toi, serre un coussin, crie dedans ou marche vite jusqu'à ce que ça baisse." },
  "Agitation": { genre: 'f', def: ["Un état nerveux temporaire.", "Une tension intérieure palpable.", "Une hyperactivité émotionnelle épuisante."],
    long: "Ça bouge partout, dans la tête et dans le corps. Tu passes d'une chose à l'autre et un rien t'agace. Ce trop-plein a besoin de sortir. Rester assis·e ou écouter quelqu'un peut devenir très difficile.",
    tip: "Marche, secoue les bras ou écoute une musique forte, puis baisse la lumière et le bruit." },
  "Rivalité": { genre: 'f', def: ["Une compétition saine.", "Un besoin fort de surpasser l'autre.", "Une hostilité ouverte et tenace."],
    long: "Tu veux faire mieux que quelqu'un, et ça t'agace qu'il ou elle soit devant. Ça peut te motiver, ou te gâcher le plaisir. La réussite de l'autre n'enlève rien à ta valeur. La rivalité est souvent plus forte avec les personnes qui nous ressemblent.",
    tip: "Regarde le chemin que toi, tu as fait depuis le début." },
  "Frustration": { genre: 'f', def: ["Un léger agacement face à un blocage.", "Un sentiment de stagnation pesant.", "Une rage froide de ne pas pouvoir avancer."],
    long: "Tu voudrais que ça avance, et ça bloque. Tu as peut-être déjà essayé plusieurs fois, et l'énergie devient de l'agacement. Ce n'est pas que tu es nul·le, c'est que l'obstacle est réel. Tu peux avoir envie de tout lâcher, ou de tout casser.",
    tip: "Fais une pause, puis coupe la tâche en un morceau beaucoup plus petit." },
  "Vexation": { genre: 'f', def: ["Une petite pique qui agace.", "On t'a touché·e là où ça pique.", "Tu te sens rabaissé·e, et ça te met très en colère."],
    long: "Une remarque, une moquerie ou un oubli t'a touché·e, et ça pique. Tu es gêné·e et en colère en même temps. Ce n'est pas « être trop sensible » : on a touché à quelque chose qui compte. Tu y repenses peut-être en boucle, en cherchant ce que tu aurais dû répondre.",
    tip: "Attends que ça descende un peu, puis dis simplement « ça m'a blessé·e », si tu en as envie." },
  "Détermination": { genre: 'f', def: ["Une envie légère d'agir.", "Une volonté ferme de faire face.", "Une détermination inébranlable, rien ne t'arrête."],
    long: "Tu sais ce que tu veux, et tu es prêt·e à tenir bon. La colère devient une force, parce que tu crois que c'est possible. Tu peux avancer sans tout faire aujourd'hui. Même si on te dit que c'est difficile, tu sens que ça vaut le coup.",
    tip: "Choisis une étape, et garde de l'énergie pour la suite." },
  "Indignation": { genre: 'f', def: ["Un agacement surpris.", "Une colère qui monte face à l'injustice.", "Une indignation totale, tu ne peux plus te taire."],
    long: "Tu viens de voir ou d'entendre quelque chose d'injuste, et ça te choque. Tes valeurs parlent très fort. Tu as le droit de dire que ce n'est pas normal. Ta réaction montre que tu tiens à ce que chacun soit bien traité.",
    tip: "Tu peux agir, demander du soutien, ou te protéger d'abord si tu n'as pas l'énergie." },
  "Fermeté": { genre: 'f', def: ["Une petite affirmation de toi.", "Un calme qui pose des limites claires.", "Une fermeté totale, ta décision est prise."],
    long: "Tu sais où est ta limite, et tu peux la dire sans crier. Ta colère est là, mais elle est posée. Dire non ne fait pas de toi une personne égoïste. Certaines personnes n'aimeront pas ta réponse, et ta limite reste valable.",
    tip: "Une phrase courte suffit, et tu n'as pas à te justifier." },
  "Détresse": { genre: 'f', def: ["Un inconfort passager.", "Une souffrance émotionnelle réelle.", "Un état d'urgence intérieure intense."],
    long: "C'est trop, et tu n'arrives plus à te calmer par tes propres moyens. L'angoisse prend toute la place, dans la tête et dans le corps. Demander de l'aide maintenant est une bonne idée, même si tu ne sais pas expliquer. Tu ne déranges personne en disant que ça ne va pas.",
    tip: "Appelle une personne de confiance, ou touche « Besoin d'aide ? » juste en dessous." },
  "Impatience": { genre: 'f', def: ["Tu regardes un peu trop l'heure.", "Tu voudrais que ce soit déjà là.", "L'attente devient presque impossible."],
    long: "Tu attends quelque chose, et chaque minute paraît longue. Ton corps voudrait déjà y être, et rester en place devient difficile. L'attente peut être vraiment dure quand on ne sait pas combien de temps elle va durer. Ça peut te rendre plus irritable, sans que tu le veuilles.",
    tip: "Coupe l'attente en petits morceaux, avec une activité simple pour chacun." },
  "Nervosité": { genre: 'f', def: ["Tu gigotes un peu.", "Tu tournes en rond sans arriver à te poser.", "Ton corps et ta tête n'arrivent plus à s'arrêter."],
    long: "Tu n'as rien à faire de précis, et pourtant tu n'arrives pas à te poser. Les jambes bougent, les doigts tapotent, les pensées sautent. Ton corps cherche où mettre son énergie. Bouger n'est pas impoli, c'est parfois ce qui t'aide à rester là.",
    tip: "Donne à ton corps quelque chose à faire : un objet à manipuler, une marche ou un petit rangement." },
  "Trac": { genre: 'm', def: ["De petits papillons dans le ventre.", "La peur de mal faire devant les autres.", "La peur du regard des autres te coupe tes moyens."],
    long: "Tu vas peut-être parler, montrer quelque chose ou rencontrer des gens. Le ventre se noue et tu imagines tout ce qui pourrait rater. Ça arrive même aux personnes qui ont l'habitude. Le trac montre que ce moment compte pour toi.",
    tip: "Prépare ta première phrase, souffle doucement, et rappelle-toi qu'une petite erreur n'est pas une catastrophe." },
  "Espoir": { genre: 'm', def: ["Une petite lueur malgré l'inquiétude.", "Un espoir teinté de doute.", "Une foi profonde que les choses vont s'arranger."],
    long: "Tu n'es sûr·e de rien, mais tu sens que ça peut aller mieux. L'inquiétude est encore là, avec une petite lumière à côté. Tu n'as pas besoin d'y croire très fort pour que ça compte. L'espoir peut être tout petit certains jours, et revenir le lendemain.",
    tip: "Prends soin de cette petite lumière avec un geste facile aujourd'hui." },
  "Appréhension": { genre: 'f', def: ["Tu es un peu sur le qui-vive.", "Une inquiétude face à l'inconnu.", "Une appréhension totale, tout semble menaçant."],
    long: "Quelque chose de nouveau ou d'imprévu arrive, et tu ne sais pas à quoi t'attendre. Ton cerveau remplit les trous avec des scénarios. Avoir plus d'informations peut beaucoup aider. Ne pas savoir est parfois plus dur que la chose elle-même.",
    tip: "Demande où, quand, avec qui et combien de temps, tu as le droit de vouloir savoir." },
  "Apaisement": { genre: 'm', def: ["Un souffle qui se relâche.", "Un calme qui dissout l'inquiétude.", "Une paix profonde, l'angoisse s'efface enfin."],
    long: "La tension redescend, comme après une longue journée. Il reste peut-être un peu d'inquiétude, mais elle fait moins de bruit. Ton corps comprend qu'il peut relâcher. Tu peux bâiller, avoir sommeil ou avoir faim d'un coup.",
    tip: "Ne te remets pas tout de suite à courir, laisse ce calme s'installer." },
  "Ambition": { genre: 'f', def: ["Un désir de faire mieux.", "Une motivation forte et orientée.", "Une très forte envie de réussir."],
    long: "Tu veux aller loin, faire mieux ou créer quelque chose de grand. Cette envie peut te donner beaucoup d'élan. Elle peut aussi te faire oublier de te reposer. Ta valeur ne dépend pas de ce que tu réussis, et les petites étapes comptent aussi.",
    tip: "Écris ta prochaine petite étape et, juste à côté, ton prochain moment de repos." },
  "Rêverie": { genre: 'f', def: ["Ta tête s'échappe un instant.", "Ta tête part ailleurs, vers autre chose.", "Tu es très loin d'ici, dans tes envies."],
    long: "Ta tête quitte la pièce et part se promener ailleurs. Elle imagine d'autres lieux, d'autres vies, d'autres projets. C'est souvent là que naissent les idées, même si on te dit que tu es dans la lune. C'est aussi une façon de te reposer du bruit autour.",
    tip: "Si une image te plaît, note-la ou dessine-la avant qu'elle s'envole." },
  "Tentation": { genre: 'f', def: ["Une petite envie que tu gardes pour toi.", "Une envie que tu as du mal à avouer.", "Une envie très forte, et la gêne qui va avec."],
    long: "Tu as envie de quelque chose, mais tu n'oses pas vraiment le dire. Tu te demandes ce que les autres penseraient. Avoir une envie ne t'oblige à rien. Elle peut être toute simple, ou te sembler énorme parce que tu la gardes en secret.",
    tip: "Regarde si cette envie te respecte, toi et les autres, puis choisis tranquillement." },
  "Aspiration": { genre: 'f', def: ["Un petit désir tourné vers demain.", "Une envie confiante de progresser.", "Une aspiration profonde à devenir plus."],
    long: "Tu imagines une version de ta vie qui te ressemble plus. Tu sens que c'est possible, même si c'est encore loin. Il n'y a pas d'âge ni de vitesse pour y aller. Cette vie n'a pas besoin de ressembler à celle des autres.",
    tip: "Écris ce que tu aimerais, sans chercher tout de suite comment faire." },
  "Inspiration": { genre: 'f', def: ["Une petite idée qui pointe.", "Une découverte qui te donne envie de faire.", "Les idées arrivent de partout, tu veux tout essayer."],
    long: "Tu viens de découvrir quelque chose, et ça te donne envie de créer ou d'essayer. Les idées se bousculent un peu. Tu n'as pas à toutes les réaliser. L'inspiration arrive souvent quand on ne la cherche pas.",
    tip: "Garde tes idées dans un carnet, et commence par celle qui t'amuse le plus." },
  "Contemplation": { genre: 'f', def: ["Une envie qui se pose doucement.", "Un désir calme, sans urgence.", "Une contemplation totale, tu savoures sans rien vouloir de plus."],
    long: "Tu regardes ou tu imagines ce que tu aimes, sans avoir besoin de l'avoir tout de suite. L'envie est là, mais elle est tranquille. C'est un moment où on ne produit rien, et c'est très bien. Le temps passe autrement, sans but et sans pression.",
    tip: "Laisse tes yeux ou tes pensées se poser aussi longtemps que tu veux." },
  "Apathie": { genre: 'f', def: ["Un détachement temporaire.", "Un manque d'élan profond.", "Une absence totale de motivation ou d'émotion."],
    long: "Plus rien ne donne envie, même les choses simples. Tu n'es pas paresseux·se : il n'y a plus beaucoup d'élan disponible. Ça peut venir de la fatigue, d'un trop-plein ou d'une période difficile. Les autres peuvent croire que tu t'en fiches, alors que tu es surtout vidé·e.",
    tip: "Fais juste une chose pour ton corps, comme boire ou te laver le visage, et parles-en si ça dure." },
  "Flottement": { genre: 'm', def: ["Un petit blanc, un peu gênant.", "Un moment creux où tu ne sais pas où te mettre.", "Tu te sens de trop, et le temps ne passe pas."],
    long: "Tu es là, mais tu ne sais pas trop où te mettre ni quoi dire. Le silence paraît long, la situation un peu bizarre. Les autres le vivent souvent aussi, sans le montrer. Ce n'est pas que tu es de trop, c'est juste un moment sans mode d'emploi.",
    tip: "Tu peux observer, poser une question toute simple, ou aller faire un tour." },
  "Confort": { genre: 'm', def: ["Une habitude qui fait du bien.", "Un quotidien sans surprise, qui rassure.", "Tout est connu, tout est à sa place."],
    long: "C'est connu, c'est prévisible, et ça repose. Les mêmes gestes, les mêmes lieux ou la même série peuvent vraiment rassurer. Aimer ses habitudes n'a rien d'ennuyeux. Savoir ce qui va se passer laisse de l'énergie pour le reste.",
    tip: "Garde ce cocon, et n'en sors que quand tu en as envie." },
  "Curiosité": { genre: 'f', def: ["Un petit intérêt qui pointe.", "Une envie de découvrir malgré l'ennui.", "Une curiosité dévorante, tu veux tout savoir."],
    long: "Tu t'ennuyais un peu, et quelque chose vient de t'attraper. Tu veux savoir, comprendre, essayer. Ça peut t'emmener très loin, parfois pendant des heures. C'est une belle façon d'apprendre, même quand le sujet paraît bizarre aux autres.",
    tip: "Suis le fil avec plaisir, et mets un petit rappel pour boire et manger." },
  "Farniente": { genre: 'm', def: ["Un ennui doux, sans pression.", "Un calme paresseux, agréable.", "Un farniente total, plus rien ne presse."],
    long: "Tu ne fais rien, et c'est agréable. Personne ne t'attend, rien ne presse. Le repos n'a pas besoin d'être gagné. Ton cerveau continue de ranger et de réparer, même quand tu ne fais rien.",
    tip: "Allonge-toi, regarde le plafond ou le ciel, et laisse le temps passer sans le remplir." },
  "Honte": { genre: 'f', def: ["Une gêne qui reste un peu.", "Une gêne qui brûle de l'intérieur.", "Une honte immense, tu voudrais te cacher."],
    long: "Tu as l'impression que le problème, c'est toi. Ça brûle à l'intérieur, et tu voudrais que personne ne te voie. Mais une erreur, une différence ou ce qu'on t'a fait ne disent pas ce que tu vaux. La honte diminue souvent quand on en parle à quelqu'un de doux.",
    tip: "Choisis une personne douce, et dis-lui juste une petite partie de ce qui pèse." },
  "Vulnérabilité": { genre: 'f', def: ["Un petit inconfort de confiance.", "Un sentiment d'exposition, fragile.", "Une vulnérabilité totale, tout semble à nu."],
    long: "Tu as montré quelque chose de vrai, et tu te sens à découvert. Faire confiance demande du courage, surtout quand on a déjà été blessé·e. Tu peux t'ouvrir un peu, puis t'arrêter. Tu te demandes peut-être si tu en as trop dit.",
    tip: "Choisis des personnes qui prennent soin de ce que tu leur confies." },
  "Confusion": { genre: 'f', def: ["Une gêne surprise.", "Tu ne sais plus trop ce que tu ressens.", "Une confusion totale, plus rien ne semble clair."],
    long: "Il s'est passé quelque chose, et tu ne sais pas quoi en penser. Tu te sens un peu bête ou perdu·e, alors que c'est la situation qui n'est pas claire. Tu as le droit de demander qu'on répète ou qu'on explique autrement. Certaines phrases ou certains sous-entendus sont vraiment difficiles à comprendre.",
    tip: "Tu peux aussi attendre demain pour y voir plus clair." },
  "Pudeur": { genre: 'f', def: ["Une gêne calme, discrète.", "Une retenue tranquille de soi.", "Une pudeur profonde, un besoin de se protéger du regard."],
    long: "Il y a des choses que tu préfères garder pour toi. Ton corps, ton histoire ou tes émotions n'ont pas à être montrés à tout le monde. Ce n'est pas mentir, c'est choisir. Les personnes qui te respectent n'ont pas besoin de tout savoir.",
    tip: "Tu peux dire « je n'ai pas envie d'en parler », et ça suffit." },
  "Assurance": { genre: 'f', def: ["Une petite confiance en toi.", "Une certitude tranquille et posée.", "Une assurance totale, rien ne peut t'ébranler."],
    long: "Tu sais ce que tu vaux, ou au moins ce que tu sais faire. Tu te tiens plus droit·e et les mots viennent plus facilement. Ça n'empêche pas les doutes de revenir un autre jour. Ce n'est pas être prétentieux·se, c'est te voir avec justesse.",
    tip: "Note ce moment, il pourra t'aider quand tu en auras besoin." },
  "Ravissement": { genre: 'm', def: ["Une confiance surprise et agréable.", "Un plaisir inattendu et léger.", "Un ravissement total, comme un rêve éveillé."],
    long: "Quelque chose de bon arrive, et tu te laisses porter. Tu n'avais rien prévu, et pourtant tu te sens bien. C'est précieux quand les surprises sont d'habitude difficiles. Tu n'as pas besoin de le mériter, ni de rendre quelque chose en échange.",
    tip: "Garde un petit souvenir de ce moment, une photo, un mot ou un son." },
  "Sécurité": { genre: 'f', def: ["Un calme confiant.", "Un sentiment de protection tranquille.", "Une sécurité totale, rien ne peut t'atteindre ici."],
    long: "Ici, tu peux relâcher. Personne ne te juge, rien ne te menace, tu peux être toi. Ton corps a besoin de moments comme ça pour se réparer. Tu peux baisser la garde, enlever le masque et parler comme tu parles vraiment.",
    tip: "Repère ce qui t'aide, le lieu, la lumière, les personnes, pour pouvoir le retrouver." },
  "Stupeur": { genre: 'f', def: ["Un petit sursaut.", "Une surprise qui laisse figé·e.", "Une stupeur totale, incapable de réagir."],
    long: "C'est tellement inattendu que tout s'arrête. Tu ne bouges plus, tu ne trouves plus les mots, ta tête est blanche. C'est une réaction automatique, tu ne l'as pas choisie. On peut se reprocher après de ne pas avoir réagi, alors que le corps était en pause.",
    tip: "Attends que ça revienne, puis bouge doucement les doigts et les épaules." },
  "Fascination": { genre: 'f', def: ["Un calme curieux.", "Un intérêt paisible et attentif.", "Une fascination totale, le temps semble suspendu."],
    long: "Quelque chose capte toute ton attention, et le temps semble s'arrêter. Tu observes chaque détail, sans effort. C'est un plaisir particulier de se plonger comme ça dans un sujet. Le reste du monde devient un peu flou, et ça repose.",
    tip: "Profites-en, et vérifie de temps en temps si ton corps a besoin de quelque chose." },
  "Quiétude": { genre: 'f', def: ["Un calme léger.", "Une tranquillité posée et douce.", "Une quiétude profonde, un silence intérieur total."],
    long: "Tout est silencieux à l'intérieur, et c'est doux. Tu n'attends rien, tu ne cours après rien. Ces moments sont parfois rares, alors ils sont précieux. Le silence n'a pas besoin d'être rempli.",
    tip: "Tu peux fermer les yeux et simplement écouter ta respiration." },
};

/** Chaque mélange est écrit une seule fois : l'ordre des deux émotions ne compte pas. */
export const MELANGES_ROUE: readonly (readonly [EmotionRoue, EmotionRoue, string])[] = [
  ['joie', 'joie', "Extase"],
  ['joie', 'tristesse', "Mélancolie"],
  ['joie', 'degout', "Plaisir coupable"],
  ['joie', 'peur', "Frisson"],
  ['joie', 'colere', "Fougue"],
  ['joie', 'anxiete', "Exaltation"],
  ['joie', 'envie', "Enthousiasme"],
  ['joie', 'ennui', "Lassitude"],
  ['joie', 'embarras', "Amusement"],
  ['joie', 'confiance', "Optimisme"],
  ['joie', 'surprise', "Émerveillement"],
  ['joie', 'calme', "Contentement"],
  ['tristesse', 'tristesse', "Désespoir"],
  ['tristesse', 'degout', "Amertume"],
  ['tristesse', 'peur', "Désarroi"],
  ['tristesse', 'colere', "Rancœur"],
  ['tristesse', 'anxiete', "Accablement"],
  ['tristesse', 'envie', "Déception"],
  ['tristesse', 'ennui', "Cafard"],
  ['tristesse', 'embarras', "Regret"],
  ['tristesse', 'confiance', "Réconfort"],
  ['tristesse', 'surprise', "Consternation"],
  ['tristesse', 'calme', "Acceptation"],
  ['degout', 'degout', "Aversion"],
  ['degout', 'peur', "Horreur"],
  ['degout', 'colere', "Mépris"],
  ['degout', 'anxiete', "Répulsion"],
  ['degout', 'envie', "Jalousie"],
  ['degout', 'ennui', "Cynisme"],
  ['degout', 'embarras', "Malaise"],
  ['degout', 'confiance', "Scepticisme"],
  ['degout', 'surprise', "Choc"],
  ['degout', 'calme', "Indifférence"],
  ['peur', 'peur', "Terreur"],
  ['peur', 'colere', "Méfiance"],
  ['peur', 'anxiete', "Panique"],
  ['peur', 'envie', "Hésitation"],
  ['peur', 'ennui', "Inquiétude"],
  ['peur', 'embarras', "Timidité"],
  ['peur', 'confiance', "Prudence"],
  ['peur', 'surprise', "Effroi"],
  ['peur', 'calme', "Vigilance"],
  ['colere', 'colere', "Rage"],
  ['colere', 'anxiete', "Agitation"],
  ['colere', 'envie', "Rivalité"],
  ['colere', 'ennui', "Frustration"],
  ['colere', 'embarras', "Vexation"],
  ['colere', 'confiance', "Détermination"],
  ['colere', 'surprise', "Indignation"],
  ['colere', 'calme', "Fermeté"],
  ['anxiete', 'anxiete', "Détresse"],
  ['anxiete', 'envie', "Impatience"],
  ['anxiete', 'ennui', "Nervosité"],
  ['anxiete', 'embarras', "Trac"],
  ['anxiete', 'confiance', "Espoir"],
  ['anxiete', 'surprise', "Appréhension"],
  ['anxiete', 'calme', "Apaisement"],
  ['envie', 'envie', "Ambition"],
  ['envie', 'ennui', "Rêverie"],
  ['envie', 'embarras', "Tentation"],
  ['envie', 'confiance', "Aspiration"],
  ['envie', 'surprise', "Inspiration"],
  ['envie', 'calme', "Contemplation"],
  ['ennui', 'ennui', "Apathie"],
  ['ennui', 'embarras', "Flottement"],
  ['ennui', 'confiance', "Confort"],
  ['ennui', 'surprise', "Curiosité"],
  ['ennui', 'calme', "Farniente"],
  ['embarras', 'embarras', "Honte"],
  ['embarras', 'confiance', "Vulnérabilité"],
  ['embarras', 'surprise', "Confusion"],
  ['embarras', 'calme', "Pudeur"],
  ['confiance', 'confiance', "Assurance"],
  ['confiance', 'surprise', "Ravissement"],
  ['confiance', 'calme', "Sécurité"],
  ['surprise', 'surprise', "Stupeur"],
  ['surprise', 'calme', "Fascination"],
  ['calme', 'calme', "Quiétude"],
];

export function motDuMelange(a: EmotionRoue, b: EmotionRoue): string {
  const trouve = MELANGES_ROUE.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
  // Les 78 mélanges existent : ce repli ne sert qu'à ne jamais afficher de vide.
  return trouve ? trouve[2] : NOMS_ROUE[a];
}

const minuscule = (mot: string) => mot.charAt(0).toLowerCase() + mot.slice(1);

/** « de joie », mais « d'ennui ». */
export const avecDe = (mot: string) =>
  (/^[aeiouyàâäéèêëîïôöùûüœ]/i.test(mot) ? "d'" : 'de ') + minuscule(mot);

export type ResultatRoue = {
  mot: string;
  /** Le titre de la carte, déjà accordé : « Légère acceptation ». */
  titre: string;
  /** « avec une note de peur », ou null. */
  note: string | null;
  definition: string;
  /** La grande description, sous la définition. */
  description: string;
  /** Le texte de la carte « Berry Tip », sous la description. */
  berryTip: string;
  eclipse: boolean;
  /** true : montrer le lien discret vers la page d'aide. */
  proposerAide: boolean;
};

const MOTS_AVEC_AIDE = ['Désespoir', 'Détresse'];

/**
 * - Une seule émotion : cette émotion.
 * - Deux fois la même : « Éclipse de » + le mot fort, un niveau au-dessus.
 * - Même niveau, ou un seul niveau d'écart : le mot du mélange, au niveau le plus haut.
 * - Deux niveaux d'écart ou plus : l'émotion la plus forte, avec une note de l'autre.
 */
export function resultatRoue(
  a: EmotionRoue, niveauA: number, b: EmotionRoue | null = null, niveauB = 0,
): ResultatRoue {
  const eclipse = b === a;
  let mot = NOMS_ROUE[a];
  let niveau = niveauA;
  let note: string | null = null;

  if (b !== null) {
    niveau = Math.max(niveauA, niveauB);
    if (eclipse) {
      mot = motDuMelange(a, b);
      niveau = Math.min(5, niveau + 1);
    } else if (Math.abs(niveauA - niveauB) <= 1) {
      mot = motDuMelange(a, b);
    } else {
      const forte = niveauA > niveauB ? a : b;
      mot = NOMS_ROUE[forte];
      note = `avec une note ${avecDe(NOMS_ROUE[forte === a ? b : a])}`;
    }
  }

  const { genre, def, long, tip } = MOTS_ROUE[mot];
  const masculin = genre === 'm';
  let titre = mot;
  if (eclipse) titre = `Éclipse ${avecDe(mot)}`;
  else if (niveau <= 2) titre = `${masculin ? 'Léger' : 'Légère'} ${minuscule(mot)}`;
  else if (niveau === 4) titre = `${mot} ${masculin ? 'profond' : 'profonde'}`;
  else if (niveau >= 5) titre = `${mot} ${masculin ? 'total' : 'totale'}`;

  return {
    mot,
    titre,
    note,
    definition: def[niveau <= 2 ? 0 : niveau === 3 ? 1 : 2],
    description: long,
    berryTip: tip,
    eclipse,
    proposerAide: MOTS_AVEC_AIDE.includes(mot),
  };
}
