# Bruitages ElevenLabs du jeu. python sons/generer.py enregistre les sons manquants dans sons/originaux
# (supprimer un fichier pour le refaire), les rogne, les égalise et écrit ../sounds-data.js,
# plus ../voix/fr-data.js et ../voix/en-data.js pour les répliques propres à une langue.
import atexit, base64, json, os, re, subprocess, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "originaux")
RATE = 48000
NO = ", no music, no voice"
# nom: (description, secondes, attaque). L'attaque est la part du pic où le son doit commencer :
# haute pour un choc qui tombe sur l'image, basse pour un souffle qui monte.
SOUNDS = {
    # Corps
    "leger": ("quick snappy anime fight punch, tight crisp smack, single hit", .5, .3),
    "lourd": ("brutal heavy anime fight punch, deep meaty body impact with a cracking bass thump, single hit", .8, .3),
    "final": ("devastating shonen anime finishing blow, colossal explosive impact, sub bass boom, shockwave and debris tail, single hit", 2.2, .25),
    # Couches d'un impact (sound.js, impactMix) : attaque sèche, corps, basse, éjection. Un nom suivi de 2 ou 3 est une variante : elles tournent.
    "claque": ("ultra short dry whip crack transient of a fist hitting, razor sharp snap, no tail, single", .5, .5),
    "claque2": ("ultra short wooden snap transient, crisp dry karate crack, no tail, single", .5, .5),
    "leger2": ("fast light anime jab landing, dry tight snappy smack on cloth, single hit", .5, .3),
    "leger3": ("light quick martial arts palm slap hit, short bright punchy pop, single hit", .5, .3),
    "pied": ("fast anime kick landing, sharp leather shoe slap with a tight thump, single hit", .5, .3),
    "pied2": ("quick low kick on a thigh, dry whipping smack, single hit", .5, .3),
    "pied3": ("snappy spinning heel kick impact, short hard clack and thud, single hit", .5, .3),
    "lourd2": ("heavy anime body blow, thick dense punch with crunchy low mid thump, very short tail, single hit", .8, .3),
    "lourd3": ("massive uppercut landing on a jaw, hard crack and round bass punch, short tail, single hit", .8, .3),
    "pied_lourd": ("brutal roundhouse kick impact, whipping crack then deep heavy body thud, single hit", .8, .3),
    "pied_lourd2": ("devastating flying kick smashing into a chest, wide slam with bass thump, single hit", .8, .3),
    "smash_plein": ("fighting game fully charged smash attack landing, explosive cannon like punch, hard crack, huge punchy bass, short tail, single hit", 1.1, .3),
    "smash_plein2": ("anime super punch connecting at full power, compressed air detonation with thick bass slam, short tail, single hit", 1.1, .3),
    "grave": ("single deep sub bass drop thump, pure low 50 hertz punch, very short, no high frequencies", .6, .3),
    "critique": ("critical hit in a japanese fighting game, blade like metallic slash glint merged with a violent explosive impact, single hit", 1, .3),
    "envol": ("body launched away at high speed, short tearing air whoosh fading into the distance, single", .8, .1),
    "envol2": ("anime fighter blown back through the air, quick deep wind burst passing away, single", .8, .1),
    "parade": ("perfect parry in a japanese fighting game, brilliant steel clang with a pure ringing shimmer and a tight air shock, single hit", 1, .35),
    "garde2": ("blow blocked on crossed arms, instant hard thud and short energy shield pulse, immediate attack, single hit", .6, .5),
    "encre": ("thick black ink violently splashed by a huge calligraphy brush, wet slash and heavy splatter on paper, single", .9, .25),
    "encre2": ("bucket of ink thrown hard on a paper wall, sharp wet slap with droplets, single", .8, .25),
    "effondre": ("gravity crush, instant dense heavy slam followed by a short downward pitch warp, immediate attack, single hit", 1, .5),
    "foudre_choc2": ("one instant violent electric crack, dry thunder snap at the very start then short sizzling sparks fading, single hit", .8, .5),
    "eau_choc2": ("water blade slicing hard, sharp pressurised splash and spray, single hit", .8, .25),
    "vent_choc2": ("compressed air bullet bursting on a target, tight whistling pop and gust, single hit", .8, .25),
    "roche_choc2": ("sledgehammer smashing a concrete block, one hard dry crunchy impact, single hit", .5, .5),
    "feu_choc2": ("fireball bursting on contact, short dry flame explosion with crackling embers, single hit", .8, .3),
    "ombre_choc2": ("dark glass and ink strike, brittle fracture with a deep muffled palm hit, single hit", .9, .3),
    "esprit_choc2": ("golden spirit elbow strike, hard crack with a short bronze bell ring and flame puff, single hit", .9, .3),
    "abysse_choc2": ("water cannon punch, deep pressurised splash slam with bubbles, single hit", .9, .3),
    "gravite_choc2": ("dense metal sphere crushing a body, low magnetic thump with a tiny space echo, single hit", .9, .3),
    "chimere_choc2": ("reality cracking like thick glass under a monstrous punch, distorted fracture with low electric growl, single hit", 1, .3),
    "souffle": ("fast martial arts strike cutting the air, single sharp swish", .5, .06),
    "souffle_lourd": ("huge powerful kick cutting the air, single low heavy whoosh", .6, .06),
    "esquive": ("anime fast sidestep, very quick airy swish, single", .5, .06),
    "saut": ("light athletic jump takeoff, soft cloth flutter and air, single", .5, .06),
    "pas": ("sneakers landing on a wooden gym floor, single soft dry thud", .5, .25),
    "crisse": ("one short basketball sneaker squeak on a polished gym floor", .5, .1),
    "saisie": ("judo kimono sleeve grabbed hard and yanked, sharp heavy cloth snap, single", .5, .6),
    "garde": ("anime forearm guard blocking a strong blow, solid dry thud with a short energy ping, single hit", .6, .3),
    "garde_brisee": ("anime energy shield shattering into pieces, thick glass burst with bass hit, single", 1.1, .25),
    "choc": ("two anime fists colliding at full power, sharp clash and expanding shockwave, single hit", 1, .3),
    "ko": ("anime fighter launched out of the arena, huge blast explosion and energy beam shooting to the sky", 2.2, .2),
    # Énergie commune
    "charge": ("anime ki energy charging up, rising electric hum, short", 1, .05),
    # Charge des smashs : départ, maintien en boucle (hauteur et volume suivis par sound.js), pleine puissance, libération.
    "charge_debut": ("fighting game smash attack charge start, tight percussive energy click then a very short rising electric hum, single", .6, .15),
    "charge_boucle": ("sustained anime ki energy charging hum, steady vibrating electric drone with a gentle regular pulse, constant pitch and volume, seamless loop", 6, 0),
    "charge_pleine": ("energy fully charged confirmation, one bright high crystalline ping with a short shimmering electric tail, single", .9, .2),
    "charge_lache": ("massive charged energy released in one blow, explosive pressure burst whoosh with deep air displacement, single", 1.1, .12),
    # Spark Rebirth : désintégration, noyau, reconstruction, corps retrouvé, suspension en boucle, départ, fin de protection.
    "renait_brise": ("early 2000s arcade fighting game character shattering into crystal polygons, sharp energetic crack then glassy shards scattering and fading, single", 1, .15),
    "renait_orbe": ("retro arcade energy orb forming, ascending synth sweep with a small crystalline chime and a soft electric hum, single", .9, .05),
    "renait_corps": ("retro videogame body assembling from polygons, quick rising sequence of small digital clicks and synth notes building power, ascending", 1, .05),
    "renait_pret": ("short bright arcade synth confirmation chord, clean luminous resolution, energy locked in place, single", .7, .15),
    "renait_souffle": ("quiet floating energy hum, soft warm synth drone with a slow gentle pulse, constant pitch and volume, seamless loop", 6, 0),
    "renait_lache": ("energy released, short airy whoosh with a crystalline sparkle burst, single", .7, .1),
    "renait_fin": ("tiny energy shield dissolving, soft short descending shimmer, very discreet, single", .5, .08),
    "aura": ("shonen anime power up, aura exploding around a fighter, roaring energy flames burst", 2, .15),
    "regard": ("anime ultimate technique cut-in, sharp metallic glint shing followed by a deep bass drop", 1.5, .2),
    "pret": ("energy gauge completely full, bright rising power surge with a shining ping", 1, .08),
    "teleport": ("anime instant transmission teleport, ultra short electronic zip vanish", .5, .1),
    "fumee": ("ninja smoke bomb, soft explosive puff and vanish, single", .8, .25),
    # Ballon
    "rebond": ("one single basketball bounce on a wooden gym floor, dry thump", .5, .3),
    "frappe_ballon": ("powerful soccer kick, boot striking a leather football hard, single hit", .7, .3),
    "reception": ("basketball caught firmly with both hands, short leather slap, single", .5, .3),
    # Éléments : appel, impact, ultime
    "foudre_appel": ("electric sparks crackling around a fist, short arcing buzz burst", .7, .1),
    "foudre_choc": ("lightning punch impact, violent electric crack and zap, single hit", .9, .3),
    "foudre_ultime": ("massive thunderbolt striking the ground right next to you, deafening crack and rolling thunder", 2.6, .25),
    "eau_appel": ("magical water swirling fast around a fighter, short liquid whoosh", .8, .08),
    "eau_choc": ("powerful wave slamming into a body, heavy wet splash impact, single hit", 1, .25),
    "eau_ultime": ("giant whirlpool tsunami crashing down, enormous water explosion", 2.6, .12),
    "vent_appel": ("sharp blade of wind gathering, short rising whistling gust", .7, .08),
    "vent_choc": ("razor wind slash hitting a target, slicing air burst impact, single hit", .8, .25),
    "vent_ultime": ("cyclone shot, roaring tornado blasting past at full speed", 2.6, .12),
    "roche_appel": ("stones lifting from the ground and grinding together, short rumble", .8, .3),
    "roche_choc": ("boulder smashing into a body, heavy stone crack with crumbling debris, single hit", 1, .3),
    "roche_ultime": ("massive rock avalanche rumbling and crashing at full force", 2.6, .12),
    "feu_appel": ("flames igniting in one quick burst, short fiery whoosh", .7, .1),
    "feu_choc": ("fire kick impact, explosive flame burst on a body, single hit", .9, .3),
    "feu_ultime": ("spinning inferno, huge roaring fire tornado explosion", 2.6, .12),
    "ombre_appel": ("dark shadow energy gathering, short eerie reversed whoosh", .8, .5),
    "ombre_choc": ("dark energy palm strike, muffled deep impact with a ghostly shimmer, single hit", .9, .3),
    "ombre_ultime": ("total silence broken by one single devastating dark energy strike, deep void implosion then boom", 2.4, .25),
    "esprit_appel": ("ancient temple spirit awakening, small bronze bell shimmer with a short rising ghostly whoosh", .8, .1),
    "esprit_choc": ("spirit fist impact, hard body blow with a bright bronze gong resonance, single hit", .9, .3),
    "esprit_ultime": ("giant temple guardian spirit appearing, enormous gong strike and roaring golden energy burst", 2.6, .15),
    "abysse_appel": ("deep ocean energy gathering, low underwater rumble with one eerie sonar ping, short", .8, .1),
    "abysse_choc": ("heavy blow landing underwater, dull deep pressure thump with a burst of bubbles, single hit", .9, .3),
    "abysse_ultime": ("giant prehistoric shark breaching out of the ocean, monstrous deep roar and colossal water eruption", 2.6, .12),
    "gravite_appel": ("gravity bending around a fighter, short deep warping hum sinking in pitch, sci-fi", .8, .1),
    "gravite_choc": ("gravity punch impact, dense low crushing thump with a metallic space ring, single hit", .9, .3),
    "gravite_ultime": ("black hole opening in deep space, enormous low suction swelling then one colossal blast", 2.6, .15),
    "fard_appel": ("soft cosmetic powder and crystal energy gathering, short airy shimmer rising, delicate, single", 0.8, 0.1),
    "fard_choc": ("punch exploding in a thick cloud of cosmetic powder, padded thump then airy powder burst with sparkling crystal dust tail, single hit", 1, 0.3),
    "fard_choc2": ("crystal glass strike with a powder puff, bright brittle clink on a dense soft impact, single hit", 0.8, 0.3),
    "fard_ultime": ("colossal explosion of cosmetic powder, enormous soft deep boom, thick rushing cloud, then thousands of tiny crystals raining down, single", 2.6, 0.2),
    # Mécaniques propres
    "eclair_ciel": ("single lightning bolt dropping from the sky on a target, instant crack", 1.2, .3),
    "renvoi": ("water barrier deflecting a projectile, quick splash with a bright resonant ping, single", .8, .2),
    "volee": ("anime super soccer volley, explosive ball strike with rising wind whoosh, single hit", .9, .3),
    "seisme": ("ground splitting open, rocks erupting through the floor, short violent earthquake", 1.8, .2),
    "armure": ("stone armor cracking and falling apart, single crunchy break", .9, .6),
    "enchaine": ("capoeira berimbau string hit with a quick burst of fire, single accent", .7, .2),
    "sceau": ("magic ninja seal stamped on a body, dark bell lock with low thump, single", .9, .25),
    "rupture": ("dark magic seals detonating, glassy shatter and violent purple energy explosion", 1.6, .25),
    "genou": ("muay thai knee strike driven into the ribs, deep dull body thud with a short breath of air, single hit", .6, .3),
    "rafale": ("machine gun rush of many fast heavy punches landing on a body one after another, dense continuous flurry of thuds", 1, .2),
    "plongee": ("swimmer diving head first into a pool, one clean sharp splash with bubbles, single", .9, .25),
    "geyser": ("geyser erupting from the ground, violent pressurised water jet shooting up, short", 1.2, .15),
    "morsure": ("giant shark bites down hard, wet crunching teeth, heavy jaw slam with deep booming impact tail", 1.2, .3),
    "swing": ("professional golfer hits a long drive, crisp loud metallic crack of the driver on the ball, single hit", .7, .4),
    "drapeau": ("metal pole stabbed hard into the ground, solid thunk with a short vibrating ring and a flag snapping in the wind", .9, .4),
    "implosion": ("small black hole implodes, short violent reverse suction then a deep heavy boom", 1.5, .25),
    # Venus : ses accessoires et sa magie des fards
    "venus_soie": ("long silk sash cracking in the air, crisp smooth fabric whip, single", 0.8, 0.1),
    "venus_lampes": ("row of vanity mirror light bulbs switching on, quick electric clunk and warm buzz, single", 0.8, 0.3),
    "venus_pinceau": ("makeup brush swept once on skin, close up soft bristles stroke, single", 0.8, 0.1),
    "venus_rouge": ("lipstick gliding on lips, soft creamy waxy smear after a small metal cap click, close up foley", 1, 0.2),
    "venus_poudrier": ("elegant metal makeup compact closing with a rich satisfying clack and a short metallic ring, close up foley, single", 1, 0.5),
    "venus_ouvre": ("elegant metal makeup compact flipping open, spring latch click and a bright mirror shimmer, close up foley, single", 1, 0.4),
    "venus_parfum": ("perfume atomizer one short spray, pressed pump and fine mist, close up, single", 0.8, 0.15),
    "venus_bris": ("small perfume bottle shattering, delicate thin glass break with a puff of mist, single", 0.8, 0.3),
    "venus_touche": ("magic paint blob bursting into bright color, juicy wet splat with a rising sparkle tail, cartoon anime, single", 1, 0.3),
    "venus_palette": ("plastic makeup palettes fanning out quickly, immediate fast rattle of clicks like a card fan opening, close up foley", 1, 0.3),
    "venus_ting": ("tiny bright star glint, one pure crystal ping, short sparkle, single", 0.8, 0.3),
    "venus_houppe": ("giant cosmetic powder puff slamming, huge soft deep whump with a cloud of powder, single hit", 1.2, 0.3),
    "venus_prisme": ("crystal prism raised, glassy magical chime sweep opening into a shimmering shield, single", 1.2, 0.1),
    "venus_renvoi": ("magic mirror reflecting an energy shot, bright glass ricochet with a fast ringing swoosh going away, single", 1.2, 0.3),
    "venus_rayon": ("beam of light fired through a crystal, sharp bright laser zap with a glassy ringing tail, single", 1.2, 0.25),
    "venus_toupie": ("crystal spinner whirling through the air, fast rotating razor glass whir passing by, single", 1.2, 0.1),
    "venus_lotus": ("magic lotus flower blooming, petals unfolding with soft paper flutter and warm crystal shimmer, single", 1.2, 0.08),
    # Alessia : la peinture, le plâtre et le lion
    "fresque_appel": ("wet paint swirling up with a light stone shimmer, short airy brush swish rising, single", 0.8, 0.1),
    "fresque_choc": ("heavy splash of thick wet paint bursting on impact, juicy slap with a deep thump and droplets, single hit", 1, 0.3),
    "fresque_choc2": ("fresh plaster cracked by a blow, dry crunchy stone hit with a wet paint splat, single hit", 0.8, 0.3),
    "fresque_ultime": ("colossal wall of plaster exploding, huge deep stone boom, rushing wave of paint, then chunks of plaster raining down, single", 2.6, 0.2),
    "alessia_trempe": ("large brush plunged into a bucket of thick paint, deep wet gloop and a swirl, close up foley, single", 1, 0.2),
    "alessia_goutte": ("one heavy drop of thick paint splatting on marble, small wet plip, close up, single", 0.5, 0.3),
    "alessia_vague": ("giant wave of thick paint rushing past, powerful liquid whoosh and heavy wet surge, single", 1.4, 0.15),
    "alessia_tache": ("huge bucket of paint smashing on a wall, loud wet splat with a dripping tail, single hit", 1, 0.3),
    "alessia_ruban": ("long wide brush stroke sweeping fast across a wall, silky wet swish, single", 1, 0.1),
    "alessia_fissure": ("old plaster wall cracking, dry stone creaks and crumbling dust, immediate start, single", 1.2, 0.2),
    "alessia_brise": ("massive stone wall bursting apart, violent rock explosion with plaster chunks scattering, single", 2, 0.25),
    "alessia_rugit": ("colossal lion roar, deep and majestic, powerful chest rumble, large stone hall echo, immediate start, single", 2, 0.15),
    "alessia_lion": ("small lion cub short playful growl, cute little roar, single", 0.8, 0.15),
    "alessia_nef": ("inside a huge quiet old church, one soft distant bell and a wooden scaffold creak, airy reverb", 3.5, 0.02),
    "alessia_pierre": ("stone slab blocking a heavy blow, solid dull rock knock with small plaster bits falling, single hit", 0.8, 0.3),
    # Arènes : objectifs, surfaces, public
    "but": ("football stadium goal, fighter slamming into the goal net, huge crowd roar erupting with an air horn blast", 2.6, .2),
    "panier": ("basketball slam dunk, rim rattling hard and net swish, arena crowd exploding in cheers", 2.2, .25),
    "poteau": ("body crashing into a metal goal post, loud resonant metallic clang, single hit", .9, .35),
    "filet": ("body thrown into a tight rope net, soft elastic net stretch and snap back, single", .7, .3),
    "fissure": ("concrete wall cracking under a heavy impact, sharp crunchy crack with falling grit, single", .8, .35),
    "mur_brise": ("massive concrete and steel wall exploding into pieces, huge crumbling crash with debris raining down", 2.2, .25),
    "corde": ("wrestling ring ropes stretched hard by a body, deep elastic creak and taut twang, single", .8, .3),
    "foule": ("sports arena crowd gasping then cheering loudly for a big hit, short burst", 1.6, .2),
    "smash": ("volleyball spike, hard hand slap on the ball then a body slamming into sand, short referee whistle", 1.2, .3),
    "balle": ("tennis ball struck hard by a racket, crisp hollow pop, single hit", .5, .4),
    "berimbau": ("capoeira berimbau twang with pandeiro jingle and rhythmic hand claps, short phrase", 1.6, .2),
    "skate": ("skateboard grinding on the metal coping at the top of a ramp, then wheels rolling away, short", 1, .3),
    "ressort": ("big trampoline bounce, deep springy boing with metal springs creaking, single", .8, .3),
    "grillage": ("body slammed into a chain link fence cage, loud metallic rattle and shake, single", .9, .3),
    "papier": ("body crashing through a japanese paper sliding door, paper tearing and thin wooden frame snapping", 1.1, .3),
    # Ambiances d'arène, jouées en boucle sous la musique
    "amb_stade": ("night football stadium ambience, huge distant crowd murmur, chanting and drums far away, steady", 12, 0),
    "amb_salle": ("indoor basketball arena ambience, crowd chatter, sneakers squeaking in the distance, steady", 12, 0),
    "amb_chantier": ("empty industrial warehouse ambience, low wind through metal, distant clanks, steady", 12, 0),
    "amb_ring": ("big fight night arena ambience, large crowd buzzing and whistling, steady", 12, 0),
    "amb_finale": ("high altitude floating platform ambience, soft cosmic wind and low shimmering hum, steady", 12, 0),
    "amb_plage": ("beach ambience, gentle ocean waves, distant seagulls and a small cheering crowd, steady", 12, 0),
    "amb_tennis": ("outdoor tennis stadium ambience, polite crowd murmur, distant ball pops, light wind, steady", 12, 0),
    "amb_skate": ("outdoor skatepark ambience, skateboard wheels rolling on concrete, distant city traffic, steady", 12, 0),
    "amb_glace": ("ice hockey arena ambience, crowd murmur echoing in a cold rink, skates scraping ice far away, steady", 12, 0),
    "amb_octogone": ("mixed martial arts fight night arena ambience, dense crowd buzzing and shouting, steady", 12, 0),
    "amb_tatami": ("quiet traditional japanese dojo ambience, wooden floor creaks, soft wind chime and distant birds, steady", 12, 0),
    "amb_roda": ("capoeira circle at night in a town square, berimbau and pandeiro rhythm with hand claps, steady", 12, 0),
    "amb_piscine": ("indoor swimming pool ambience, water lapping, echoing hall, distant splashes, steady", 12, 0),
    "amb_parkour": ("city rooftop ambience at dusk, strong wind, distant traffic and far away sirens, steady", 12, 0),
    "amb_trampo": ("gymnastics hall ambience, echoing room, trampoline springs creaking in the distance, small crowd, steady", 12, 0),
    # Interface et déroulé
    "menu": ("short crisp wooden click, japanese wood block, single", .5, .3),
    "valider": ("punchy taiko drum rim tap, game menu confirm, single", .5, .3),
    "compte": ("single dry taiko drum hit", .8, .3),
    "debut": ("fight start, two japanese wooden clappers then one giant taiko hit", 1.4, .2),
    "mort_subite": ("dramatic japanese tension sting, deep gong and taiko roll, single", 2.4, .15),
    "victoire": ("short triumphant shonen anime victory jingle, bright brass and taiko drums, ends cleanly", 3.5, .1),
    # Zoom de KO : couches jouées ensemble sur la même horloge audio (sound.js, finImpact), puis libération et annonce.
    "ko_crac": ("ultra short dry cracking snap, steel and glass breaking at once, sharp metallic transient, single", .5, .5),
    "ko_choc": ("colossal explosion impact, punchy deep sub bass boom dropping in pitch, tight and powerful, single hit", 1.6, .3),
    "ko_foudre": ("violent high voltage electric discharge, crackling arc, sizzling sparks and buzzing static, short burst", 1.4, .25),
    "ko_resonance": ("dark ominous metallic resonance after a massive impact, giant steel bell ring with low drone and long reverb tail", 3.2, .15),
    "ko_depart": ("body launched like a rocket at extreme speed, violent jet whoosh passing by with rising pitch and air tearing", 1.3, .08),
    # Cinématiques d'ultime (cinematiques.js).
    "cine_entree": ("cinematic anime ultimate attack opening, huge reversed cymbal swell snapping into one deep taiko and sub bass hit", 2, .3),
    "coeur": ("two slow deep human heartbeats alone in complete silence, close and heavy", 1.8, .3),
    "tigre": ("giant ghostly tiger roaring at full power, monstrous deep feline roar with a golden shimmering tail", 1.8, .15),
    "profondeurs": ("deep underwater pressure, slow dark ocean rumble with muffled bubbles, ominous, something huge passing by", 2.6, .1),
    "cosmos": ("floating in deep space, slow glassy shimmering drone with a soft low gravitational hum, ethereal", 2.6, .1),
    # Matchs de ballon : frappes propres et sifflet.
    "manchette": ("volleyball forearm pass, single soft leather bump on skin, dry", .5, .3),
    "sifflet": ("sports referee whistle, one sharp short blast", .6, .2),
    # Volley et tennis : surfaces de la halle et de la serre, corps au sol, réception parfaite, public.
    "vitre_halle": ("volleyball slammed against a thick plexiglass panel in a wooden frame, big hollow rubbery thud with short panel wobble, single hit", .8, .3),
    "vitre_serre": ("tennis ball hitting a thick greenhouse glass wall, crisp bright glassy tock with short iron frame ring, no breaking, single hit", .7, .3),
    "toit_verre": ("ball bouncing hard on a high metal and glass roof, deep resonant metallic boom with rattling panes and airy echo, no breaking, single hit", 1.1, .3),
    "raquette": ("powerful tennis smash, explosive string bed pop with sharp air crack, single hit", .6, .4),
    "main_ballon": ("powerful volleyball spike, loud open hand slap on a leather ball, dry and punchy, single hit", .6, .4),
    "parfait": ("perfect counter in a game, pure bright crystal glass ping with a tiny sparkling tail, clean and short, single", .9, .3),
    "plonge_sable": ("athlete diving full length on beach sand, soft heavy body thump then grains of sand sliding and spraying, single", 1, .2),
    "glisse_court": ("tennis shoes and body sliding on a dusty hard court, short gritty scrape, single", .8, .12),
    "filet_balle": ("ball caught in a tight sports net, soft mesh rustle with a small dull thud, single", .6, .2),
    "foule_oh": ("sports crowd gasping together ohhh at a near miss, disappointed then a few claps, short", 1.6, .1),
    "applaudit": ("warm sports crowd applause with a few cheers, short burst", 1.8, .15),
    "amb_echange": ("excited sports crowd murmur during a long rally, tense rising oohs and rhythmic claps, constant level, steady", 12, 0),
    # Entrées : une réplique par athlète, et les gestes qui n'avaient pas de son.
    "toc": ("polite single knuckle knock on a thick stone door, dry, close", .5, .3),
    "goutte": ("single water drop falling into a still pond in a quiet cave, clear plink with short echo", 1.2, .3),
    "ceinture": ("martial arts belt pulled tight, sharp heavy cloth snap", .5, .3),
    "gong": ("small thai temple gong, one soft strike, warm ringing tail", 2.5, .3),
    # Jongle de l'écran de chargement.
    "jongle_perfect": ("retro arcade videogame perfect timing hit, one bright crisp metallic ding with a tiny sparkle, very short, single", .6, .2),
    "jongle_palier": ("retro arcade level up, very quick rising three note synth jingle with a punchy hit", .9, .1),
    "jongle_rate": ("cartoon ball deflating disappointment, short descending rubbery wobble, single", .8, .1),
    "pasteque": ("open hand slapping a big ripe watermelon, deep hollow juicy knock, single hit", .5, .3),
    "poulet": ("rubber chicken toy squeezed once, funny squeaky honk, single", .7, .1),
    "boing": ("cartoon spring boing, short comedic bouncy twang, single", .6, .15),
    "fete": ("absurd party explosion, confetti cannon blast, party horns and silly toy squeaks all at once", 2.6, .15),
    # Mode Arcade : la jauge d'intensité, son sommet, les choix et les grands moments du parcours.
    "jauge_cran": ("tiny electric spark tick, one very short crisp glassy crackle of energy, dry, single", .5, .2),
    "jauge_flamme": ("continuous roaring magical energy fire, steady burning flame rumble with soft electric hum, constant level, seamless loop", 8, .1),
    "overspark": ("anime power awakening: sudden vacuum silence suck, then one gigantic electric fire explosion with shimmering crystalline choir burst and long sparkling tail", 3.4, .05),
    "amelioration": ("magical power-up absorbed into the body, bright rising electric whoosh ending in a warm crystalline chime, single", 1.4, .12),
    "energie_monte": ("energy meter charging up quickly, rising electric synth sweep ending with a snappy spark, single", 1.2, .1),
    "vs_choc": ("two huge blades of lightning clashing together, massive cinematic electric impact with short metallic ring", 1.8, .15),
    "rang": ("heavy metal stamp slammed on a steel plate with a flash of fire, triumphant impact, single", 1.3, .2),
    # Chimère-09 : ses coups, son corps, son noyau.
    "chimere_appel": ("corrupted artificial energy gathering, glitchy electric growl with a reversed swell, short, sci-fi monster", .8, .1),
    "chimere_choc": ("colossal stone fist impact with a corrupted electric burst, crushing low crack with glitch tail, single hit", 1, .3),
    "chimere_ultime": ("monstrous unstable reactor discharge, distorted electric roar with a massive sub impact", 2.6, .2),
    "boss_pas": ("giant heavy stone footstep on a metal laboratory floor, deep thud with light rattle, single", .7, .3),
    "boss_coeur": ("one single slow giant artificial heartbeat, deep muffled double thump heard through thick glass and liquid", 1, .3),
    "boss_noyau": ("mechanical chest plates snapping open, bright unstable electric core exposed, sharp crackle with rising whine", 1.1, .15),
    "boss_noyau_choc": ("hit on an exposed glass energy core, bright crystalline crack with an electric scream, single hit", .9, .25),
    "boss_rupture": ("reactor core breaking down, violent electric explosion then power failing with a long descending whine", 2, .2),
    "boss_assimile": ("energy signature copied and absorbed, quick digital scan sweeping up into a dark resonant pulse, single", 1.2, .08),
    "boss_ballon": ("energy sphere materialising in a hand, electric ring spinning up with one deep pop, single", 1, .1),
    "amb_omega": ("abandoned underground laboratory ambience, low machine hum, steam hissing, distant electric buzz and dripping water, ominous, steady", 12, 0),
    # Chimère-09 : ses cinématiques (chimere/cinema.js).
    "boss_salle": ("slow eerie reveal of a huge abandoned laboratory, deep cinematic drone with distant metal groans and bubbling liquid", 5, .03),
    "boss_oeil": ("sinister eye opening in the dark, sharp metallic glint sliding into a deep sub drop, single", 1.5, .15),
    "boss_vitre": ("gigantic fist slamming against thick glass from inside a water tank, enormous muffled boom, single hit", 1.6, .3),
    "boss_fissure": ("thick glass slowly cracking, spreading sharp splinters creaking under pressure", 1.6, .08),
    "boss_explose": ("giant glass water tank exploding, huge burst of shattering glass and liquid with deep blast", 3, .25),
    "boss_verre": ("many large glass shards raining and shattering on a concrete floor", 2.4, .1),
    "boss_chute": ("giant monster of stone landing heavily on a metal floor, colossal crash with debris tail, single hit", 2, .3),
    "boss_souffle": ("huge creature breathing out slowly, low raspy distorted monster breath, close", 1.8, .08),
    "boss_rire": ("low sinister distorted monster chuckle, several overlapping inhuman throats, short", 1.8, .08),
    "boss_spectres": ("ghostly spirit arms unfolding one after another, eerie rising ethereal whooshes with low resonance", 1.6, .1),
    "boss_pret": ("cinematic short dark braam hit fading into silence, single", 2, .2),
    "boss_panne": ("electronic system malfunction, stuttering electric buzz, power glitching and sparks", 1.8, .1),
    "boss_genou": ("massive stone body dropping on one knee, heavy ground thud with cracking rock, single hit", 1.2, .3),
    "boss_aspire": ("enormous energy vacuum sucking everything in, fast rising reversed roar that stops abruptly", 1.6, .05),
    "boss_surcharge": ("gigantic multi layered energy explosion, reactor overload blast with shimmering electric shockwave tail", 3.4, .25),
    "boss_cri": ("terrifying monstrous distorted roar of rage, several overlapping beasts, inhuman", 2.4, .1),
    "boss_neuf": ("nine magical energy orbs igniting one after another in a rising sequence, circling around, ominous shimmer", 2.4, .05),
    "boss_zero": ("apocalyptic final punch, sudden silence then the biggest explosion possible, sub bass boom with long crystalline shockwave tail", 4, .2),
    "boss_eboule": ("giant stone arm falling apart, heavy rock blocks crumbling down one by one on a metal floor", 2.6, .1),
    "boss_spectre_fin": ("ghostly spirit vanishing, soft descending ethereal whisper of air, short, single", 1, .1),
    "boss_envol": ("souls of light being released, warm slow choir like shimmer rising, bittersweet, ethereal", 4, .03),
    "boss_spark": ("one small bright spark of light escaping upward, delicate crystalline chime with airy whoosh, single", 1.2, .1),
    "boss_poussiere": ("stone hand slowly crumbling into sparkling dust, quiet fragile granular crackle, close", 2.4, .05),
    "boss_adieu": ("very sad distant glass harmonica note with a soft wind, lonely, fading", 3.5, .03),
    "boss_desagrege": ("body dissolving into thousands of tiny luminous glass polygons floating away, wide delicate crystalline cascade", 3.4, .05),
    "boss_calme": ("empty laboratory falling silent, machines powering down one last time, soft room tone and a single water drop", 3, .03),
    "boss_etincelle": ("tiny last spark going out, one faint pure high chime with long delicate tail, single", 1.8, .1),
    # Mode Histoire : gestes du récit, pas, voix du texte, puis ambiances placées dans le décor (jouées en boucle selon la distance).
    "hist_passage": ("camera diving at full speed through a glowing spark of light, airy rising whoosh with crystalline shards flying past, single", 1.8, .06),
    "hist_battement": ("one single close human heartbeat, deep soft lub-dub, dry, complete silence around it", .8, .25),
    "hist_spark": ("tiny magical spark of light appearing, warm delicate crystalline twinkle with a soft airy tail, gentle and full of wonder, single", 1.2, .1),
    "hist_choc": ("laboratory machine overloading then losing all power at once, electric burst, deep thump and turbine winding down into silence", 2.4, .2),
    "hist_porte": ("cozy wooden house door opening, soft latch click and light hinge, single", .8, .15),
    "hist_cloche": ("japanese school chime bell from an outdoor speaker, four calm notes, slightly distant and warm, short", 3.6, .1),
    "hist_murmure": ("large group of children in a hall whispering and murmuring in surprise, soft wave of hushed indistinct chatter, no clear words", 2.6, .05),
    "hist_bravo": ("small outdoor festival crowd cheering and clapping warmly, a few happy whistles, indistinct, fading out", 3, .08),
    "hist_photo": ("vintage film camera taking a picture, crisp shutter click followed by a short mechanical film winding, single", .8, .3),
    "hist_plat": ("loud cartoon splat, wet food slapping hard on a wall, close and punchy, single hit", .7, .3),
    "hist_brouille": ("electronic jamming interference pulse, warbling radio static swelling then cutting out, eerie, short", 1.8, .08),
    # Spark Roll : le grand dé de cristal, et ce que l'Acte 1 fait entendre autour de lui.
    "de_monte": ("twenty crystal shards flying in and locking together one after another into a solid gem, quick rising glassy clicks ending in a bright chime, magical, single", 1.2, .08),
    "de_frappe": ("punch landing on a huge solid crystal gem, tight thump with a bright clear glass ring, short, single hit", .7, .35),
    "de_frappe2": ("fast kick striking a big crystal ball, dry smack and high ringing glass note, short, single hit", .7, .35),
    "de_rebond": ("big heavy crystal die bouncing once on hard ground, solid stone knock with a short glassy ring, single", .7, .35),
    "de_final": ("massive anime finishing blow smashing a giant crystal that rings like a bell and shoots away, deep boom, sparkling shimmer tail, single hit", 1.6, .25),
    "de_chiffre": ("glowing magic number lighting up, soft warm rising crystalline swell ending in a clear bell note, single", .9, .1),
    "de_reussi": ("short triumphant retro video game success sting, bright bells and a golden sparkle, two quick rising notes, single", 1.2, .2),
    "de_rate": ("short sympathetic comic failure sting, two soft descending wooden notes and a dull crystal clunk, single", 1.1, .2),
    "de_critique": ("glorious legendary critical success burst, huge golden shimmer explosion, bright choir-like bells and firework sparkles, single", 2.4, .15),
    "de_desastre": ("giant crystal cracking apart then a sad comic deflating puff of dark smoke, crackle and low womp, single", 2, .2),
    "rideau": ("heavy linen curtains yanked open on a metal rod in one quick pull, rings sliding, single", .8, .2),
    "aspirateur": ("old household vacuum cleaner running close, steady loud motor whirr moving back and forth on a carpet, continuous", 2.6, .05),
    "disjoncteur": ("building circuit breaker tripping, loud electric clack then lights and machines powering down into silence", 1.8, .25),
    "bus_part": ("small vintage city bus, doors hissing shut then diesel engine revving and driving away", 3, .08),
    "bus_klaxon": ("friendly old city bus horn, two short cheerful honks", .9, .2),
    "hist_syllabe": ("soft rounded cute videogame dialogue text blip, one short mellow marimba-like note, warm, very short, single", .5, .3),
    "pas_herbe": ("one single light sneaker footstep on a paved path with a little grass, soft and dry, close", .5, .3),
    "pas_parquet": ("one single light sneaker footstep on an indoor wooden floor, soft and dry, close", .5, .3),
    "pas_pelouse": ("one single light sneaker footstep on short grass and soft earth, gentle rustle and muffled thud, close", .5, .3),
    "pas_sable": ("one single light footstep sinking in dry beach sand, soft granular crunch, close", .5, .3),
    "pas_carrelage": ("one single light sneaker footstep on a hard polished tile floor of a school corridor, short clean tap, close", .5, .3),
    "pas_metal": ("one single light sneaker footstep on a metal grating walkway, short dull clank, close", .5, .3),
    "amb_feuillage": ("gentle breeze through green tree leaves on a sunny morning, soft rustling, steady", 12, 0),
    "amb_oiseaux": ("small birds chirping in a quiet residential neighbourhood in the early morning, airy, sparse, steady", 14, 0),
    "amb_riviere": ("calm shallow river flowing over stones, clear gentle water, steady", 12, 0),
    "amb_mer": ("small gentle sea waves lapping on a sandy shore, calm, steady", 14, 0),
    "amb_fontaine": ("small town square fountain, light water jets splashing in a stone basin, steady", 12, 0),
    "amb_marche": ("small cheerful outdoor morning market, soft distant indistinct chatter, crates and paper bags, no clear words, steady", 14, 0),
    "amb_ecole": ("lively school courtyard, distant indistinct chatter of many students, footsteps, far away ball bounces, no clear words, steady", 14, 0),
}
HUMS = {"charge_boucle", "renait_souffle", "jauge_flamme"}
LOOPS = {name for name in SOUNDS if name.startswith("amb_") or name in HUMS}
# Répliques : sons/voix.json en est le manifeste. Une ligne par réplique, avec son texte français et anglais, ce qui est vraiment
# joué (« joue » : [ton] entre crochets et orthographe qui guide la prononciation) et sa durée cible. « commun » : une seule prise
# pour toutes les langues. « enregistre » retient le texte des prises : changer un texte refait cette prise et elle seule.
# « statut » : « validé » par une écoute humaine, ou « à écouter » ; une prise refaite repasse à écouter.
REFAITS = set()
LINES_FILE = os.path.join(HERE, "voix.json")
LINES = {e["id"]: e for e in json.load(open(LINES_FILE, encoding="utf-8"))}
LANGS = ("fr", "en", "vo")  # vo : langue d'origine du combattant
# Distribution : voix d'origine, langue et réglages de chaque combattant (voix/distribution.js, corps en JSON strict).
FICHES = json.loads(open(os.path.join(HERE, "..", "voix", "distribution.js"), encoding="utf-8").read().split("const voiceCast=")[1].rstrip().rstrip(";"))
# Chimère-09 parle avec les neuf voix qu'on lui a données : chacune dit la phrase, une plus grave mène.
CHOIR = [k for k, e in LINES.items() if e["voix"] == "chœur"]
CAST = [k for k in LINES if k.startswith("dit_") and k not in (*CHOIR, "dit_venus")]  # Venus est arrivée après l'Omega Lab : sa voix n'y est pas
# Cris et efforts : une prise par famille, coupée aux silences. Chacun crie dans sa langue ; l'interprète des doublages crie en anglais.
FAMILLES = {"leger": (4, "quick effort grunts, fighting"), "fort": (3, "powerful battle shouts"), "charge": (2, "straining, gathering power, rising growl"), "mal": (4, "short grunts of pain, getting hit"),
            "lourd": (2, "loud cries of pain, hit hard"), "ejecte": (2, "screaming, thrown far away"), "ko": (2, "long desperate scream, falling away")}
