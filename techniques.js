'use strict';
// Les fiches en jeu et le carnet imprimable utilisent les mêmes explications.
// Dans chaque discipline, l'ordre suit « slots » dans moves.js.
const moveGuide=[
 {
  role:'Assassin de foudre',element:'Foudre',color:'#ffdc52',mechanic:'La balise',
  style:'Son ballon marque un point du terrain. Naël s’y téléporte et la foudre y tombe.',
  moves:[
   {
    kind:'Projectile et balise',
    effect:'Naël lance son ballon. Tant qu’il est en jeu, il marque un point où se téléporter.',
    tip:'Le spécial seul le rappelle. Rattrapé au premier rebond, il offre une seconde traversée en vol.'
   },
   {
    kind:'Déséquilibre',
    effect:'Naël traverse la cible en dribblant. Au sol, elle trébuche et tourne le dos 0,6 s, sans recul.',
    tip:'Profite du trébuchement pour saisir ta cible ou charger une puissante dans son dos.'
   },
   {
    kind:'Remontée en éclair brisé',
    effect:'Naël file en diagonale, puis l’éclair se brise : tout droit vers le haut, ou du côté de ton stick.',
    tip:'Garde le côté enfoncé pour traverser le terrain, relâche-le pour gagner en hauteur.'
   },
   {
    kind:'Téléportation',
    effect:'Naël apparaît sur son ballon et la foudre y frappe. Sans ballon, il freine et esquive un instant.',
    tip:'Attends que le ballon passe près de la cible, puis déclenche le relais sur elle.'
   },
   {
    kind:'Ultime aérien',
    effect:'Naël surgit au-dessus d’une cible à mi-distance, l’attrape et la rabat comme pour un dunk.',
    tip:'Intercepte un retour au bord. Au-dessus du vide, la cible plonge sans rebondir.'
   }
  ]
 },
 {
  role:'Maître du contre',element:'Eau',color:'#70e2ff',mechanic:'Le courant',
  style:'Bloque, esquive de justesse ou contre pour remplir 3 gouttes. Ta projection suivante les dépense : +3 dégâts et plus de recul chacune.',
  moves:[
   {
    kind:'Saisie',
    effect:'Aya attrape la cible devant elle, même en garde, et la projette derrière son dos.',
    tip:'Dos au vide, esquive une attaque vers le bas. Relâche la direction et lance le pivot.'
   },
   {
    kind:'Attraction',
    effect:'Une vague rase le sol, touche à distance et ramène la cible devant Aya.',
    tip:'Dès que la vague ramène la cible, enchaîne avec une saisie ou le Pivot arrière.'
   },
   {
    kind:'Vague et saisie',
    effect:'Aya déferle en longue vague, saisit une manche au passage et lance sa cible en l’air.',
    tip:'Elle va loin mais monte peu. Déferle sur un adversaire qui saute pour éviter tes prises au sol.'
   },
   {
    kind:'Contre et renvoi',
    effect:'Aya retourne une frappe au contact ou renvoie un ballon. Chaque réussite donne une goutte.',
    tip:'Lance Ressac juste avant le choc. Si l’adversaire tente une saisie, esquive plutôt.'
   },
   {
    kind:'Ultime d’attraction',
    effect:'Un tourbillon aspire la cible. Aya la verrouille et la projette du côté que tu choisis.',
    tip:'Arrive avec trois gouttes et maintiens la direction du bord le plus proche.'
   }
  ]
 },
 {
  role:'Canonnier',element:'Vent',color:'#5b8cff',mechanic:'La volée',
  style:'Frappe ton ballon en plein vol pour monter sa puissance, de 1 à 3. Chaque niveau ajoute 4 dégâts et du recul. Au sol, le ballon libre roule puis revient.',
  moves:[
   {
    kind:'Tir à effet',
    effect:'Maintiens pour charger. Le stick choisit l’effet au départ : tendu, enroulé en cloche (haut), trivela qui plonge puis remonte (bas), flottant (arrière).',
    tip:'Saute et reprends le ballon avec une attaque aérienne. Le spécial seul le rappelle.'
   },
   {
    kind:'Dribble à quatre touches',
    effect:'Double passement, elastico, double contact, puis rabona : quatre touches en avançant, la dernière éjecte.',
    tip:'Lance-la au contact : les trois premières touches gardent la cible jusqu’à la rabona.'
   },
   {
    kind:'Remontée à double appui',
    effect:'Téo pince le ballon, le lève d’un coup de talon, prend appui dessus en plein vol, puis finit en salto.',
    tip:'La seconde impulsion arrive tard : attends-la avant de corriger ta trajectoire.'
   },
   {
    kind:'Amorti et renvoi',
    effect:'Au bon moment, Téo amortit le coup ou le ballon (pied, cuisse, poitrine ou tête) et le renvoie avec la moitié de sa force en plus.',
    tip:'Plus le coup reçu est lourd, plus le renvoi fait mal. Il renvoie aussi les projectiles.'
   },
   {
    kind:'Ultime à distance',
    effect:'Téo lève le ballon puis décoche un tir cyclone qui balaie une longue diagonale.',
    tip:'Vise une réception sur une plateforme. Déclenche le tir avant que la cible se pose.'
   }
  ]
 },
 {
  role:'Forteresse',element:'Roche',color:'#ffb360',mechanic:'La carapace',
  style:'Cours ou encaisse en te campant pour amasser 3 rochers. Chacun annule le recul d’un coup, puis se brise.',
  moves:[
   {
    kind:'Armure et charge',
    effect:'Maintiens pour te camper : chaque coup léger encaissé devient un rocher. Relâche pour charger.',
    tip:'Charge avec tes rochers : chacun ajoute 3 dégâts et du recul, puis se brise sur la cible.'
   },
   {
    kind:'Saisie en course',
    effect:'Malo saisit en pleine course, emporte la cible puis la projette devant lui.',
    tip:'Lance le plaquage face à une garde. Garde assez de terrain pour finir ta course.'
   },
   {
    kind:'Bond vertical et météore',
    effect:'Malo monte tout droit, plus haut que tous. Rappuie sur le spécial : il retombe en météore.',
    tip:'Incline le stick pour faire tomber le météore en diagonale. L’impact ouvre une petite faille.'
   },
   {
    kind:'Séisme',
    effect:'Immobile, Malo résiste au recul. Après 0,4 s, le sol éclate des deux côtés.',
    tip:'Tes rochers allongent la faille et la renforcent. Une cible en l’air y échappe.'
   },
   {
    kind:'Ultime en percée',
    effect:'Malo porte son adversaire dans une longue percée, puis l’éjecte à l’horizontale.',
    tip:'Démarre face au bord le plus proche pour réduire la distance qui reste à parcourir.'
   }
  ]
 },
 {
  role:'Danseuse de combos',element:'Feu',color:'#ff9075',mechanic:'La cadence',
  style:'Un spécial qui touche laisse 0,3 s pour en lancer un différent, 4 à la suite. La flamme bleuit, chaque maillon frappe plus fort.',
  moves:[
   {
    kind:'Frappe des deux côtés',
    effect:'Yara pivote sur un appui. Son talon frappe devant elle et derrière son dos.',
    tip:'Dès que le talon touche, enchaîne avec la Roue vers ta cible.'
   },
   {
    kind:'Avancée',
    effect:'Yara avance sur les mains en frappant des pieds. Maintiens le côté pour aller plus loin.',
    tip:'Après la Roue, relance vers le haut : la Vrille suit la cible qui s’envole.'
   },
   {
    kind:'Vrille en crochet, 3 touches',
    effect:'Yara part au ras du sol, puis sa vrille se redresse à la verticale et emporte la cible.',
    tip:'Termine ta série avec la Vrille, ou garde-la pour revenir sur le terrain.'
   },
   {
    kind:'Esquive puis balayage',
    effect:'Yara esquive au ras du sol. Une seconde pression sur le spécial déclenche un balayage.',
    tip:'Pendant l’esquive, ajoute une direction latérale au spécial pour partir en Roue.'
   },
   {
    kind:'Ultime tournoyant',
    effect:'Yara attire la cible, la fait tournoyer dans un cercle de feu et l’expulse vers l’avant.',
    tip:'Déclenche la danse quand l’adversaire passe dans ton dos. Elle prend des deux côtés.'
   }
  ]
 },
 {
  role:'Ninja des sceaux',element:'Ombre',color:'#ccb0ff',mechanic:'Les sceaux',
  style:'Pose jusqu’à 3 sceaux, valables 4 s. La Percée, l’Ascension ou le Retour les brise tous : +8, +14 ou +20 dégâts.',
  moves:[
   {
    kind:'Pose un sceau',
    effect:'Un coude très rapide à bout portant pose un sceau et relance les 4 secondes.',
    tip:'Trois coudes, puis la Percée d’ombre. Plus il y a de sceaux, plus la rupture éjecte loin.'
   },
   {
    kind:'Téléportation, brise les sceaux',
    effect:'Lin disparaît et surgit au contact d’une cible sur sa ligne, épaule en tête.',
    tip:'Marque la cible, laisse-la fuir, puis rattrape-la pour briser les sceaux.'
   },
   {
    kind:'Téléportation visée',
    effect:'Lin frappe de la paume, disparaît et surgit là où pointe ton stick, presque à plat ou à la verticale.',
    tip:'Change d’angle à chaque fois : il n’y a aucune trajectoire à intercepter. Brise les sceaux.'
   },
   {
    kind:'Contre, pose un sceau',
    effect:'Si un coup le touche, Lin laisse une ombre, surgit dans le dos de l’attaquant et le marque.',
    tip:'Sans attaque à contrer, rappuie sur le spécial : le Retour frappe et brise les sceaux.'
   },
   {
    kind:'Ultime au contact',
    effect:'Lin concentre toute sa force dans une frappe très courte qui éjecte violemment.',
    tip:'Attends que la cible rate une grande attaque. Approche au contact avant de frapper.'
   }
  ]
 },
 {
  role:'Gardien à huit bras',element:'Esprit',color:'#ff9ccf',mechanic:'Les huit bras',
  style:'Le souffle du tigre ou le coude final de la série éveille 2 bras, 6 au plus. Chargé à fond, le souffle en éveille 4. Le spécial suivant frappe avec : +4 dégâts par paire.',
  moves:[
   {
    kind:'Projectile chargé',
    effect:'Arun ramène le poing à la hanche, puis souffle un tigre d’esprit droit devant lui.',
    tip:'Maintiens le spécial pour charger : plus de dégâts, et deux paires de bras à pleine charge.'
   },
   {
    kind:'Ruée en trois temps',
    effect:'Arun fond sur la cible : un direct, un coude retourné, puis un genou volant dans une traînée de flammes. Il passe au-dessus des balayages.',
    tip:'Éveille tes bras avec le souffle du tigre, puis rattrape la cible avec le genou pour les déchaîner.'
   },
   {
    kind:'Envol et rebond',
    effect:'Arun s’élève presque à la verticale, genou en premier, dans une spirale de flammes. S’il touche, il rebondit en arrière et retrouve son double saut.',
    tip:'Au-dessus du vide, rebondis sur l’adversaire, puis saute pour revenir.'
   },
   {
    kind:'Contre',
    effect:'Arun lève le tibia en garde. Un coup qui le touche à ce moment est bloqué et puni d’un teep qui repousse presque autant à 0 % qu’à 150 %.',
    tip:'Lance-le juste avant une attaque. Près du bord, le teep suffit à sortir la cible du terrain.'
   },
   {
    kind:'Ultime en rafale',
    effect:'Un gardien se dresse derrière Arun. Ses huit bras criblent la cible, puis l’éjectent.',
    tip:'Garde tes bras éveillés : chaque paire ajoute 4 dégâts et du recul au dernier coup.'
   }
  ]
 },
 {
  role:'Prédatrice des abysses',element:'Abysses',color:'#ff9d90',mechanic:'L’apnée',
  style:'Mako porte 3 bulles d’air. Chaque bulle dépensée sous le sol ajoute 4 dégâts et du recul au geyser. L’air revient à la surface.',
  moves:[
   {
    kind:'Plongée sous le sol',
    effect:'Maintiens le spécial : Mako nage sous le sol, seul son aileron dépasse. Relâche : elle surgit dans un geyser.',
    tip:'Les frappes hautes passent au-dessus d’elle. Les coups bas, les vagues et les failles l’atteignent.'
   },
   {
    kind:'Ruée et repli',
    effect:'Mako fonce comme une torpille, pousse des pieds sur la cible et repart en arrière, même sur une garde.',
    tip:'Chaque virage réussi rend une bulle d’air. Dans le vide, la reprise est longue.'
   },
   {
    kind:'Nage libre en plein ciel',
    effect:'Mako nage dans l’air. Rappuie sur le spécial : chaque brassée suit ton stick et coûte une bulle.',
    tip:'Garde de l’air pour revenir. Sans bulle, tu n’as droit qu’à une seule brassée.'
   },
   {
    kind:'Piège flottant',
    effect:'Une bulle dérive et enferme qui la touche. La cible flotte sans défense et martèle ses boutons pour sortir.',
    tip:'Plonge dès que la bulle se referme, puis surgis sous la cible. Une frappe adverse crève la bulle vide.'
   },
   {
    kind:'Ultime traqueur',
    effect:'Une ombre suit la cible, se fige, puis un requin géant jaillit du sol, la croque et la recrache.',
    tip:'L’ombre s’arrête juste avant la morsure. Lance-la quand la cible atterrit ou rate un coup.'
   }
  ]
 },
 {
  role:'Stratège des astres',
  element:'Gravité',
  color:'#ffb84a',
  mechanic:'Trou noir',
  style:'Son drapeau ouvre un trou noir qui attire l’adversaire. Chaque balle rentrée le fait imploser et grossir.',
  moves:[
   {
    kind:'Tir en cloche',
    effect:'Maintiens pour régler la distance, relâche pour lober. Rappuie en vol : la balle tombe à pic.',
    tip:'Suis le pointillé, puis fais plonger la balle quand elle passe au-dessus de la cible ou du trou.'
   },
   {
    kind:'Club et balle tendue',
    effect:'Le club frappe de près. S’il ne touche rien, la balle part tout droit et gagne en force avec la distance.',
    tip:'De l’autre bout du terrain, elle fait 8 dégâts de plus. Rappuie sur le spécial pour la faire tomber.'
   },
   {
    kind:'Saut en apesanteur',
    effect:'Un petit bond dans une gerbe de sable. Maintiens le spécial en retombant : il plane longtemps.',
    tip:'Plane pour revenir de loin ou pour rester hors de portée. Une attaque interrompt le vol.'
   },
   {
    kind:'Zone d’attraction',
    effect:'Ewan plante un trou noir. Chaque balle rentrée le fait imploser plus fort, la troisième l’effondre.',
    tip:'Plante-le près de la cible, puis vise le trou. Trois frappes adverses sur le drapeau le referment.'
   },
   {
    kind:'Ultime swing cosmique',
    effect:'La cible s’élève sur un tee de lumière, devant un trou noir géant. Ewan arme son swing et la frappe.',
    tip:'Portée moyenne : déclenche-la quand ton trou noir rapproche la cible.'
   }
  ]
 },
 {
  role:'Fusion instable',element:'Spark artificiel',color:'#ff5a4a',mechanic:'L’assimilation',
  style:'Lent, immense, il emprunte aux neuf disciplines. Son bras de pierre porte loin mais met longtemps à revenir.',
  moves:[
   {
    kind:'Ballon de Spark',
    effect:'Il fait naître un ballon, puis le tire, le courbe, le frappe du pied, le garde en orbite ou le fait imploser.',
    tip:'Le ballon en jeu, relance le spécial pour réapparaître près de lui.'
   },
   {
    kind:'Charge et capture',
    effect:'L’épaule attrape la cible, les bras spectraux la rouent de coups, un sceau explose.',
    tip:'Manquée, elle le laisse sans défense : lance-la sur une cible qui retombe.'
   },
   {
    kind:'Remontée en geyser',
    effect:'Il monte dans une colonne d’eau en tournant, plusieurs impacts jusqu’au sommet.',
    tip:'C’est son seul vrai retour : garde-la pour revenir du vide.'
   },
   {
    kind:'Contre adaptatif',
    effect:'Un coup reçu pendant la garde est détourné : saisie, projection, sceau.',
    tip:'Rien ne vient ? Il reste ouvert une demi-seconde.'
   },
   {
    kind:'Ultime des neuf disciplines',
    effect:'S’il attrape sa cible, neuf techniques s’enchaînent, puis un seul poing les réunit.',
    tip:'Les bras partent loin devant, mais lentement : attends une réception.'
   }
  ]
 }
];
