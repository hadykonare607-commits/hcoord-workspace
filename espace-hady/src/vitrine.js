// Socle partagé de la vitrine : pages, modèles de blocs, thème et liens.

export const PAGES_VITRINE = [
  { id: "accueil", nom: "Accueil" },
  { id: "boutique", nom: "Boutique" },
  { id: "services", nom: "Services" },
  { id: "realisations", nom: "Réalisations" },
  { id: "apropos", nom: "À propos" },
  { id: "faq", nom: "FAQ" },
  { id: "contact", nom: "Contact" },
]

export const PAGE_PAR_TYPE = {
  hero: "accueil",
  defile: "accueil",
  chiffres: "accueil",
  produits: "boutique",
  collections: "boutique",
  atouts: "accueil",
  services: "services",
  galerie: "realisations",
  texte: "apropos",
  avis: "apropos",
  faq: "faq",
  horaires: "contact",
  contact: "contact",
}

export const BLOCS_VITRINE = [
  { id: "hero", nom: "Bannière principale" },
  { id: "produits", nom: "Grille de produits" },
  { id: "collections", nom: "Collections" },
  { id: "services", nom: "Prestations" },
  { id: "atouts", nom: "Points forts" },
  { id: "galerie", nom: "Galerie de réalisations" },
  { id: "defile", nom: "Bandeau défilant" },
  { id: "chiffres", nom: "Chiffres clés" },
  { id: "texte", nom: "Bloc de texte" },
  { id: "avis", nom: "Témoignages" },
  { id: "faq", nom: "Questions fréquentes" },
  { id: "horaires", nom: "Horaires" },
  { id: "contact", nom: "Contact" },
]

export const MODELES_VITRINE = {
  hero: [
    {
      id: "scene",
      nom: "Scène 3D",
      description: "Carte inclinable, anneaux et badges flottants.",
    },
    {
      id: "editorial",
      nom: "Éditorial",
      description: "Grand titre et visuel vertical décalé.",
    },
    {
      id: "plein",
      nom: "Plein écran",
      description: "Image immersive en fond et texte en surimpression.",
    },
    {
      id: "minimal",
      nom: "Minimal",
      description: "Typographie seule, centrée, très aérée.",
    },
    {
      id: "galerie",
      nom: "Galerie produit",
      description: "Produit vedette au centre, prix, collections et flèches.",
    },
  ],
  produits: [
    {
      id: "grille",
      nom: "Grille",
      description: "Cartes régulières, idéal pour un catalogue fourni.",
    },
    {
      id: "editorial",
      nom: "Éditorial",
      description: "Un produit vedette, les autres en second plan.",
    },
    {
      id: "liste",
      nom: "Liste",
      description: "Lignes sobres avec prix et stock alignés.",
    },
    {
      id: "carrousel",
      nom: "Carrousel",
      description: "Défilement horizontal, très mobile.",
    },
  ],
  collections: [
    {
      id: "tuiles",
      nom: "Tuiles",
      description: "Les collections en cartes visuelles, avec le nombre de pièces.",
    },
    {
      id: "liste",
      nom: "Liste",
      description: "Des lignes sobres pour parcourir les collections.",
    },
    {
      id: "editorial",
      nom: "Éditorial",
      description: "Une collection vedette, les autres en second plan.",
    },
  ],
  services: [
    {
      id: "cartes",
      nom: "Cartes",
      description: "Trois prestations en cartes, avec tarif et appel à l'action.",
    },
    {
      id: "liste",
      nom: "Liste",
      description: "Des lignes numérotées, idéales pour un cabinet ou un atelier.",
    },
    {
      id: "editorial",
      nom: "Éditorial",
      description: "Une grande accroche et les prestations en colonne.",
    },
  ],
  atouts: [
    {
      id: "bandeau",
      nom: "Bandeau",
      description: "Une ligne de réassurance, très lisible.",
    },
    {
      id: "cartes",
      nom: "Cartes",
      description: "Des cartes avec numéro, titre et description.",
    },
    {
      id: "icones",
      nom: "Icônes",
      description: "Des points forts alignés, sans cartes.",
    },
  ],
  galerie: [
    {
      id: "mosaique",
      nom: "Mosaïque",
      description: "Une composition éditoriale avec une image vedette.",
    },
    {
      id: "bande",
      nom: "Bande",
      description: "Un défilement horizontal de réalisations.",
    },
    {
      id: "plein",
      nom: "Plein",
      description: "Deux grandes images, très immersives.",
    },
  ],
  chiffres: [
    {
      id: "cartes",
      nom: "Cartes",
      description: "Quatre cartes en verre avec compteurs animés.",
    },
    {
      id: "bandeau",
      nom: "Bandeau",
      description: "Une ligne de chiffres séparés par des filets.",
    },
    {
      id: "xl",
      nom: "Compteurs XL",
      description: "Très grands chiffres, sans cartes.",
    },
  ],
  texte: [
    {
      id: "centre",
      nom: "Centré",
      description: "Texte centré, classique et lisible.",
    },
    {
      id: "colonnes",
      nom: "Deux colonnes",
      description: "Titre à gauche, récit à droite.",
    },
    {
      id: "citation",
      nom: "Citation",
      description: "Une phrase forte en très grand.",
    },
  ],
  avis: [
    {
      id: "carte",
      nom: "Carte",
      description: "Un témoignage mis en avant.",
    },
    {
      id: "carrousel",
      nom: "Carrousel",
      description: "Plusieurs avis qui défilent horizontalement.",
    },
    {
      id: "citation",
      nom: "Grande citation",
      description: "Un avis en pleine largeur, très typographique.",
    },
  ],
  faq: [
    {
      id: "liste",
      nom: "Liste",
      description: "Les questions s'ouvrent une à une, sans quitter la page.",
    },
    {
      id: "deux",
      nom: "Deux colonnes",
      description: "Deux colonnes de questions pour les longues FAQ.",
    },
    {
      id: "carte",
      nom: "Carte",
      description: "Une carte centrée, plus intime.",
    },
  ],
  horaires: [
    {
      id: "table",
      nom: "Tableau",
      description: "Les jours et horaires alignés, comme sur une devanture.",
    },
    {
      id: "cartes",
      nom: "Cartes",
      description: "Chaque jour dans une petite carte.",
    },
  ],
  contact: [
    {
      id: "deux",
      nom: "Deux colonnes",
      description: "Message et bouton à gauche, coordonnées à droite.",
    },
    {
      id: "carte",
      nom: "Carte centrée",
      description: "Une carte en verre au centre de la page.",
    },
    {
      id: "bandeau",
      nom: "Bandeau",
      description: "Un bandeau coloré avec appel à l'action.",
    },
  ],
  defile: [
    {
      id: "classique",
      nom: "Défilant",
      description: "Bandeau fin en continu.",
    },
    {
      id: "plein",
      nom: "Plein",
      description: "Bandeau accentué, plus grand, plus visible.",
    },
  ],
}