CRIS = {
    "en": ("Hah! Hup! Tss! Hyah!", "HYAAH! RAAH! HAAA!", "Hnnngh! Grrraaah!", "Ugh! Agh! Oof! Nngh!", "AAGH! GUH!", "WAAAH! AAAH!", "AAAAAAAH! NOOOOO!"),
    "ja": ("はっ！ えいっ！ やっ！ とうっ！", "はあっ！ せいっ！ やあああっ！", "はああああ！ くううう！", "くっ！ うっ！ あっ！ んっ！", "ああっ！ くあっ！", "きゃああ！ うああっ！", "きゃああああっ！ ああああああっ！"),
    "es": ("¡Hah! ¡Hop! ¡Eh! ¡Ahí!", "¡HAAA! ¡TOMÁ! ¡YAAAH!", "¡Hnnngh! ¡Grrraaah!", "¡Uh! ¡Ay! ¡Uf! ¡Agh!", "¡AAGH! ¡UUUH!", "¡UAAAH! ¡AAAY!", "¡AAAAAAAH! ¡NOOOOO!"),
    "fr": ("Han ! Hop ! Ha ! Hé !", "RAAAH ! HAAA ! OUAAAH !", "Hnnngh ! Grrraaah !", "Ouf ! Argh ! Aïe ! Hng !", "AAARGH ! OUUUH !", "OUAAAH ! AAAAH !", "AAAAAAAH ! NOOOOON !"),
    "pt": ("Hah! Ê! Opa! Hup!", "HAAA! IÊÊÊ! YAAAH!", "Hnnngh! Grrraaah!", "Ai! Ui! Uh! Argh!", "AAAI! UUUH!", "UAAAH! AAAAH!", "AAAAAAAH! NÃÃÃO!"),
    "it": ("Hah! Hop! Ehi! Hup!", "HAAA! VIA! YAAAH!", "Hnnngh! Grrraaah!", "Ahi! Uh! Oh! Argh!", "AAAH! UUUH!", "UAAAH! AAAAH!", "AAAAAAAH! NOOOOO!"),
    "zh": ("哈！ 哼！ 嘿！ 喝！", "哈啊！ 喝啊！ 呀啊！", "嗯嗯嗯！ 啊啊啊！", "呃！ 唔！ 啊！ 嗯！", "啊！ 呃啊！", "啊啊啊！ 哇啊！", "啊啊啊啊啊！ 呃啊啊啊！"),
    "th": ("ฮึบ! เฮ้ย! ย่าห์! ฮ่า!", "ย้ากก! ฮ้าาา! เอ้ยย!", "ฮึ่มมม! ย้าาาก!", "อึก! อั่ก! โอ๊ย! อุ๊บ!", "โอ๊ยย! อ๊ากก!", "ว้ากกก! อ๊าาา!", "อ๊ากกกกก! ว้ากกกกก!"),
}
# Ce que murmurent, dans leur langue, ceux que Chimère-09 a absorbés : « rends-le-moi ».
MURMURES = {"nael": "Give it back...", "aya": "返して……", "teo": "Devolvémelo...", "malo": "Rends-le-moi...", "yara": "Devolve...", "lin": "还给我……", "arun": "คืนมา...", "mako": "Let me go...", "ewan": "That's mine..."}
LEAD = "dit_arun"


