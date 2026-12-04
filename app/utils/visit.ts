export type VisitEvent = {
  id?: string
  year: number
  x: number
  y: number
  title: string
  question: string
  note: string
  impact?: string
  metric?: string
  source?: string
  url?: string
}

export type VisitRoom = 'p1' | 'p2' | 'p3' | 'p4' | 'p5'

export type VisitState = {
  index: number
  active: boolean
  reading: boolean
  scale: number
}

export const exhibitArt = (room: VisitRoom, index: number) => `${room}-art-${index}`

export const p1Exhibits = [
  {
    id: 'iphone',
    year: 2007,
    source: 'Apple',
    url: 'https://www.apple.com/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/',
    x: 265,
    y: 232,
    badge: 'TECHNOLOGIE',
    metric: 'Écran capacitif Multi-Touch',
    title: 'Lancement du premier iPhone par Apple',
    question: 'Comment un écran tactile sans clavier a-t-il redéfini notre quotidien ?',
    note: 'Présenté par Steve Jobs en janvier 2007 et commercialisé en juin, le premier iPhone fusionne téléphone, baladeur numérique et navigateur Internet dans une interface entièrement pilotée au doigt.',
    impact: 'Révolution de l’informatique mobile, explosion de l’économie des applications et naissance de l’ère moderne des smartphones.',
  },
  {
    id: 'crisis',
    year: 2008,
    source: 'Federal Reserve History',
    url: 'https://www.federalreservehistory.org/essays/great-recession-of-200709',
    x: 425,
    y: 232,
    badge: 'ÉCONOMIE',
    metric: 'Faillite de Lehman Brothers (15 sept. 2008)',
    title: 'Crise financière mondiale',
    question: 'Comment la crise des subprimes a-t-elle paralysé la finance mondiale ?',
    note: 'L’effondrement de la banque d’investissement américaine Lehman Brothers en septembre 2008 déclenche une panique bancaire planétaire, asséchant le crédit et provoquant une chute historique des bourses.',
    impact: 'Pire récession économique mondiale depuis 1929, plans de sauvetage massifs des États et durcissement durable des régulations bancaires.',
  },
  {
    id: 'bitcoin',
    year: 2009,
    source: 'Blockstream Explorer',
    url: 'https://blockstream.info/block-height/0',
    x: 585,
    y: 232,
    badge: 'INFORMATIQUE / FINANCE',
    metric: 'Bloc Genèse · 3 janvier 2009',
    title: 'Lancement du Bitcoin par Satoshi Nakamoto',
    question: 'Comment échanger de la valeur sans banque ni autorité centrale ?',
    note: 'Le 3 janvier 2009, le créateur pseudonyme Satoshi Nakamoto mine le tout premier bloc (« Genesis Block ») du réseau Bitcoin, inaugurant un registre distribué sécurisé par preuve de travail.',
    impact: 'Création de la première cryptomonnaie décentralisée et de la technologie blockchain, ouvrant la voie à la finance décentralisée (DeFi) et aux actifs numériques.',
  },
  {
    id: 'synthia',
    year: 2010,
    source: 'J. Craig Venter Institute',
    url: 'https://www.jcvi.org/media-center/first-self-replicating-synthetic-bacterial-cell-constructed-j-craig-venter-institute',
    x: 745,
    y: 232,
    badge: 'BIOLOGIE SYNTHÉTIQUE',
    metric: 'Synthia · Mycoplasma laboratorium',
    title: 'Première cellule bactérienne synthétique (Craig Venter)',
    question: 'Peut-on concevoir le code génétique d’un être vivant sur ordinateur ?',
    note: 'En mai 2010, l’équipe de Craig Venter synthétise chimiquement l’intégralité du génome d’une bactérie à partir de séquences numériques et l’implante dans une cellule receveuse qui se divise normalement.',
    impact: 'Création du premier organisme vivant contrôlé par un génome entièrement fabriqué par ordinateur, ouvrant de nouvelles perspectives pour les biocarburants et médicaments.',
  },
  {
    id: 'fukushima',
    year: 2011,
    source: 'AIEA',
    url: 'https://www.iaea.org/topics/fukushima-daiichi-nuclear-accident',
    x: 195,
    y: 368,
    badge: 'ÉNERGIE / GÉOPOLITIQUE',
    metric: 'Séisme magnitude 9,1 · 11 mars 2011',
    title: 'Accident nucléaire de Fukushima',
    question: 'Quelles leçons énergétiques le monde a-t-il tirées de la catastrophe ?',
    note: 'Le 11 mars 2011, un séisme suivi d’un tsunami géant frappe la côte nord-est du Japon, noyant les systèmes de refroidissement de la centrale de Fukushima Daiichi et provoquant la fusion de trois réacteurs.',
    impact: 'Catastrophe majeure entraînant une réévaluation mondiale de la sûreté nucléaire, l’arrêt temporaire du parc japonais et la sortie du nucléaire décidée par l’Allemagne.',
  },
  {
    id: 'higgs',
    year: 2012,
    source: 'CERN',
    url: 'https://home.cern/science/physics/higgs-boson',
    x: 355,
    y: 368,
    badge: 'PHYSIQUE',
    metric: 'LHC du CERN · ~125 GeV',
    title: 'Découverte du boson de Higgs au CERN',
    question: 'Quelle particule explique pourquoi la matière possède une masse ?',
    note: 'Le 4 juillet 2012, les expériences ATLAS et CMS du Grand Collisionneur de Hadrons (LHC) à Genève annoncent l’observation d’une nouvelle particule compatible avec le boson théorisé en 1964.',
    impact: 'Confirmation expérimentale de la pièce manquante du Modèle standard de la physique des particules, expliquant le mécanisme donnant leur masse aux particules élémentaires.',
  },
  {
    id: 'crispr',
    year: 2013,
    source: 'Prix Nobel',
    url: 'https://www.nobelprize.org/prizes/chemistry/2020/press-release/',
    x: 515,
    y: 368,
    badge: 'GÉNÉTIQUE',
    metric: 'Édition génomique ciblée',
    title: 'Mise au point des ciseaux génétiques CRISPR-Cas9',
    question: 'Comment réécrire une séquence d’ADN avec une précision chirurgicale ?',
    note: 'Adapté d’un mécanisme de défense bactérien par Emmanuelle Charpentier et Jennifer Doudna, le système CRISPR-Cas9 est appliqué dès 2013 à l’édition ciblée du génome de cellules humaines.',
    impact: 'Révolution biotechnologique permettant de corriger des mutations génétiques avec une précision, une rapidité et une simplicité inédites.',
  },
  {
    id: 'philae',
    year: 2014,
    source: 'ESA',
    url: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Philae_lands_on_comet',
    x: 675,
    y: 368,
    badge: 'ESPACE',
    metric: 'Comète 67P/Tchouri · 12 nov. 2014',
    title: 'Atterrissage de Philae sur la comète Tchouri',
    question: 'Comment poser un robot sur un noyau cométaire filant à 66 000 km/h ?',
    note: 'Après dix ans de voyage interplanétaire à bord de la sonde européenne Rosetta, le petit atterrisseur Philae se pose le 12 novembre 2014 sur la comète 67P/Tchourioumov-Guérassimenko.',
    impact: 'Premier posé contrôlé d’un engin humain sur le noyau d’une comète, permettant d’analyser sur place les molécules organiques primitives du Système solaire.',
  },
] satisfies VisitEvent[]