export const NOUVEAU_BLOC = {
  hero: {
    page: "accueil",
    modele: "scene",
    surtitre: "Boutique",
    titre: "Une expérience unique.",
    texte: "Présentez votre univers et vos produits.",
    bouton: "Découvrir la boutique",
    image: "",
    fond: "#17121f",
    couleur: "#D81B60",
    texteCouleur: "#ffffff",
    typeFond: "gradient",
    transparence: 18,
    flou: 16,
    rayon: 20,
    ombre: 35,
    marge: 32,
  },
  produits: {
    page: "boutique",
    modele: "grille",
    titre: "Nos collections",
    texte: "Découvrez notre sélection.",
    fond: "#141218",
    couleur: "#D81B60",
    texteCouleur: "#ffffff",
    typeFond: "solid",
    transparence: 100,
    flou: 0,
    rayon: 18,
    ombre: 18,
    marge: 26,
  },
  collections: {
    page: "boutique",
    modele: "tuiles",
    titre: "Nos collections",
    texte:
      "Parcourez les univers de la boutique. Chaque collection ouvre le catalogue filtré.",
    fond: "#141218",
    couleur: "#D81B60",
    texteCouleur: "#ffffff",
    typeFond: "solid",
    transparence: 100,
    flou: 0,
    rayon: 18,
    ombre: 18,
    marge: 26,
  },
  services: {
    page: "services",
    modele: "cartes",
    titre: "Nos prestations",
    texte:
      "Conseil et accompagnement | Un échange pour cadrer votre besoin, puis une proposition claire. | Sur devis\nCréation sur mesure | Une réalisation pensée pour votre marque et vos clients. | À partir de 50 000 XOF\nSuivi | Un accompagnement après la livraison, pour tenir la promesse. | Inclus",
    bouton: "Demander un devis",
    fond: "#17121f",
    couleur: "#D81B60",
    texteCouleur: "#ffffff",
    typeFond: "solid",
    transparence: 100,
    flou: 0,
    rayon: 18,
    ombre: 18,
    marge: 28,
  },
  atouts: {
    page: "accueil",
    modele: "bandeau",
    titre: "Pourquoi nous choisir",
    texte:
      "Commande simple | Un message WhatsApp suffit.\nLivraison rapide | Dakar et régions sous 48 h.\nQualité garantie | Une sélection vérifiée avec soin.",
    fond: "#17121f",
    couleur: "#D81B60",
    texteCouleur: "#ffffff",
    typeFond: "glass",
    transparence: 28,
    flou: 18,
    rayon: 18,
    ombre: 18,
    marge: 24,
  },
  galerie: {
    page: "realisations",
    modele: "mosaique",
    titre: "Réalisations récentes",
    texte: "",
    fond: "#17121f",
    couleur: "#D81B60",
    texteCouleur: "#ffffff",
    typeFond: "solid",
    transparence: 100,
    flou: 0,
    rayon: 18,
    ombre: 18,
    marge: 28,
  },
  faq: {
    page: "faq",
    modele: "liste",
    titre: "Questions fréquentes",
    texte:
      "Comment passer commande ? | Ajoutez vos articles au panier ou écrivez-nous sur WhatsApp. Nous confirmons la disponibilité et le mode de livraison.\nQuels sont les délais ? | La préparation prend 24 à 48 h. La livraison à Dakar est généralement faite le jour suivant.\nPuis-je payer à la livraison ? | Oui, le paiement à la livraison est disponible à Dakar. Pour les régions, nous convenons du mode de paiement ensemble.\nPuis-je échanger un article ? | Oui, sous 7 jours, si l'article est dans son état d'origine.",
    fond: "#17121f",
    couleur: "#D81B60",
    texteCouleur: "#ffffff",
    typeFond: "solid",
    transparence: 100,
    flou: 0,
    rayon: 18,
    ombre: 18,
    marge: 28,
  },
  horaires: {
    page: "contact",
    modele: "table",
    titre: "Horaires d'ouverture",
    texte:
      "Lundi – Vendredi | 09:00 – 19:00\nSamedi | 09:00 – 14:00\nDimanche | Fermé",
    fond: "#17121f",
    couleur: "#D81B60",
    texteCouleur: "#ffffff",
    typeFond: "glass",
    transparence: 28,
    flou: 18,
    rayon: 18,
    ombre: 18,
    marge: 24,
  },
  defile: {
    page: "accueil",
    modele: "classique",
    titre: "Bandeau",
    texte: "Nouveautés\nLivraison rapide\nQualité premium\nCommande sur WhatsApp",
    fond: "#17121f",
    couleur: "#D81B60",
    texteCouleur: "#ffffff",
    typeFond: "gradient",
    transparence: 100,
    flou: 0,
    rayon: 0,
    ombre: 0,
    marge: 0,
  },
  chiffres: {
    page: "accueil",
    modele: "cartes",
    titre: "La boutique en chiffres",
    texte:
      "Une sélection courte, des prix justes, une commande simple sur WhatsApp.",
    fond: "#17121f",
    couleur: "#D81B60",
    texteCouleur: "#ffffff",
    typeFond: "glass",
    transparence: 28,
    flou: 18,
    rayon: 18,
    ombre: 22,
    marge: 28,
  },
  texte: {
    page: "apropos",
    modele: "centre",
    titre: "Notre histoire",
    texte:
      "Racontez ici l'histoire de votre marque, votre savoir-faire et vos valeurs.",
    fond: "#17121f",
    couleur: "#D81B60",
    texteCouleur: "#ffffff",
    typeFond: "glass",
    transparence: 30,
    flou: 18,
    rayon: 18,
    ombre: 22,
    marge: 28,
  },
  avis: {
    page: "apropos",
    modele: "carte",
    titre: "Ils nous font confiance",
    texte:
      "Une expérience que je recommande sans hésiter. Qualité, accueil et livraison au rendez-vous.\nUn service vraiment soigné, du premier message à la livraison.\nJe reviendrai, c'est certain.",
    fond: "#17121f",
    couleur: "#D81B60",
    texteCouleur: "#ffffff",
    typeFond: "glass",
    transparence: 30,
    flou: 18,
    rayon: 18,
    ombre: 22,
    marge: 28,
  },
  contact: {
    page: "contact",
    modele: "deux",
    titre: "Parlons de votre projet",
    texte:
      "Une question, une commande sur mesure ? Écrivez-nous, nous répondons rapidement.",
    bouton: "Nous contacter sur WhatsApp",
    fond: "#17121f",
    couleur: "#D81B60",
    texteCouleur: "#ffffff",
    typeFond: "gradient",
    transparence: 100,
    flou: 0,
    rayon: 18,
    ombre: 25,
    marge: 30,
  },
}

export const THEME_DEFAUT = {
  couleur: "#D81B60",
  fond: "#08070d",
  texte: "#f7f3fa",
  ambiance: "aurore",
  intensite: 2,
  parallaxe: true,
  police: "manrope",
  mode: "sombre",
  fondStyle: "uni",
  fondImage: "",
  fondVoile: 55,
  sansCadre: false,
}

export const FONDS_PAGE_VITRINE = [
  { id: "uni", nom: "Couleur unie" },
  { id: "degrade", nom: "Dégradé" },
  { id: "photo", nom: "Photo" },
]

export const MODES_VITRINE = [
  { id: "sombre", nom: "Sombre" },
  { id: "clair", nom: "Clair" },
  { id: "auto", nom: "Auto" },
]

export const POLICES_VITRINE = [
  { id: "manrope", nom: "Manrope" },
  { id: "grotesk", nom: "Space Grotesk" },
  { id: "editorial", nom: "Éditorial" },
]

export const PRESETS_VITRINE = [
  {
    id: "neon",
    nom: "Néon rose",
    description: "La signature HC : verre, lueurs roses et profondeur.",
    theme: {
      couleur: "#D81B60",
      fond: "#08070d",
      texte: "#f7f3fa",
      ambiance: "aurore",
      intensite: 2,
      parallaxe: true,
      police: "manrope",
    },
    fondBloc: "#17121f",
  },
  {
    id: "aurore",
    nom: "Aurore froide",
    description: "Bleu électrique, grille 3D et ambiance studio.",
    theme: {
      couleur: "#22D3EE",
      fond: "#050a12",
      texte: "#eaf6ff",
      ambiance: "grille",
      intensite: 2,
      parallaxe: true,
      police: "grotesk",
    },
    fondBloc: "#0c1622",
  },
  {
    id: "violet",
    nom: "Violet néon",
    description: "Contrastes violet et magenta, très moderne.",
    theme: {
      couleur: "#A855F7",
      fond: "#0a0614",
      texte: "#f5f0ff",
      ambiance: "aurore",
      intensite: 2,
      parallaxe: true,
      police: "grotesk",
    },
    fondBloc: "#180f26",
  },
  {
    id: "or",
    nom: "Sable & or",
    description: "Chaleureux, profond, éclats dorés.",
    theme: {
      couleur: "#E4B363",
      fond: "#0b0805",
      texte: "#fbf2e2",
      ambiance: "nuit",
      intensite: 1,
      parallaxe: true,
      police: "editorial",
    },
    fondBloc: "#1a130c",
  },
  {
    id: "menthe",
    nom: "Menthe",
    description: "Vert lumineux sur nuit profonde, très frais.",
    theme: {
      couleur: "#34D399",
      fond: "#04110c",
      texte: "#ecfdf5",
      ambiance: "nuit",
      intensite: 1,
      parallaxe: true,
      police: "grotesk",
    },
    fondBloc: "#0a1a14",
  },
  {
    id: "braise",
    nom: "Rouge braise",
    description: "Rouge incandescent, contraste maximal.",
    theme: {
      couleur: "#F43F5E",
      fond: "#0d0507",
      texte: "#fff1f2",
      ambiance: "aurore",
      intensite: 2,
      parallaxe: true,
      police: "manrope",
    },
    fondBloc: "#1c0d12",
  },
]

/* Designs complets : palette, police, ambiance et modèles de sections.
   Les fonds restent sombres dans la base : le mode clair est dérivé
   automatiquement, ce qui garantit les deux modes pour chaque design. */