def spoken(name, lang):
    e = LINES[name]
    if lang == "vo":
        return e["joue"]["vo"]
    return e.get("joue", e)[lang].replace("’", "'").replace("…", "...")


def raw(name, lang="fr"):
    return os.path.join(RAW, "" if lang == "fr" or name not in LINES or LINES[name].get("commun") else lang, name + ".mp3")


def fiche(name):
    return FICHES[name.split("_")[1]]


# Qui double ce personnage : Malo a son interprète pour le français, les autres gardent la même voix dans les deux doublages.
def doubleur(name, lang):
    who = name.split("_")[1]
    return FICHES[who]["frenchVoice"] if lang == "fr" and "frenchVoice" in FICHES.get(who, {}) and name[:4] != "voix" else LINES[name]["voix"]


def dire(path, voice, lang, text, settings):
    fetch(path, f"text-to-speech/{voice}?output_format=mp3_44100_192", {"text": text, "model_id": "eleven_v4", "language_code": lang, **({"voice_settings": settings} if settings else {})})


# Les cris d'une prise, dans l'ordre : autant de morceaux que demandé, les plus forts.
def morceaux(x, n):
    level = np.convolve(np.abs(x).max(1), np.ones(960) / 960, "same")
    on = level > .07 * level.max()
    bords = np.flatnonzero(np.diff(np.concatenate([[0], on, [0]]).astype(int)))
    out = []
    for a, b in zip(bords[::2], bords[1::2]):
        if out and a - out[-1][1] < .11 * RATE:
            out[-1][1] = b
        else:
            out.append([a, b])
    out = sorted((s for s in out if s[1] - s[0] > .1 * RATE), key=lambda s: -level[s[0]:s[1]].max())[:n]
    return [x[max(0, a - 960):b + 2400] for a, b in sorted(out)]