export const p2Exhibits = [
  { year: 2015, action: "Faire atterrir la fusée", source: "SpaceX", url: "https://www.spacex.com/mission/", x: 254, y: 223, title: 'Le retour de Falcon 9', question: 'Pourquoi récupérer le premier étage d’une fusée ?', note: 'En décembre 2015, le premier étage de Falcon 9 revient se poser debout après un lancement orbital. Le récupérer permet de le préparer pour un autre vol.' },
  { year: 2016, action: "Chercher la créature", source: "The Pokémon Company", url: "https://press.pokemon.com/en/GET-UP-AND-GO-POKEMON-GO-AVAILABLE-TODAY-ON-IPHONE-AND-ANDROID-DEVICES", x: 445, y: 223, title: 'Pokémon GO', question: 'Comment un jeu peut-il transformer une rue en terrain d’exploration ?', note: 'Pokémon GO associe la carte du monde réel à une chasse aux créatures virtuelles. Dans ce salon, le téléphone révèle une créature inventée aux oreilles lumineuses.' },
  { year: 2017, action: "Déverrouiller", source: "Apple", url: "https://www.apple.com/newsroom/2017/09/the-future-is-here-iphone-x/", x: 634, y: 223, title: 'Face ID sur l’iPhone X', question: 'Quelle forme le téléphone reconnaît-il pour se déverrouiller ?', note: 'L’iPhone X introduit Face ID, qui s’appuie sur une carte de profondeur du visage. Cette animation du musée simule la reconnaissance de Pio.' },
  { year: 2019, action: "Révéler le trou noir", source: "Event Horizon Telescope", url: "https://eventhorizontelescope.org/press-release-april-10-2019-astronomers-capture-first-image-black-hole", x: 480, y: 328, title: 'Première image d’un trou noir', question: 'Que voit-on briller autour de l’ombre du trou noir ?', note: 'En 2019, l’Event Horizon Telescope publie une image de l’ombre du trou noir de la galaxie M87. L’anneau lumineux provient de la matière chaude qui l’entoure.' },
  { year: 2020, action: "Applaudir", source: "Great Ormond Street Hospital", url: "https://www.gosh.nhs.uk/patients-and-families/support-services/gosh-arts/gosh-arts-news/physically-distanced-creatively-connected/", x: 185, y: 389, title: 'Pandémie de Covid-19', question: 'Comment témoigner son soutien quand chacun reste chez soi ?', note: 'Pendant les confinements, des habitants se retrouvent à leurs fenêtres pour soutenir les soignants. Dans cette rue miniature, les fenêtres s’illuminent en signe de solidarité.' },
  { year: 2021, action: "Ouvrir le centre", source: "Ministère de la Santé", url: "https://sante.gouv.fr/archives/archives-presse/archives-communiques-de-presse/article/ouverture-de-la-prise-de-rendez-vous-pour-la-vaccination-des-personnes-agees", x: 345, y: 389, title: 'Vaccination contre le Covid-19', question: 'Comment organiser l’accueil de nombreuses personnes dans un quartier ?', note: 'En 2021, des campagnes de vaccination se déploient à grande échelle. Dans la même rue miniature, un centre ouvre ses portes pour accueillir les habitants.' },
  { year: 2022, action: "Illuminer la Terre", source: "Nations Unies", url: "https://www.un.org/development/desa/pd/events/day-eight-billion", x: 733, y: 365, title: 'Huit milliards d’habitants', question: 'Que représente un point lumineux à l’échelle de la planète ?', note: 'Selon les estimations de l’ONU, la population mondiale atteint huit milliards de personnes en novembre 2022. Les points du globe évoquent les habitants de la planète.' },
] satisfies VisitEvent[]