export const DESIGNS_VITRINE = [
  {
    id: "editorial-papier",
    nom: "Éditorial papier",
    description: "Magazine chaleureux : Playfair, filets fins et papier crème.",
    resume: "Clair · Playfair · Magazine",
    theme: {
      mode: "clair",
      couleur: "#B07A4E",
      fond: "#17110C",
      texte: "#FBF5EA",
      ambiance: "aurore",
      intensite: 1,
      parallaxe: false,
      police: "editorial",
      fondStyle: "degrade",
      sansCadre: true,
    },
    bloc: {
      fond: "#1E1711",
      couleur: "#B07A4E",
      texteCouleur: "#FBF5EA",
      typeFond: "transparent",
      transparence: 100,
      flou: 0,
      rayon: 0,
      ombre: 0,
      marge: 64,
    },
    modeles: {
      hero: "editorial",
      produits: "liste",
      chiffres: "bandeau",
      texte: "colonnes",
      avis: "citation",
      contact: "deux",
      defile: "classique",
    },
  },
  {
    id: "neo-brutaliste",
    nom: "Néo-brutaliste",
    description: "Angles nets, aplats francs et accent acide.",
    resume: "Clair · Space Grotesk · Brut",
    theme: {
      mode: "clair",
      couleur: "#D7F23F",
      fond: "#101010",
      texte: "#F7F4E8",
      ambiance: "grille",
      intensite: 1,
      parallaxe: false,
      police: "grotesk",
      fondStyle: "uni",
      sansCadre: true,
    },
    bloc: {
      fond: "#171717",
      couleur: "#D7F23F",
      texteCouleur: "#F7F4E8",
      typeFond: "solid",
      transparence: 100,
      flou: 0,
      rayon: 0,
      ombre: 0,
      marge: 26,
    },
    modeles: {
      hero: "minimal",
      produits: "grille",
      chiffres: "bandeau",
      texte: "citation",
      avis: "carte",
      contact: "bandeau",
      defile: "plein",
    },
  },
  {
    id: "nuit-champagne",
    nom: "Nuit champagne",
    description: "Noir profond, or discret et mise en page couture.",
    resume: "Sombre · Playfair · Luxe",
    theme: {
      mode: "sombre",
      couleur: "#D9B36C",
      fond: "#090806",
      texte: "#FAF3E4",
      ambiance: "nuit",
      intensite: 1,
      parallaxe: true,
      police: "editorial",
      fondStyle: "degrade",
      sansCadre: true,
    },
    bloc: {
      fond: "#17120B",
      couleur: "#D9B36C",
      texteCouleur: "#FAF3E4",
      typeFond: "transparent",
      transparence: 100,
      flou: 0,
      rayon: 0,
      ombre: 0,
      marge: 56,
    },
    modeles: {
      hero: "plein",
      produits: "editorial",
      chiffres: "xl",
      texte: "centre",
      avis: "citation",
      contact: "carte",
      defile: "classique",
    },
  },
  {
    id: "street-acid",
    nom: "Street acid",
    description: "Noir, vert fluo et sections qui défilent.",
    resume: "Sombre · Space Grotesk · Street",
    theme: {
      mode: "sombre",
      couleur: "#C6FF00",
      fond: "#050505",
      texte: "#F4F4EF",
      ambiance: "grille",
      intensite: 2,
      parallaxe: true,
      police: "grotesk",
      fondStyle: "degrade",
      sansCadre: true,
    },
    bloc: {
      fond: "#0E0E0E",
      couleur: "#C6FF00",
      texteCouleur: "#F4F4EF",
      typeFond: "solid",
      transparence: 100,
      flou: 0,
      rayon: 0,
      ombre: 0,
      marge: 28,
    },
    modeles: {
      hero: "scene",
      produits: "carrousel",
      chiffres: "bandeau",
      texte: "citation",
      avis: "carrousel",
      contact: "bandeau",
      defile: "plein",
    },
  },
  {
    id: "douceur-terracotta",
    nom: "Douceur terracotta",
    description: "Coins ronds, blush et ambiance cocon.",
    resume: "Clair · Manrope · Doux",
    theme: {
      mode: "clair",
      couleur: "#E89A86",
      fond: "#1A100D",
      texte: "#FBF2ED",
      ambiance: "aurore",
      intensite: 1,
      parallaxe: false,
      police: "manrope",
      fondStyle: "degrade",
      sansCadre: true,
    },
    bloc: {
      fond: "#241713",
      couleur: "#E89A86",
      texteCouleur: "#FBF2ED",
      typeFond: "solid",
      transparence: 100,
      flou: 0,
      rayon: 0,
      ombre: 0,
      marge: 38,
    },
    modeles: {
      hero: "scene",
      produits: "grille",
      chiffres: "cartes",
      texte: "centre",
      avis: "carte",
      contact: "carte",
      defile: "classique",
    },
  },
  {
    id: "ocean",
    nom: "Océan",
    description: "Bleu profond, dégradé marin et lignes nettes.",
    resume: "Sombre · Space Grotesk · Marin",
    theme: {
      mode: "sombre",
      couleur: "#2DD4BF",
      fond: "#03100F",
      texte: "#E6FFFA",
      ambiance: "aurore",
      intensite: 2,
      parallaxe: true,
      police: "grotesk",
      fondStyle: "degrade",
      sansCadre: true,
    },
    bloc: {
      fond: "#071C19",
      couleur: "#2DD4BF",
      texteCouleur: "#E6FFFA",
      typeFond: "transparent",
      transparence: 100,
      flou: 0,
      rayon: 0,
      ombre: 0,
      marge: 44,
    },
    modeles: {
      hero: "scene",
      produits: "liste",
      chiffres: "cartes",
      texte: "colonnes",
      avis: "carrousel",
      contact: "deux",
      defile: "classique",
    },
  },
  {
    id: "galerie-lin",
    nom: "Galerie lin",
    description: "Vitrine couture : produit vedette, Playfair et tons lin.",
    resume: "Clair · Playfair · Couture",
    theme: {
      mode: "clair",
      couleur: "#C7A98B",
      fond: "#171310",
      texte: "#F8F1E7",
      ambiance: "aurore",
      intensite: 1,
      parallaxe: false,
      police: "editorial",
      fondStyle: "degrade",
      sansCadre: true,
    },
    bloc: {
      fond: "#201A15",
      couleur: "#C7A98B",
      texteCouleur: "#F8F1E7",
      typeFond: "transparent",
      transparence: 100,
      flou: 0,
      rayon: 0,
      ombre: 0,
      marge: 52,
    },
    modeles: {
      hero: "galerie",
      produits: "editorial",
      chiffres: "xl",
      texte: "colonnes",
      avis: "citation",
      contact: "deux",
      defile: "classique",
    },
  },
  {
    id: "atelier-olive",
    nom: "Atelier olive",
    description: "Papier, olive et typographie éditoriale pour les indépendants.",
    resume: "Clair · Playfair · Atelier",
    theme: {
      mode: "clair",
      couleur: "#7C8B5B",
      fond: "#11130E",
      texte: "#F5F1E6",
      ambiance: "aurore",
      intensite: 1,
      parallaxe: false,
      police: "editorial",
      fondStyle: "uni",
      sansCadre: true,
    },
    bloc: {
      fond: "#1A1D14",
      couleur: "#A7B68A",
      texteCouleur: "#F5F1E6",
      typeFond: "transparent",
      transparence: 100,
      flou: 0,
      rayon: 0,
      ombre: 0,
      marge: 48,
    },
    modeles: {
      hero: "minimal",
      produits: "grille",
      chiffres: "cartes",
      texte: "citation",
      avis: "carte",
      contact: "bandeau",
      defile: "plein",
    },
  },
  {
    id: "marche-soleil",
    nom: "Marché soleil",
    description: "Épicerie fine : crème, terre cuite et chaleur du marché.",
    resume: "Clair · Manrope · Terroir",
    theme: {
      mode: "clair",
      couleur: "#C97B2E",
      fond: "#151008",
      texte: "#FFF8EC",
      ambiance: "nuit",
      intensite: 1,
      parallaxe: false,
      police: "manrope",
      fondStyle: "degrade",
      sansCadre: true,
    },
    bloc: {
      fond: "#21180D",
      couleur: "#E0A458",
      texteCouleur: "#FFF8EC",
      typeFond: "solid",
      transparence: 100,
      flou: 0,
      rayon: 0,
      ombre: 0,
      marge: 36,
    },
    modeles: {
      hero: "plein",
      produits: "liste",
      chiffres: "cartes",
      texte: "citation",
      avis: "carte",
      contact: "carte",
      defile: "classique",
    },
  },
  {
    id: "eclat-rose",
    nom: "Éclat rose",
    description: "Beauté douce : rose poudré, courbes et lumière.",
    resume: "Clair · Playfair · Douceur",
    theme: {
      mode: "clair",
      couleur: "#C46A7E",
      fond: "#160F12",
      texte: "#FFF5F6",
      ambiance: "aurore",
      intensite: 1,
      parallaxe: false,
      police: "editorial",
      fondStyle: "degrade",
      sansCadre: true,
    },
    bloc: {
      fond: "#211419",
      couleur: "#D98A9C",
      texteCouleur: "#FFF5F6",
      typeFond: "transparent",
      transparence: 100,
      flou: 0,
      rayon: 0,
      ombre: 0,
      marge: 44,
    },
    modeles: {
      hero: "editorial",
      produits: "carrousel",
      chiffres: "xl",
      texte: "colonnes",
      avis: "carrousel",
      contact: "carte",
      defile: "classique",
    },
  },
]

/* ------------------------------------------------------------------ */
/* MODÈLES DE SITES COMPLETS                                           */
/* ------------------------------------------------------------------ */

export const CATEGORIES_TEMPLATES = [
  {
    id: "vitrine",
    nom: "HC Vitrine",
    accroche: "Être trouvé, inspirer confiance.",
    description:
      "Pour les entreprises, indépendants et organisations qui ont besoin d'un site clair : prestations, réalisations, histoire et prise de contact.",
    fonctionnalites: [
      "Pages services et réalisations",
      "Chiffres personnalisés",
      "Devis et rendez-vous WhatsApp",
    ],
  },
  {
    id: "business",
    nom: "HC Business",
    accroche: "Montrer, vendre, encaisser.",
    description:
      "Pour les commerçants et petites entreprises qui veulent présenter un catalogue, recevoir des commandes et rassurer avant l'achat.",
    fonctionnalites: [
      "Catalogue et collections",
      "Commande WhatsApp",
      "Horaires, avis et FAQ",
    ],
  },
  {
    id: "ecommerce",
    nom: "HC E-commerce Pro",
    accroche: "Une boutique qui travaille pour vous.",
    description:
      "Pour les marques qui veulent une expérience commerciale plus complète : collections, fiches produits, filtres, réassurance et contenus éditoriaux.",
    fonctionnalites: [
      "Collections et filtres",
      "Fiches produits détaillées",
      "Lookbook, réassurance et FAQ",
    ],
  },
]