def crier(job):
    who, src, famille = job
    f, (n, ton) = FICHES[who], FAMILLES[famille]
    lang = f["nativeLanguage"] if src == "vo" else "en"
    text = CRIS[lang][list(FAMILLES).index(famille)]
    path = os.path.join(RAW, "cris", f"{who}_{src}_{famille}.mp3")
    for essai in range(4):
        if not os.path.exists(path):
            REFAITS.update((f"cri_{who}_{famille}{i + 1}", src) for i in range(n))
            dire(path, f["voiceId" if src == "vo" else "fallbackVoice"], lang, f"[{ton}] " + re.sub(r"(?<=[!！]) ", " [pause] ", text), None)
        got = morceaux(pcm(path), n)
        if len(got) == n:
            return [(f"cri_{who}_{famille}{i + 1}", src, x) for i, x in enumerate(got)]
        if essai < 3:
            os.remove(path)
    print("cris incomplets", path, len(got), "sur", n)
    return [(f"cri_{who}_{famille}{i + 1}", src, x) for i, x in enumerate(got)]


def melange(parts):
    out = np.zeros((max(len(x) + at for x, at, _, _ in parts), 2), np.float32)
    for x, at, volume, pan in parts:
        out[at:at + len(x)] += x / np.abs(x).max() * volume * np.array([min(1, 1 - pan), min(1, 1 + pan)], np.float32)
    return out / np.abs(out).max()