export const p4Exhibits = [
  {
    id: 'ai',
    year: 2030,
    x: 260,
    y: 228,
    badge: 'INTELLIGENCE ARTIFICIELLE',
    metric: 'Agents autonomes 24/7',
    title: 'Explosion de l’IA',
    question: 'Que se passe-t-il quand des essaims d’IA autonomes accélèrent la recherche ?',
    note: 'En 2030, les modèles multimodaux et agents autonomes franchissent un seuil critique : ils conçoivent des logiciels complets, pilotent des simulations scientifiques en continu et tournent localement sur des puces basse consommation.',
    impact: 'Compression de plusieurs décennies de R&D en quelques années seulement, orientant le rôle humain vers la supervision stratégique et la création.',
  },
  {
    id: 'quantum',
    year: 2031,
    x: 455,
    y: 228,
    badge: 'INFORMATIQUE QUANTIQUE',
    metric: '> 1 000 000 Qubits',
    title: 'PC quantique',
    question: 'Comment refroidir et stabiliser des milliers de qubits logiques ?',
    note: 'Grâce à la correction d’erreurs quantiques à grande échelle, les cryostats dépassent le million de qubits physiques. Ils résolvent en quelques minutes des simulations moléculaires impossibles pour les supercalculateurs classiques.',
    impact: 'Migration mondiale obligatoire vers la cryptographie post-quantique (PQC) et découverte accélérée de nouveaux matériaux supraconducteurs.',
  },
  {
    id: 'cancer',
    year: 2033,
    x: 650,
    y: 228,
    badge: 'MÉDECINE & BIOTECH',
    metric: 'Vaccin ARNm en 48h',
    title: 'Guérison du cancer',
    question: 'Comment l’IA et l’ARNm ciblent-ils uniquement les cellules tumorales ?',
    note: 'La combinaison du séquençage génomique instantané, des vaccins thérapeutiques à ARNm sur mesure conçus en 48 heures et des nanorobots ciblés permet d’éliminer les tumeurs sans détruire les tissus sains.',
    impact: 'Fin des chimiothérapies lourdes généralisées et hausse historique de l’espérance de vie en bonne santé.',
  },
  {
    id: 'fusion',
    year: 2034,
    x: 520,
    y: 318,
    badge: 'ÉNERGIE & CLIMAT',
    metric: 'Gain net Q > 15 · 0 CO₂',
    title: '1ère centrale à fusion nucléaire',
    question: 'Comment reproduire l’énergie des étoiles sur le réseau électrique ?',
    note: 'Équipé d’aimants supraconducteurs à haute température, le premier réacteur commercial à confinement magnétique injecte de l’électricité nette en continu grâce à la fusion deutérium-tritium.',
    impact: 'Production d’énergie abondante, pilotable, sans émissions de gaz à effet de serre et sans déchets radioactifs à vie longue.',
  },
  {
    id: 'gov-ai',
    year: 2035,
    x: 195,
    y: 385,
    badge: 'GOUVERNANCE & SOCIÉTÉ',
    metric: '100 % Auditable & Open-Source',
    title: '1er pays avec une IA au gouvernement',
    question: 'Une intelligence artificielle auditée peut-elle piloter un ministère ?',
    note: 'Un État pionnier intègre officiellement une IA souveraine au sein de son gouvernement pour simuler l’impact budgétaire, écologique et social de chaque projet de loi avant son vote.',
    impact: 'Transparence algorithmique totale contrôlée par des assemblées citoyennes, réduisant drastiquement les gaspillages publics.',
  },
  {
    id: 'mars',
    year: 2036,
    x: 365,
    y: 385,
    badge: 'EXPLORATION SPATIALE',
    metric: 'Base Arcadia Planitia',
    title: '1ère mission vers Mars avec sa base',
    question: 'Comment survivre et produire son carburant sur la planète rouge ?',
    note: 'Après six mois de transit, un équipage international installe les premiers dômes pressurisés imprimés en 3D à partir du régolithe martien et produit localement oxygène et méthane grâce à la glace souterraine.',
    impact: 'L’humanité devient une espèce multiplanétaire et valide les technologies de recyclage en circuit fermé.',
  },
  {
    id: 'y2k38',
    year: 2038,
    x: 720,
    y: 362,
    badge: 'SYSTÈMES CRITIQUES 32-BITS',
    metric: '19 Janv. 2038 · 03:14:07 UTC',
    title: 'Bug de l’an 2038 (PC 32-bits)',
    question: 'Pourquoi les systèmes 32-bits reviennent-ils brutalement en 1901 ?',
    note: 'Le 19 janvier 2038 à 03:14:07 UTC, le compteur de temps Unix stocké sur un entier signé de 32 bits atteint 2 147 483 647 secondes et bascule en négatif (-2 147 483 648), renvoyant les machines non patchées au 13 décembre 1901.',
    impact: 'Remplacement critique des anciens équipements embarqués 32-bits (automates, routeurs, avionique) au profit d’horloges 64-bits.',
  },
] satisfies VisitEvent[]