export const TEMPLATES_VITRINE = [
  {
    id: "atelier-signature",
    categorie: "vitrine",
    nom: "Atelier signature",
    badge: "Artisan & indépendant",
    description:
      "Un site éditorial et chaleureux pour un atelier, un artisan ou un studio. Les prestations, le portfolio et l'histoire sont au premier plan.",
    design: "editorial-papier",
    apercu: "editorial",
    pages: ["Accueil", "Services", "Réalisations", "À propos", "Contact"],
    fonctionnalites: [
      "Prestations avec tarifs",
      "Portfolio de réalisations",
      "Chiffres personnalisés",
      "Témoignages",
    ],
    sections: [
      {
        type: "hero",
        page: "accueil",
        modele: "editorial",
        surtitre: "Atelier indépendant",
        titre: "Le geste juste, la matière durable.",
        texte:
          "{{nom}} imagine des pièces sur mesure pour les particuliers et les professionnels. Chaque projet commence par une conversation.",
        bouton: "Découvrir les prestations",
      },
      {
        type: "atouts",
        page: "accueil",
        modele: "bandeau",
        titre: "Le travail de l'atelier",
        texte:
          "Fait main | Chaque pièce est réalisée dans l'atelier.\nSur mesure | Dimensions, matières et finitions à votre goût.\nLivraison soignée | Emballage protecteur et remise en main propre.",
      },
      {
        type: "services",
        page: "services",
        modele: "editorial",
        titre: "Ce que nous façonnons",
        texte:
          "Pièce sur mesure | Un meuble, un objet ou un élément décoratif pensé pour votre espace. | Sur devis\nSérie limitée | Une petite série numérotée, dessinée et fabriquée à l'atelier. | À partir de 75 000 XOF\nConseil & plan | Prise de mesures, choix des matières et plans de fabrication. | 25 000 XOF",
        bouton: "Demander un devis",
      },
      {
        type: "galerie",
        page: "realisations",
        modele: "mosaique",
        titre: "Réalisations récentes",
        texte: "",
      },
      {
        type: "chiffres",
        page: "apropos",
        modele: "xl",
        titre: "L'atelier en chiffres",
        texte:
          "12 | années de pratique\n240 | pièces réalisées\n98 | % de clients satisfaits",
      },
      {
        type: "texte",
        page: "apropos",
        modele: "colonnes",
        titre: "Une matière, une rencontre",
        texte:
          "Tout commence par une matière et une envie. {{nom}} travaille avec des fournisseurs locaux, privilégie les finitions durables et garde chaque étape visible. Le résultat n'est pas un objet de série : c'est une pièce qui raconte votre lieu, votre usage et votre goût.",
      },
      {
        type: "avis",
        page: "accueil",
        modele: "citation",
        titre: "Ils ont fait appel à l'atelier",
        texte:
          "Un travail d'écoute rare. La pièce est encore plus juste que ce que j'avais imaginé. — Aïssatou D.",
      },
      {
        type: "contact",
        page: "contact",
        modele: "deux",
        titre: "Parlons de votre projet",
        texte:
          "Décrivez-nous votre idée, vos dimensions et votre budget. Nous revenons vers vous avec une proposition claire.",
        bouton: "Écrire sur WhatsApp",
      },
    ],
  },
  {
    id: "cabinet-clair",
    categorie: "vitrine",
    nom: "Cabinet clair",
    badge: "Conseil & services",
    description:
      "Un site de conseil structuré et rassurant : méthode, offres, références et prise de rendez-vous. Idéal pour un cabinet, une agence ou une organisation.",
    design: "atelier-olive",
    apercu: "minimal",
    pages: ["Accueil", "Services", "À propos", "FAQ", "Contact"],
    fonctionnalites: [
      "Offres de conseil",
      "Méthode en 3 étapes",
      "FAQ de qualification",
      "Prise de rendez-vous",
    ],
    sections: [
      {
        type: "hero",
        page: "accueil",
        modele: "editorial",
        surtitre: "Conseil & stratégie",
        titre: "Clarifier. Décider. Avancer.",
        texte:
          "{{nom}} accompagne les entreprises et les organisations qui veulent prendre de bonnes décisions, avec une méthode simple et des livrables utiles.",
        bouton: "Voir les accompagnements",
      },
      {
        type: "atouts",
        page: "accueil",
        modele: "cartes",
        titre: "Une méthode en trois temps",
        texte:
          "Diagnostic | Nous regardons la situation réelle, sans jargon.\nPlan d'action | Nous priorisons les décisions et les prochaines étapes.\nSuivi | Nous restons présents pendant la mise en œuvre.",
      },
      {
        type: "services",
        page: "services",
        modele: "liste",
        titre: "Nos accompagnements",
        texte:
          "Diagnostic express | Un regard extérieur sur votre organisation, votre offre ou votre communication. | Sur devis\nStratégie & plan d'action | Un cap clair, des priorités et un calendrier réaliste. | Sur devis\nAccompagnement mensuel | Un suivi régulier pour ajuster et tenir le cap. | À partir de 150 000 XOF / mois",
        bouton: "Prendre rendez-vous",
      },
      {
        type: "chiffres",
        page: "accueil",
        modele: "bandeau",
        titre: "Quelques repères",
        texte:
          "15 | années d'expérience\n40 | missions menées\n98 | % de recommandations",
      },
      {
        type: "texte",
        page: "apropos",
        modele: "colonnes",
        titre: "Une méthode simple",
        texte:
          "Pas de rapport de 80 pages qui finit dans un tiroir. {{nom}} travaille avec des formats courts, des ateliers concrets et des décisions partagées. L'objectif est que votre équipe puisse avancer seule après la mission.",
      },
      {
        type: "faq",
        page: "faq",
        modele: "deux",
        titre: "Questions fréquentes",
        texte:
          "Comment se passe un premier échange ? | Une visio ou un appel de 30 minutes pour comprendre votre besoin. C'est gratuit et sans engagement.\nQuels sont vos délais ? | Un diagnostic prend généralement 2 à 3 semaines. Le planning est confirmé après le premier échange.\nTravaillez-vous à distance ? | Oui, nous accompagnons des équipes à Dakar et dans les régions, en présentiel ou en visio.\nComment se règle la prestation ? | Un devis est établi avant le démarrage. Le paiement se fait par virement ou mobile money, selon l'échéancier.",
      },
      {
        type: "avis",
        page: "apropos",
        modele: "carrousel",
        titre: "Ce que disent les clients",
        texte:
          "Un regard extérieur très utile, sans détour. Nous avons gagné des semaines de travail. — Moussa N.\nUne écoute réelle et des recommandations applicables dès le lendemain. — Fatou S.\nLa méthode nous a permis de prioriser au lieu de tout changer. — Cheikh D.",
      },
      {
        type: "contact",
        page: "contact",
        modele: "carte",
        titre: "Prenons rendez-vous",
        texte:
          "Un projet, une décision à prendre, une équipe à aligner ? Écrivez-nous avec quelques lignes de contexte.",
        bouton: "Demander un rendez-vous",
      },
    ],
  },
  {
    id: "maison-lumiere",
    categorie: "vitrine",
    nom: "Maison Lumière",
    badge: "Hôtellerie & événements",
    description:
      "Un site immersif et haut de gamme pour une maison d'hôtes, un restaurant ou un lieu d'événements. Photos, atmosphère et réservation.",
    design: "nuit-champagne",
    apercu: "plein",
    pages: ["Accueil", "Services", "Réalisations", "À propos", "Contact"],
    fonctionnalites: [
      "Bannière immersive",
      "Prestations et tarifs",
      "Galerie de lieux",
      "Réservation WhatsApp",
    ],
    sections: [
      {
        type: "hero",
        page: "accueil",
        modele: "plein",
        surtitre: "Maison d'hôtes & événements",
        titre: "Une maison, une parenthèse.",
        texte:
          "{{nom}} ouvre ses portes pour un séjour, un dîner ou une célébration. Un lieu calme, une table soignée et une équipe qui prend le temps.",
        bouton: "Découvrir la maison",
      },
      {
        type: "atouts",
        page: "accueil",
        modele: "bandeau",
        titre: "L'esprit de la maison",
        texte:
          "Accueil personnalisé | Une équipe disponible, discrète et attentionnée.\nEspaces privatisables | Salons, terrasse et jardin pour vos événements.\nSur réservation | Chaque séjour est préparé selon vos envies.",
      },
      {
        type: "services",
        page: "services",
        modele: "cartes",
        titre: "Séjourner, dîner, célébrer",
        texte:
          "Séjour | Chambres climatisées, petit-déjeuner maison et accès au jardin. | À partir de 45 000 XOF / nuit\nÉvénement | Un espace privatisable pour vos réceptions et séminaires. | Sur devis\nTable d'hôtes | Une cuisine de saison, servie à la table de la maison. | 15 000 XOF / personne",
        bouton: "Réserver",
      },
      {
        type: "galerie",
        page: "realisations",
        modele: "bande",
        titre: "La maison en images",
        texte: "",
      },
      {
        type: "chiffres",
        page: "apropos",
        modele: "xl",
        titre: "La maison en quelques mots",
        texte:
          "8 | chambres\n120 | convives\n4,9/5 | note des voyageurs",
      },
      {
        type: "avis",
        page: "accueil",
        modele: "citation",
        titre: "Ils ont dormi, dîné, célébré",
        texte:
          "Un accueil rare, une table généreuse et un jardin qui invite au calme. Nous reviendrons. — Mariama & Julien",
      },
      {
        type: "contact",
        page: "contact",
        modele: "bandeau",
        titre: "Réserver un séjour",
        texte:
          "Dites-nous vos dates, le nombre de personnes et l'occasion. Nous vous répondons avec les disponibilités.",
        bouton: "Écrire à la maison",
      },
    ],
  },
  {
    id: "comptoir-quartier",
    categorie: "business",
    nom: "Comptoir de quartier",
    badge: "Commerce local",
    description:
      "Un site de proximité chaleureux : rayons, produits du jour, horaires et commande WhatsApp. Parfait pour une épicerie, une boulangerie ou un concept store.",
    design: "douceur-terracotta",
    apercu: "scene",
    pages: ["Accueil", "Boutique", "À propos", "FAQ", "Contact"],
    fonctionnalites: [
      "Catalogue du jour",
      "Collections par rayon",
      "Horaires d'ouverture",
      "Commande WhatsApp",
    ],
    sections: [
      {
        type: "hero",
        page: "accueil",
        modele: "scene",
        surtitre: "Épicerie & produits frais",
        titre: "Le comptoir du quartier.",
        texte:
          "{{nom}} sélectionne des produits frais, locaux et utiles. Passez au comptoir ou commandez sur WhatsApp, on prépare votre panier.",
        bouton: "Voir la sélection",
      },
      {
        type: "defile",
        page: "accueil",
        modele: "classique",
        titre: "Bandeau",
        texte:
          "Nouveautés chaque semaine\nCommande WhatsApp\nRetrait en boutique\nLivraison à Dakar",
      },
      {
        type: "atouts",
        page: "accueil",
        modele: "cartes",
        titre: "Simple comme un message",
        texte:
          "Commande simple | Un message WhatsApp suffit, on confirme la disponibilité.\nRetrait rapide | Votre panier est prêt au comptoir en 2 heures.\nProduits frais | Une sélection courte, renouvelée chaque semaine.",
      },
      {
        type: "collections",
        page: "accueil",
        modele: "tuiles",
        titre: "Nos rayons",
        texte:
          "Parcourez les rayons du comptoir. Chaque collection ouvre le catalogue filtré.",
      },
      {
        type: "produits",
        page: "boutique",
        modele: "grille",
        titre: "La sélection du jour",
        texte:
          "Les produits disponibles maintenant. Les quantités sont mises à jour depuis le back-office.",
      },
      {
        type: "horaires",
        page: "contact",
        modele: "table",
        titre: "Horaires d'ouverture",
        texte:
          "Lundi – Vendredi | 08:00 – 20:00\nSamedi | 08:00 – 21:00\nDimanche | 09:00 – 13:00",
      },
      {
        type: "avis",
        page: "accueil",
        modele: "carte",
        titre: "Le mot du quartier",
        texte:
          "On y trouve toujours ce qu'il faut, et l'accueil est vraiment sympa. — Awa S.\nLa commande WhatsApp est prête en deux heures, parfait pour le retour du travail. — Ibrahima D.",
      },
      {
        type: "faq",
        page: "faq",
        modele: "liste",
        titre: "Questions fréquentes",
        texte:
          "Comment passer commande ? | Ajoutez vos produits au panier ou envoyez-nous un message WhatsApp. Nous confirmons la disponibilité avant la préparation.\nPuis-je retirer sur place ? | Oui, le retrait au comptoir est gratuit. Votre panier est préparé sous 2 heures.\nLivrez-vous en dehors de Dakar ? | Oui, nous expédions dans les régions via nos partenaires. Le délai et le tarif sont confirmés sur WhatsApp.\nPuis-je payer à la livraison ? | Oui, à Dakar. Pour les régions, nous convenons du mode de paiement ensemble.",
      },
      {
        type: "texte",
        page: "apropos",
        modele: "centre",
        titre: "Derrière le comptoir",
        texte:
          "{{nom}} est né d'une envie simple : rendre les bons produits accessibles au quotidien. Nous travaillons avec des producteurs et des fournisseurs de confiance, en gardant une sélection courte et lisible.",
      },
      {
        type: "contact",
        page: "contact",
        modele: "deux",
        titre: "Une question ?",
        texte:
          "Un produit, une commande, une livraison ? Écrivez-nous, nous répondons pendant les heures d'ouverture.",
        bouton: "Écrire sur WhatsApp",
      },
    ],
  },
  {
    id: "concept-store",
    categorie: "business",
    nom: "Concept store",
    badge: "Mode & lifestyle",
    description:
      "Un site au caractère affirmé pour une marque, un drop ou une boutique lifestyle. Typographie franche, lookbook et catalogue carrousel.",
    design: "neo-brutaliste",
    apercu: "minimal",
    pages: ["Accueil", "Boutique", "Réalisations", "À propos", "FAQ", "Contact"],
    fonctionnalites: [
      "Catalogue carrousel",
      "Lookbook",
      "Collections par univers",
      "FAQ d'achat",
    ],
    sections: [
      {
        type: "hero",
        page: "accueil",
        modele: "minimal",
        surtitre: "Concept store",
        titre: "Des pièces qui ne passent pas inaperçues.",
        texte:
          "{{nom}} rassemble une sélection courte de vêtements, d'accessoires et d'objets. Des pièces choisies pour leur matière, leur coupe et leur caractère.",
        bouton: "Voir le drop",
      },
      {
        type: "defile",
        page: "accueil",
        modele: "plein",
        titre: "Bandeau",
        texte:
          "DROP 04 · PIÈCES LIMITÉES · COMMANDE WHATSAPP · ÉCHANGES 7 JOURS",
      },
      {
        type: "collections",
        page: "accueil",
        modele: "tuiles",
        titre: "Par univers",
        texte:
          "Trois façons d'entrer dans la sélection. Chaque univers ouvre le catalogue filtré.",
      },
      {
        type: "produits",
        page: "boutique",
        modele: "carrousel",
        titre: "Le drop en cours",
        texte:
          "Les pièces disponibles maintenant. Fais défiler la sélection, puis commande directement sur WhatsApp.",
      },
      {
        type: "galerie",
        page: "realisations",
        modele: "mosaique",
        titre: "Lookbook",
        texte: "",
      },
      {
        type: "atouts",
        page: "accueil",
        modele: "bandeau",
        titre: "Avant de commander",
        texte:
          "Pièces limitées | Chaque drop est produit en petite quantité.\nCommande WhatsApp | Un échange direct pour la taille et la disponibilité.\nÉchanges 7 jours | Une pièce qui ne va pas ? On trouve une solution.",
      },
      {
        type: "avis",
        page: "apropos",
        modele: "carrousel",
        titre: "Ils portent le drop",
        texte:
          "La coupe est parfaite et la matière est vraiment belle. — Ndeye F.\nCommande simple, réponse rapide, colis soigné. — Karim S.\nEnfin une sélection qui sort des sentiers battus. — Amina T.",
      },
      {
        type: "faq",
        page: "faq",
        modele: "deux",
        titre: "Questions fréquentes",
        texte:
          "Comment choisir ma taille ? | Chaque fiche produit indique les mesures. En cas de doute, écris-nous sur WhatsApp avec ta taille habituelle.\nLes pièces sont-elles limitées ? | Oui, les drops sont produits en petite quantité. Une fois épuisée, une pièce peut ne pas revenir.\nPuis-je échanger un article ? | Oui, sous 7 jours, si l'article est dans son état d'origine.\nQuels sont les délais de livraison ? | Dakar sous 24 à 48 h, régions sous 3 à 5 jours.",
      },
      {
        type: "texte",
        page: "apropos",
        modele: "citation",
        titre: "L'esprit du lieu",
        texte:
          "Un concept store, c'est une manière de regarder les objets : moins, mais mieux. {{nom}} défend une sélection qui dure, des matières qui se patinent et des pièces qui racontent quelque chose.",
      },
      {
        type: "contact",
        page: "contact",
        modele: "bandeau",
        titre: "Une pièce vous plaît ?",
        texte:
          "Envoie-nous une capture ou le nom de la pièce. On te confirme la taille, le prix et la livraison.",
        bouton: "Commander sur WhatsApp",
      },
    ],
  },
  {
    id: "terroir-table",
    categorie: "business",
    nom: "Terroir & table",
    badge: "Épicerie fine",
    description:
      "Un site gourmand et solaire pour les produits du terroir. Le panier de la semaine, l'origine des produits et la commande directe.",
    design: "marche-soleil",
    apercu: "galerie",
    pages: ["Accueil", "Boutique", "À propos", "FAQ", "Contact"],
    fonctionnalites: [
      "Panier de la semaine",
      "Origines racontées",
      "Livraison Dakar",
      "Commande WhatsApp",
    ],
    sections: [
      {
        type: "hero",
        page: "accueil",
        modele: "galerie",
        surtitre: "Épicerie fine",
        titre: "Le goût du terroir, directement chez vous.",
        texte:
          "{{nom}} sélectionne des produits de saison auprès de producteurs locaux. Des paniers simples, généreux et traçables.",
        bouton: "Composer mon panier",
      },
      {
        type: "defile",
        page: "accueil",
        modele: "classique",
        titre: "Bandeau",
        texte:
          "Produits du terroir\nLivraison Dakar\nPaiement à la livraison\nCommande WhatsApp",
      },
      {
        type: "produits",
        page: "boutique",
        modele: "editorial",
        titre: "Le panier de la semaine",
        texte:
          "Une sélection de saison, disponible en quantité limitée. Les produits sont préparés après confirmation de votre commande.",
      },
      {
        type: "atouts",
        page: "accueil",
        modele: "cartes",
        titre: "Du champ à votre table",
        texte:
          "Origines tracées | Nous connaissons les producteurs et les parcelles.\nFraîcheur | Les paniers sont préparés après votre commande.\nLivraison | Dakar et régions, avec un créneau confirmé sur WhatsApp.",
      },
      {
        type: "texte",
        page: "apropos",
        modele: "colonnes",
        titre: "Le goût des choses vraies",
        texte:
          "{{nom}} travaille avec des producteurs de la région. Nous privilégions les variétés locales, les récoltes de saison et les emballages simples. L'idée n'est pas de tout vendre, mais de bien choisir ce qui arrive sur votre table.",
      },
      {
        type: "galerie",
        page: "apropos",
        modele: "bande",
        titre: "Dans les paniers",
        texte: "",
      },
      {
        type: "avis",
        page: "accueil",
        modele: "citation",
        titre: "Un panier qui se remarque",
        texte:
          "Des produits frais, bien emballés, avec une vraie différence de goût. La livraison a été ponctuelle. — Coumba N.",
      },
      {
        type: "faq",
        page: "faq",
        modele: "liste",
        titre: "Questions fréquentes",
        texte:
          "Comment composer un panier ? | Choisis tes produits dans la boutique, puis envoie ta commande sur WhatsApp. Nous confirmons la disponibilité et le total.\nLes produits sont-ils de saison ? | Oui, la sélection suit les récoltes. Certains produits peuvent donc manquer selon la période.\nQuels sont les délais ? | Le panier est préparé sous 24 h. La livraison à Dakar est proposée le jour suivant.\nPuis-je payer à la livraison ? | Oui, à Dakar. Pour les régions, nous convenons du mode de paiement avant l'expédition.",
      },
      {
        type: "contact",
        page: "contact",
        modele: "deux",
        titre: "Commandez votre panier",
        texte:
          "Une envie, un régime, un budget ? Dites-nous ce que vous cherchez, nous composons une proposition.",
        bouton: "Écrire sur WhatsApp",
      },
    ],
  },
  {
    id: "maison-couture",
    categorie: "ecommerce",
    nom: "Maison couture",
    badge: "Mode & luxe",
    description:
      "Une boutique en ligne couture : produit vedette, collections, lookbook et fiches détaillées. L'expérience d'une maison, sans compromis.",
    design: "galerie-lin",
    apercu: "galerie",
    pages: ["Accueil", "Boutique", "Réalisations", "À propos", "FAQ", "Contact"],
    fonctionnalites: [
      "Produit vedette interactif",
      "Collections et filtres",
      "Lookbook",
      "FAQ tailles & livraison",
    ],
    sections: [
      {
        type: "hero",
        page: "accueil",
        modele: "galerie",
        surtitre: "Maison de couture",
        titre: "La pièce qui change la silhouette.",
        texte:
          "{{nom}} dessine des pièces en petite série, pensées pour durer. Des lignes nettes, des matières choisies et un accompagnement personnel.",
        bouton: "Voir la pièce",
      },
      {
        type: "collections",
        page: "accueil",
        modele: "tuiles",
        titre: "Les collections",
        texte:
          "Chaque collection raconte une saison, une matière, une manière de porter. Ouvre un univers pour voir les pièces disponibles.",
      },
      {
        type: "atouts",
        page: "accueil",
        modele: "bandeau",
        titre: "L'expérience maison",
        texte:
          "Pièces limitées | Des séries courtes, numérotées et suivies.\nLivraison offerte dès 50 000 XOF | Dakar et régions, avec suivi.\nÉchanges 7 jours | Une pièce qui ne va pas ? On trouve une solution.",
      },
      {
        type: "produits",
        page: "boutique",
        modele: "editorial",
        titre: "La sélection",
        texte:
          "Les pièces disponibles maintenant. Chaque fiche détaille les matières, les mesures et les conseils de taille.",
      },
      {
        type: "galerie",
        page: "realisations",
        modele: "mosaique",
        titre: "Lookbook",
        texte: "",
      },
      {
        type: "avis",
        page: "accueil",
        modele: "citation",
        titre: "Portée et approuvée",
        texte:
          "Une coupe impeccable et un accompagnement très attentionné. La pièce est encore plus belle en vrai. — Awa T.",
      },
      {
        type: "faq",
        page: "faq",
        modele: "liste",
        titre: "Questions fréquentes",
        texte:
          "Comment choisir ma taille ? | Chaque fiche indique les mesures à plat. Si tu hésites entre deux tailles, écris-nous : nous te conseillons selon la coupe.\nLes pièces sont-elles disponibles en plusieurs exemplaires ? | Les collections sont produites en petite série. Une pièce peut ne pas être réassortie.\nPuis-je échanger une pièce ? | Oui, sous 7 jours, dans son état d'origine, avec l'emballage.\nQuels sont les délais ? | Dakar sous 24 à 48 h, régions sous 3 à 5 jours. La livraison est offerte dès 50 000 XOF.",
      },
      {
        type: "texte",
        page: "apropos",
        modele: "colonnes",
        titre: "L'atelier",
        texte:
          "{{nom}} travaille avec des ateliers partenaires à Dakar. Chaque modèle est prototypé, porté, ajusté, puis produit en petite série. Nous privilégions les matières naturelles et les finitions qui vieillissent bien.",
      },
      {
        type: "contact",
        page: "contact",
        modele: "deux",
        titre: "Un conseil, une taille ?",
        texte:
          "Envoie-nous tes mesures ou la pièce qui t'intéresse. Nous te répondons avec une recommandation personnelle.",
        bouton: "Parler à la maison",
      },
    ],
  },
  {
    id: "tech-lab",
    categorie: "ecommerce",
    nom: "Tech Lab",
    badge: "High-tech",
    description:
      "Une boutique tech sombre et précise : catalogue liste, garanties, support et fiches techniques. Pour vendre des produits qui doivent rassurer.",
    design: "street-acid",
    apercu: "scene",
    pages: ["Accueil", "Boutique", "À propos", "FAQ", "Contact"],
    fonctionnalites: [
      "Catalogue liste",
      "Garantie et support",
      "Univers produits",
      "FAQ technique",
    ],
    sections: [
      {
        type: "hero",
        page: "accueil",
        modele: "scene",
        surtitre: "Tech lab",
        titre: "La tech qui tient ses promesses.",
        texte:
          "{{nom}} sélectionne des appareils testés, garantis et réellement utiles. Pas de fiche marketing : des produits qui font le travail.",
        bouton: "Explorer le catalogue",
      },
      {
        type: "defile",
        page: "accueil",
        modele: "plein",
        titre: "Bandeau",
        texte:
          "GARANTIE 12 MOIS · PAIEMENT À LA LIVRAISON · SUPPORT 7J/7",
      },
      {
        type: "collections",
        page: "accueil",
        modele: "tuiles",
        titre: "Nos univers",
        texte:
          "Audio, mobilité, maison connectée : entre par usage plutôt que par marque.",
      },
      {
        type: "produits",
        page: "boutique",
        modele: "liste",
        titre: "Le catalogue",
        texte:
          "Les références disponibles, avec prix, stock et commande directe. Un doute ? Le support répond sur WhatsApp.",
      },
      {
        type: "atouts",
        page: "accueil",
        modele: "cartes",
        titre: "Acheter sans se tromper",
        texte:
          "Produits testés | Chaque référence est vérifiée avant mise en ligne.\nGarantie 12 mois | Un échange ou une réparation, selon le cas.\nSupport 7j/7 | Une question avant ou après l'achat ? On répond.",
      },
      {
        type: "chiffres",
        page: "apropos",
        modele: "bandeau",
        titre: "Le lab en chiffres",
        texte:
          "12 | mois de garantie\n48 | h d'expédition\n7j/7 | support client",
      },
      {
        type: "avis",
        page: "accueil",
        modele: "carrousel",
        titre: "Ils ont testé",
        texte:
          "Produit conforme, livraison rapide et vraie garantie. — Abdoulaye G.\nLe support m'a aidé à choisir sans me pousser vers le plus cher. — Marième F.\nEmballage soigné, tout fonctionne parfaitement. — Ousmane S.",
      },
      {
        type: "faq",
        page: "faq",
        modele: "deux",
        titre: "Questions techniques",
        texte:
          "Les produits sont-ils neufs ? | Oui, tous nos produits sont neufs et sous garantie constructeur ou boutique.\nComment fonctionne la garantie ? | Douze mois sur les défauts de fabrication. Contacte le support avec ta commande et une description du problème.\nPuis-je payer à la livraison ? | Oui, à Dakar. Pour les régions, un acompte peut être demandé.\nProposez-vous l'installation ? | Oui, pour certains produits, sur Dakar. Le tarif est confirmé avant l'intervention.",
      },
      {
        type: "contact",
        page: "contact",
        modele: "bandeau",
        titre: "Un doute sur un modèle ?",
        texte:
          "Décris-nous ton usage et ton budget. Nous te proposons deux ou trois options, sans jargon.",
        bouton: "Contacter le support",
      },
    ],
  },
  {
    id: "beaute-rituel",
    categorie: "ecommerce",
    nom: "Beauté rituel",
    badge: "Soin & beauté",
    description:
      "Une boutique beauté douce et lumineuse : rituels, essentiels, conseils et réassurance. Une expérience calme, même en ligne.",
    design: "eclat-rose",
    apercu: "editorial",
    pages: ["Accueil", "Boutique", "À propos", "FAQ", "Contact"],
    fonctionnalites: [
      "Rituels par besoin",
      "Catalogue carrousel",
      "Conseil personnalisé",
      "FAQ produits",
    ],
    sections: [
      {
        type: "hero",
        page: "accueil",
        modele: "editorial",
        surtitre: "Soin & beauté",
        titre: "Le rituel qui vous ressemble.",
        texte:
          "{{nom}} compose des soins simples et sensoriels, pour le visage, le corps et les cheveux. Des formules douces, une routine qui tient dans le temps.",
        bouton: "Découvrir les rituels",
      },
      {
        type: "atouts",
        page: "accueil",
        modele: "bandeau",
        titre: "Le soin, autrement",
        texte:
          "Formules douces | Des textures agréables, pensées pour les peaux sensibles.\nConseil personnalisé | Un diagnostic simple sur WhatsApp avant d'acheter.\nLivraison soignée | Chaque commande est emballée avec attention.",
      },
      {
        type: "collections",
        page: "accueil",
        modele: "tuiles",
        titre: "Les rituels",
        texte:
          "Un besoin, une routine. Chaque rituel rassemble les essentiels pour le visage, le corps ou les cheveux.",
      },
      {
        type: "produits",
        page: "boutique",
        modele: "carrousel",
        titre: "Les essentiels",
        texte:
          "Les produits disponibles maintenant. Prends le temps de lire la fiche, puis écris-nous si tu hésites.",
      },
      {
        type: "texte",
        page: "apropos",
        modele: "colonnes",
        titre: "La beauté, sans détour",
        texte:
          "{{nom}} est né d'une conviction : une routine efficace n'a pas besoin d'être compliquée. Nous sélectionnons des formules courtes, des textures agréables et des gestes simples, pour que le soin reste un plaisir.",
      },
      {
        type: "avis",
        page: "accueil",
        modele: "carrousel",
        titre: "Elles ont adopté le rituel",
        texte:
          "Ma peau est plus confortable et la routine est devenue un vrai moment pour moi. — Ndèye A.\nLe conseil WhatsApp m'a évité d'acheter trois produits inutiles. — Sokhna F.\nLes textures sont délicieuses et l'emballage est magnifique. — Aïda S.",
      },
      {
        type: "faq",
        page: "faq",
        modele: "liste",
        titre: "Questions fréquentes",
        texte:
          "Comment choisir mon rituel ? | Décris ton type de peau et ton besoin sur WhatsApp. Nous te proposons une routine courte, adaptée à ton budget.\nLes produits conviennent-ils aux peaux sensibles ? | Nos formules sont pensées pour être douces. En cas d'allergie connue, vérifie la liste des ingrédients ou demande-nous conseil.\nQuels sont les délais ? | Dakar sous 24 à 48 h, régions sous 3 à 5 jours.\nPuis-je retourner un produit ? | Les produits scellés peuvent être retournés sous 7 jours. Les produits ouverts ne sont pas repris, pour des raisons d'hygiène.",
      },
      {
        type: "contact",
        page: "contact",
        modele: "carte",
        titre: "Un conseil personnalisé ?",
        texte:
          "Parle-nous de ta peau, de tes habitudes et de ce que tu cherches. On construit une routine simple ensemble.",
        bouton: "Demander un conseil",
      },
    ],
  },
]