# Chimère-09 crie avec les cris des autres, plus graves, et murmure dans leurs langues quand elle change de forme.
def chimere(cris):
    prises = {(name, src): x for name, src, x in cris}
    out = []
    for famille, (n, _) in FAMILLES.items():
        for i in range(1, n + 1):
            parts = [(filtered(prises[f"cri_{who}_{famille}{i}", "vo"], f"asetrate={int(RATE * pitch)},aresample={RATE}"), int(at * RATE), volume, pan)
                     for who, pitch, at, volume, pan in (("arun", .74, 0, 1, 0), ("malo", .82, .012, .55, -.5), ("yara", .9, .02, .35, .5)) if (f"cri_{who}_{famille}{i}", "vo") in prises]
            out.append((f"cri_chimere_{famille}{i}", "cris", melange(parts)))
    for k, trio in enumerate((("aya", "teo", "malo"), ("lin", "nael", "yara"), ("arun", "ewan", "mako"))):
        parts = []
        for i, who in enumerate(trio):
            path = os.path.join(RAW, "cris", f"{who}_murmure.mp3")
            if not os.path.exists(path):
                dire(path, FICHES[who]["voiceId"], FICHES[who]["nativeLanguage"], "[whispering, pleading] " + MURMURES[who], None)
            parts.append((pcm(path), int(i * .38 * RATE), 1, (-.8, 0, .8)[i]))
        out.append((f"cri_chimere_murmure{k + 1}", "cris", melange(parts)))
    return out