/* Construit une configuration complète à partir d'un modèle. Les textes
   utilisent {{nom}} et {{description}} pour rester personnalisés à la
   boutique, sans stocker de données propres au client dans le catalogue. */
export function configDepuisTemplate(modele, boutique, enteteActuel = {}) {
  if (!modele) return null

  const design =
    DESIGNS_VITRINE.find((element) => element.id === modele.design) ||
    DESIGNS_VITRINE[0]
  const nom = String(boutique?.nom || "").trim() || "Votre maison"
  const description =
    String(boutique?.description || "").trim() ||
    "Une sélection pensée avec soin, à découvrir et à commander simplement."

  function personnaliser(valeur) {
    if (typeof valeur !== "string") return valeur
    return valeur
      .replaceAll("{{nom}}", nom)
      .replaceAll("{{description}}", description)
  }

  const blocs = modele.sections.map((section, index) => {
    const { style = {}, ...contenu } = section
    const defauts = NOUVEAU_BLOC[section.type] || {}
    const modeleSection =
      contenu.modele ||
      design.modeles?.[section.type] ||
      modeleParDefaut(section.type)

    return {
      id: `${modele.id}-${section.type}-${index + 1}`,
      type: section.type,
      ...defauts,
      ...design.bloc,
      ...style,
      ...contenu,
      modele: modeleSection,
      titre: personnaliser(contenu.titre ?? defauts.titre ?? ""),
      texte: personnaliser(contenu.texte ?? defauts.texte ?? ""),
      surtitre: personnaliser(contenu.surtitre ?? defauts.surtitre ?? ""),
      bouton: personnaliser(contenu.bouton ?? defauts.bouton ?? ""),
    }
  })

  return {
    version: 3,
    template: modele.id,
    theme: { ...THEME_DEFAUT, ...design.theme, ...(modele.theme || {}) },
    entete: {
      titre: enteteActuel.titre || nom,
      slogan:
        personnaliser(modele.slogan) ||
        String(enteteActuel.slogan || "").trim() ||
        description,
      bouton:
        personnaliser(modele.bouton) ||
        enteteActuel.bouton ||
        "Découvrir la boutique",
    },
    blocs,
  }
}

export function nomBloc(type) {
  return BLOCS_VITRINE.find((bloc) => bloc.id === type)?.nom ?? "Section"
}

export function modelesDe(type) {
  return MODELES_VITRINE[type] ?? []
}

export function nomModele(type, modele) {
  return modelesDe(type).find((element) => element.id === modele)?.nom ?? "Modèle"
}

export function modeleParDefaut(type) {
  return modelesDe(type)[0]?.id ?? "classique"
}

function hexVersRgb(hex) {
  const propre = String(hex || "").replace("#", "").trim()
  const complet =
    propre.length === 3
      ? propre
          .split("")
          .map((caractere) => caractere + caractere)
          .join("")
      : propre

  if (!/^[0-9a-f]{6}$/i.test(complet)) return null

  const nombreHex = Number.parseInt(complet, 16)
  return [(nombreHex >> 16) & 255, (nombreHex >> 8) & 255, nombreHex & 255]
}

export function couleurAvecAlpha(hex, alpha) {
  const rgb = hexVersRgb(hex)
  if (!rgb) return `rgba(216, 27, 96, ${alpha})`
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`
}

/* Mélange deux couleurs hexadécimales. `poidsB` est la part de la seconde
   couleur (0 = A, 1 = B). Sert à dériver une palette claire cohérente avec
   la couleur d'accent et le fond choisis par la boutique. */
export function melangerCouleurs(hexA, hexB, poidsB = 0.5) {
  const a = hexVersRgb(hexA)
  const b = hexVersRgb(hexB)
  if (!a || !b) return hexA || hexB || "#000000"

  const poids = Math.min(1, Math.max(0, Number(poidsB) || 0))
  const melange = a.map((valeur, index) =>
    Math.round(valeur * (1 - poids) + b[index] * poids)
  )
  return `#${melange
    .map((valeur) => valeur.toString(16).padStart(2, "0"))
    .join("")}`
}

/* Renvoie une couleur de texte lisible (blanc ou encre) sur un fond accent. */
export function contrasteSurCouleur(hex) {
  const rgb = hexVersRgb(hex)
  if (!rgb) return "#ffffff"

  const [r, g, b] = rgb.map((valeur) => {
    const canal = valeur / 255
    return canal <= 0.03928
      ? canal / 12.92
      : ((canal + 0.055) / 1.055) ** 2.4
  })
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return luminance > 0.4 ? "#1a1218" : "#ffffff"
}

/* Palette effective de la vitrine selon le mode choisi par le visiteur. */
export function paletteVitrine(theme = THEME_DEFAUT, mode = "sombre") {
  const accent = theme?.couleur || THEME_DEFAUT.couleur
  const fond = theme?.fond || THEME_DEFAUT.fond
  const texte = theme?.texte || THEME_DEFAUT.texte

  if (mode !== "clair") {
    return {
      fond,
      texte,
      surAccent: contrasteSurCouleur(accent),
      accentTexte: accent,
    }
  }

  return {
    fond: melangerCouleurs(fond, "#ffffff", 0.94),
    texte: melangerCouleurs(accent, "#151119", 0.82),
    surAccent: contrasteSurCouleur(accent),
    accentTexte: melangerCouleurs(accent, "#151119", 0.55),
  }
}

export function fondPageVitrine(
  theme = THEME_DEFAUT,
  mode = "sombre",
  palette = paletteVitrine(theme, mode)
) {
  const base = palette?.fond || theme?.fond || THEME_DEFAUT.fond
  const accent = theme?.couleur || THEME_DEFAUT.couleur
  const clair = mode === "clair"
  const style = theme?.fondStyle || "uni"
  const fond = { backgroundColor: base }

  if (style === "degrade") {
    fond.backgroundImage = clair
      ? `radial-gradient(circle at 12% 8%, ${couleurAvecAlpha(accent, 0.16)}, transparent 44%), radial-gradient(circle at 88% 22%, ${couleurAvecAlpha(accent, 0.09)}, transparent 38%), linear-gradient(160deg, ${base}, ${melangerCouleurs(base, accent, 0.05)})`
      : `radial-gradient(circle at 12% 8%, ${couleurAvecAlpha(accent, 0.3)}, transparent 46%), radial-gradient(circle at 88% 22%, ${couleurAvecAlpha(accent, 0.13)}, transparent 38%), linear-gradient(160deg, ${base}, #050508)`
    return fond
  }

  if (style === "photo" && theme?.fondImage) {
    const voile =
      Math.min(92, Math.max(0, Number(theme.fondVoile) || 0)) / 100
    const couche = clair
      ? `rgba(255, 255, 255, ${voile})`
      : `rgba(4, 4, 8, ${voile})`
    const image = String(theme.fondImage).replace(/"/g, "%22")
    fond.backgroundImage = `linear-gradient(${couche}, ${couche}), url("${image}")`
    fond.backgroundSize = "cover"
    fond.backgroundPosition = "center"
    fond.backgroundRepeat = "no-repeat"
  }

  return fond
}