def choir(name, lang):
    takes = {}
    for who in CAST:
        path = raw(name, lang)[:-4] + "_" + who[4:] + ".mp3"
        if not os.path.exists(path):
            fetch(path, "text-to-speech/" + LINES[who]["voix"], {"text": spoken(name, lang), "model_id": "eleven_multilingual_v2",
                  "voice_settings": {"stability": .6, "similarity_boost": .8, "style": .2, "use_speaker_boost": True}})
        x = pcm(path)
        loud = np.flatnonzero(np.abs(x).max(1) > .04 * np.abs(x).max())
        takes[who] = x[loud[0]:loud[-1]]
    # Toutes les voix calées sur la même durée ; celle qui mène descend de trois demi-tons.
    length = 1.15 * len(takes[LEAD])
    mix = np.zeros((int(length) + RATE, 2), np.float32)
    for i, (who, x) in enumerate(takes.items()):
        for pitch, volume in [(.84, 1), (.6, .45)] if who == LEAD else [(1 if i % 2 else .92, .24)]:
            y = filtered(x, f"asetrate={int(RATE * pitch)},aresample={RATE},atempo={min(2, max(.5, len(x) / pitch / length)):.4f}")
            y /= (y ** 2).mean() ** .5
            at = int(RATE * .009 * (i % 5)) * (who != LEAD)
            pan = np.array([1, 1] if who == LEAD else [.4 + .15 * i, 1.6 - .15 * i], np.float32)
            y = y[:len(mix) - at]
            mix[at:at + len(y)] += volume * y * pan
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-i", "-", "-af",
                    "aecho=.9:.6:45|110:.28|.18", "-b:a", "192k", raw(name, lang)],
                   input=(mix * .4 / np.abs(mix).max()).astype(np.float32).tobytes(), check=True)