export function styleBloc(bloc, mode = "sombre", options = {}) {
  const clair = mode === "clair"
  const alpha =
    Math.min(100, Math.max(0, Number(bloc.transparence) || 0)) / 100
  const fondClair = melangerCouleurs(bloc.fond, "#ffffff", 0.93)
  const transparent = bloc.typeFond === "transparent"
  const sansCadre = Boolean(options.sansCadre || bloc.sansCadre)
  const sansBordure = transparent || sansCadre

  const fond = transparent
    ? "transparent"
    : bloc.typeFond === "glass"
      ? couleurAvecAlpha(
          clair ? melangerCouleurs(bloc.fond, "#ffffff", 0.9) : bloc.fond,
          clair ? Math.max(0.55, alpha) : alpha
        )
      : bloc.typeFond === "gradient"
        ? clair
          ? `radial-gradient(circle at 12% 12%, ${couleurAvecAlpha(bloc.couleur, 0.14)}, transparent 46%), linear-gradient(135deg, ${fondClair}, #ffffff)`
          : `radial-gradient(circle at 12% 12%, ${couleurAvecAlpha(bloc.couleur, 0.35)}, transparent 46%), linear-gradient(135deg, ${bloc.fond}, #0b0b12)`
        : clair
          ? fondClair
          : bloc.fond

  return {
    background: fond,
    color: clair ? "#1b1620" : bloc.texteCouleur || "#ffffff",
    border: sansBordure
      ? "0"
      : `1px solid ${couleurAvecAlpha(bloc.couleur, clair ? 0.22 : 0.28)}`,
    borderRadius: sansBordure ? "0" : `${Number(bloc.rayon) || 0}px`,
    padding: `min(${Number(bloc.marge) || 0}px, 9vw)`,
    boxShadow: sansBordure
      ? "none"
      : `0 18px 50px ${couleurAvecAlpha(
          "#000000",
          clair
            ? 0.08
            : Math.min(80, Math.max(0, Number(bloc.ombre) || 0)) / 100
        )}`,
    backdropFilter:
      !transparent && bloc.typeFond === "glass"
        ? `blur(${Number(bloc.flou) || 0}px)`
        : "none",
    WebkitBackdropFilter:
      !transparent && bloc.typeFond === "glass"
        ? `blur(${Number(bloc.flou) || 0}px)`
        : "none",
    overflow: "hidden",
    "--vt-bloc-accent-texte": clair
      ? melangerCouleurs(bloc.couleur, "#151119", 0.45)
      : bloc.couleur,
  }
}

function normaliserBloc(bloc, index) {
  const type = NOUVEAU_BLOC[bloc?.type] ? bloc.type : "texte"
  const defauts = NOUVEAU_BLOC[type]
  const modele = modelesDe(type).some(
    (element) => element.id === bloc?.modele
  )
    ? bloc.modele
    : modeleParDefaut(type)
  const page = PAGES_VITRINE.some((element) => element.id === bloc?.page)
    ? bloc.page
    : PAGE_PAR_TYPE[type] || "accueil"

  return {
    ...defauts,
    ...bloc,
    id: bloc?.id || `${type}-${index + 1}`,
    type,
    modele,
    page,
  }
}

function blocChiffresParDefaut(existants) {
  let id = "chiffres-v2"
  let suffixe = 1
  while (existants.some((bloc) => bloc.id === id)) {
    suffixe += 1
    id = `chiffres-v2-${suffixe}`
  }
  return { id, type: "chiffres", ...NOUVEAU_BLOC.chiffres }
}

export function normaliserConfig(config, boutique) {
  const base = creerConfigVitrine(boutique)

  if (!config || typeof config !== "object") return base

  let blocs =
    Array.isArray(config.blocs) && config.blocs.length > 0
      ? config.blocs.map(normaliserBloc)
      : base.blocs

  // Migration douce : les vitrines créées avant la v2 reçoivent la section
  // « Chiffres clés » (facilement supprimable depuis le Studio).
  if (Number(config.version) < 2 && !blocs.some((bloc) => bloc.type === "chiffres")) {
    const nouveau = blocChiffresParDefaut(blocs)
    const position = blocs.findIndex((bloc) => bloc.type === "contact")
    blocs =
      position >= 0
        ? [...blocs.slice(0, position), nouveau, ...blocs.slice(position)]
        : [...blocs, nouveau]
  }

  const theme = { ...THEME_DEFAUT, ...(config.theme || {}) }
  if (!MODES_VITRINE.some((mode) => mode.id === theme.mode)) {
    theme.mode = THEME_DEFAUT.mode
  }

  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search)

    // Aperçu complet d'un modèle : /?vitrine=slug&modele=maison-couture
    const idModele = params.get("modele")
    const modeleApercu = TEMPLATES_VITRINE.find(
      (element) => element.id === idModele
    )

    if (modeleApercu) {
      return configDepuisTemplate(modeleApercu, boutique, config.entete || {})
    }

    // Aperçu local d'un design : /?vitrine=slug&apercu=galerie-lin
    const idApercu = params.get("apercu")
    const designApercu = DESIGNS_VITRINE.find((design) => design.id === idApercu)

    if (designApercu) {
      blocs = blocs.map((element) => ({
        ...element,
        ...designApercu.bloc,
        ...(designApercu.modeles[element.type]
          ? { modele: designApercu.modeles[element.type] }
          : {}),
      }))

      return {
        version: 3,
        template: config.template || "",
        theme: { ...theme, ...designApercu.theme },
        entete: { ...base.entete, ...(config.entete || {}) },
        blocs,
      }
    }
  }

  return {
    version: 3,
    template: typeof config.template === "string" ? config.template : "",
    theme,
    entete: { ...base.entete, ...(config.entete || {}) },
    blocs,
  }
}

/* Petite graine stable pour donner un style de départ différent à chaque
   boutique : les clients n'arrivent pas tous sur le même site. */
function graine(boutique) {
  const source = String(
    boutique?.slug || boutique?.id || boutique?.nom || "cabinet-hc"
  )
  let valeur = 2166136261
  for (let index = 0; index < source.length; index += 1) {
    valeur ^= source.charCodeAt(index)
    valeur = Math.imul(valeur, 16777619)
  }
  return Math.abs(valeur)
}

function parmi(liste, graineValeur, decalage = 0) {
  if (!liste.length) return undefined
  return liste[(graineValeur >>> decalage) % liste.length]
}

export function creerConfigVitrine(boutique) {
  const nom = String(boutique?.nom || "").trim() || "Ma boutique"
  const description =
    String(boutique?.description || "").trim() ||
    "Bienvenue dans notre boutique. Découvrez notre sélection et commandez directement sur WhatsApp."

  const graineBoutique = graine(boutique)
  const preset = parmi(PRESETS_VITRINE, graineBoutique) || PRESETS_VITRINE[0]
  const theme = { ...THEME_DEFAUT, ...preset.theme }

  const heroModele = parmi(modelesDe("hero"), graineBoutique, 2)?.id
  const produitsModele = parmi(modelesDe("produits"), graineBoutique, 5)?.id
  const chiffresModele = parmi(modelesDe("chiffres"), graineBoutique, 8)?.id
  const texteModele = parmi(modelesDe("texte"), graineBoutique, 11)?.id
  const avisModele = parmi(modelesDe("avis"), graineBoutique, 14)?.id
  const contactModele = parmi(modelesDe("contact"), graineBoutique, 17)?.id
  const defileModele = parmi(modelesDe("defile"), graineBoutique, 20)?.id

  function bloc(type, id, modele, champs = {}) {
    return {
      id,
      type,
      ...NOUVEAU_BLOC[type],
      modele: modele || modeleParDefaut(type),
      fond: preset.fondBloc,
      couleur: theme.couleur,
      ...champs,
    }
  }

  return {
    version: 3,
    template: "",
    theme,
    entete: {
      titre: nom,
      slogan: description,
      bouton: "Découvrir la boutique",
    },
    blocs: [
      bloc("hero", "hero-1", heroModele, {
        titre: `Bienvenue chez ${nom}`,
        texte: description,
      }),
      bloc("defile", "defile-2", defileModele),
      bloc("chiffres", "chiffres-3", chiffresModele),
      bloc("produits", "produits-4", produitsModele),
      bloc("texte", "texte-5", texteModele),
      bloc("avis", "avis-6", avisModele),
      bloc("contact", "contact-7", contactModele),
    ],
  }
}

export function lienVitrine(boutique, options = {}) {
  if (typeof window === "undefined" || !boutique) return ""
  const identifiant = boutique.slug || boutique.id
  if (!identifiant) return ""

  const params = new URLSearchParams()
  params.set("vitrine", identifiant)

  // Conserve l'aperçu de design ou de modèle pendant la navigation.
  const actuels = new URLSearchParams(window.location.search)
  const apercu = options.apercu || actuels.get("apercu")
  const modele = options.modele || actuels.get("modele")
  if (apercu) params.set("apercu", apercu)
  if (modele) params.set("modele", modele)

  const page = options.page || "accueil"
  if (page !== "accueil") params.set("page", page)
  if (options.produit) {
    params.set("page", "produit")
    params.set("p", options.produit)
  } else if (page === "boutique" && options.cat) {
    params.set("cat", options.cat)
  }

  return `${window.location.origin}${window.location.pathname}?${params.toString()}`
}

export function lienPage(boutique, page, options = {}) {
  return lienVitrine(boutique, { ...options, page })
}

export function lienProduit(boutique, produit) {
  const identifiant = produit?.id || produit?.slug
  if (!identifiant) return lienVitrine(boutique)
  return lienVitrine(boutique, { produit: identifiant })
}

export function lienWhatsapp(boutique, message) {
  const brut = boutique?.whatsapp || boutique?.telephone || ""
  let chiffres = String(brut).replace(/\D/g, "")
  if (!chiffres) return ""

  // Numéro sénégalais local (9 chiffres commençant par 7) : ajouter l'indicatif.
  if (chiffres.length === 9 && chiffres.startsWith("7")) {
    chiffres = `221${chiffres}`
  }

  const texte = message ? `?text=${encodeURIComponent(message)}` : ""
  return `https://wa.me/${chiffres}${texte}`
}

export function lienReseau(valeur, base) {
  if (!valeur) return ""
  const propre = String(valeur).trim()
  if (!propre) return ""
  if (/^https?:\/\//i.test(propre)) return propre
  return `${base}${propre.replace(/^@/, "")}`
}