def pcm(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def filtered(x, af):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-i", "-", "-af", af, "-f", "f32le", "-"],
                         input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def record(job):
    name, lang = job
    path = raw(name, lang)
    if name not in LINES:
        if os.path.exists(path):
            return
        prompt, seconds, _ = SOUNDS[name]
        fetch(path, "sound-generation", {"text": prompt if name == "victoire" else prompt + NO, "duration_seconds": seconds, "prompt_influence": .6})
    else:
        text, done = spoken(name, lang), LINES[name].setdefault("enregistre", {})
        if os.path.exists(path) and done.get(lang) == text:
            return
        if name in CHOIR:
            for who in CAST:  # une phrase changée se refait avec les neuf voix
                old = path[:-4] + "_" + who[4:] + ".mp3"
                if done.get(lang) != text and os.path.exists(old):
                    os.remove(old)
            choir(name, lang)
        else:
            dire(path, fiche(name)["voiceId"], fiche(name)["nativeLanguage"], text, fiche(name)["voiceSettings"]) if lang == "vo" else dire(path, doubleur(name, lang), lang, text, None) if name[:4] in ("mot_", "rec_") else \
            fetch(path, "text-to-speech/" + doubleur(name, lang), {"text": text, "model_id": "eleven_v3", "language_code": lang, "voice_settings": {"stability": .5}} if text[0] == "[" else
                  {"text": text, "model_id": "eleven_multilingual_v2",
                   "voice_settings": {"stability": .3, "similarity_boost": .8, "style": .9, "use_speaker_boost": True}})
        done[lang] = text
        REFAITS.add((name, lang))
        LINES[name].setdefault("statut", {})[lang] = "à écouter"
    print("enregistré", lang, name)


# Les sous-titres et la mise en scène attendent chaque phrase à un instant précis (« debuts ») : seul le silence entre deux phrases
# s'allonge ou se raccourcit, jamais la voix.
def place(x, starts):
    level = np.convolve(np.abs(x).max(1), np.ones(480) / 480, "same")
    quiet = np.flatnonzero(np.diff(np.concatenate([[0], level < .02 * level.max(), [0]]).astype(int)))
    gaps = sorted((g for g in zip(quiet[::2], quiet[1::2]) if g[0] > RATE // 5 and g[1] < len(x) - RATE // 5), key=lambda g: g[0] - g[1])[:len(starts)]
    cuts, out = sorted(gaps), x[:sorted(gaps)[0][0]] if gaps else x
    for i, (a, b) in enumerate(cuts):
        rest = max(RATE // 8, int(starts[i] * RATE) - len(out))
        out = np.concatenate([out, np.zeros((rest, 2), np.float32), x[b:cuts[i + 1][0] if i + 1 < len(cuts) else len(x)]])
    return out


def fetch(path, service, body):
    req = urllib.request.Request("https://api.elevenlabs.io/v1/" + service, json.dumps(body).encode(), {"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
    for essai in range(5):
        try:
            data = urllib.request.urlopen(req, timeout=90).read()
            break
        except urllib.error.HTTPError as e:
            if essai == 4 or e.code not in (429, 500, 502, 503):
                sys.exit(f"{path}: {e.code} {e.read()[:300]}")
        except OSError:  # coupure réseau
            if essai == 4:
                raise
        time.sleep(3 + 4 * essai)
    with open(path, "wb") as f:
        f.write(data)


def highpass(x, cut):
    f = np.fft.rfftfreq(len(x), 1 / RATE)
    return np.fft.irfft(np.fft.rfft(x, axis=0) * (f ** 2 / (f ** 2 + cut ** 2))[:, None], len(x), axis=0).astype(np.float32)


def prepare(job):
    name, lang, *cri = job
    x = cri[0] if cri else pcm(raw(name, lang))
    # Les graves extrêmes mangent le volume sans s'entendre sur un ordinateur portable.
    air = name.endswith("_appel") or name in ("souffle", "souffle_lourd", "esquive", "saut", "fumee")
    x = highpass(np.concatenate([x, np.zeros((RATE // 10, 2), np.float32)]), 220 if air else 70)
    level = np.abs(x).max(1)
    peak = level.max()
    start = max(0, int(np.argmax(level > (SOUNDS[name][2] if name in SOUNDS else .06 if name[:4] in ("dit_", "mot_", "rec_", "cri_") else .2) * peak)) - 120)
    end = len(level) - int(np.argmax(level[::-1] > .012 * peak))
    # Les ambiances bouclent : ni coupe ni fondu long, seulement de quoi éviter un clic.
    if name in LOOPS:
        start, end = 0, len(level)
    x = x[start:end]
    if name in LINES and LINES[name].get("debuts"):
        x = place(x, LINES[name]["debuts"])
    if name in HUMS:  # la fin fondue dans le début : la boucle ne s'entend pas
        n = RATE // 2
        w = np.linspace(0, 1, n, dtype=np.float32)[:, None]
        body = x[n:-n - RATE // 10].copy()
        body[-n:] = body[-n:] * (1 - w) ** .5 + x[:n] * w ** .5
        x = body
    tail = 1 if name in HUMS else 480 if name in LOOPS else min(len(x) // 3, 3600)
    if name not in HUMS:
        x[:48] *= np.linspace(0, 1, 48)[:, None]
    x[-tail:] *= np.linspace(1, 0, tail)[:, None] ** 2 if tail > 1 else 1
    # Même force perçue partout : on égalise les 50 ms les plus fortes de la bande que l'oreille entend.
    n = 2400
    heard = (highpass(x, 300) ** 2).mean(1)
    power = np.convolve(heard, np.ones(n) / n, "valid" if len(x) > n else "same").max() ** .5
    x *= min(.22 / power, 2.4 / np.abs(x).max())
    x = np.tanh(x * .95) * .95
    ogg = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-i", "-", *(["-ac", "1", "-c:a", "libopus", "-b:a", "28k"] if name[:4] in ("mot_", "rec_", "cri_") and "chimere" not in name else ["-c:a", "libopus", "-b:a", "80k"]), "-f", "ogg", "-"],
                         input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return name, lang, ogg, len(x) / RATE, (start / RATE)


# Ce qui est déjà dans le jeu y reste à l'octet près : seule une prise nouvelle ou refaite est encodée.
def deja(path):
    try:
        return dict(re.findall(r"^ (\w+):'([^']*)'", open(os.path.join(HERE, "..", path), encoding="utf-8").read(), re.M))
    except FileNotFoundError:
        return {}


def write(path, title, items):
    with open(os.path.join(HERE, "..", path), "w", encoding="utf-8", newline="\n") as f:
        f.write("'use strict';\n// Fichier produit par sons/generer.py : " + title + " en Ogg Opus.\n" + items[0])
        f.write(",\n".join(f" {name}:'{data}'" for name, data in items[1]) + "\n};\n")


def noter():
    with open(LINES_FILE, "w", encoding="utf-8", newline="\n") as f:
        f.write("[\n" + ",\n".join(" " + json.dumps(e, ensure_ascii=False) for e in LINES.values()) + "\n]\n")


if __name__ == "__main__":
    atexit.register(noter)  # même interrompu, il retient les prises déjà payées
    for dossier in ("en", "vo", "cris"):
        os.makedirs(os.path.join(RAW, dossier), exist_ok=True)
    jobs = [(name, "fr") for name in SOUNDS] + [(name, lang) for name, e in LINES.items() for lang in LANGS if (lang == "fr" or not e.get("commun")) and (lang != "vo" or "vo" in e)]
    # Quatre enregistrements à la fois : l'abonnement ElevenLabs en refuse au-delà de six. Le chœur passe après les voix qu'il reprend.
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(record, [j for j in jobs if j[0] not in CHOIR]))
        list(pool.map(record, [j for j in jobs if j[0] in CHOIR]))
        cris = [c for liste in pool.map(crier, [(who, src, famille) for who in FICHES if who != "chimere" for src in ("vo", "cris") for famille in FAMILLES]) for c in liste]
        jobs += cris + (chimere(cris) if any(src == "vo" for _, src in REFAITS if _.startswith("cri_")) or not deja("voix/cris-data.js").get("cri_chimere_murmure1") else [(k, "cris") for k in deja("voix/cris-data.js") if k.startswith("cri_chimere_")])
        partage = lambda job: job[0] in SOUNDS or LINES.get(job[0], {}).get("commun")
        fichier = lambda job: "sounds-data.js" if partage(job) else f"voix/{job[1]}-data.js"
        encode = {(path, name): data for path in {fichier(j) for j in jobs} for name, data in deja(path).items()}
        neufs = [j for j in jobs if (fichier(j), j[0]) not in encode or j[:2] in REFAITS or len(j) > 2 and j[0].startswith("cri_chimere_")]
        done = list(pool.map(prepare, neufs))
    for job, (name, lang, ogg, seconds, cut) in zip(neufs, done):
        assert seconds > .03, name  # le craquement du zoom de KO dure 50 ms
        encode[fichier(job), name] = base64.b64encode(ogg).decode()
        if name in LINES:
            e = LINES[name]
            e.setdefault("duree", {})[lang] = round(seconds, 2)
            e.setdefault("fichier", {})[lang] = os.path.relpath(raw(name, lang), os.path.join(HERE, "..")).replace(os.sep, "/")
        print(f"{lang} {name:18} {seconds:5.2f} s  coupe {cut:4.2f}  {len(ogg) // 1024} Ko")
    prises = lambda path: [(j[0], encode[path, j[0]]) for j in jobs if fichier(j) == path]
    write("sounds-data.js", "bruitages ElevenLabs et annonces communes à toutes les langues", ("const samples={\n", prises("sounds-data.js")))
    for lang in (*LANGS, "cris"):
        write(f"voix/{lang}-data.js", "répliques et cris", (f"voiceTakes.{lang}={{\n", prises(f"voix/{lang}-data.js")))
    print(len(neufs), "prises encodées,", len(jobs), "dans le jeu")
