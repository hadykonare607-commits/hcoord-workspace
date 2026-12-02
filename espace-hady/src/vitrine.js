// Socle partagé de la vitrine : pages, modèles de blocs, thème et liens.

export const PAGES_VITRINE = [
  { id: "accueil", nom: "Accueil" },
  { id: "boutique", nom: "Boutique" },
  { id: "apropos", nom: "À propos" },
  { id: "contact", nom: "Contact" },
]

export const PAGE_PAR_TYPE = {
  hero: "accueil",
  defile: "accueil",
  chiffres: "accueil",
  produits: "boutique",
  texte: "apropos",
  avis: "apropos",
  contact: "contact",
}

export const BLOCS_VITRINE = [
  { id: "hero", nom: "Bannière principale" },
  { id: "produits", nom: "Grille de produits" },
  { id: "defile", nom: "Bandeau défilant" },
  { id: "chiffres", nom: "Chiffres clés" },
  { id: "texte", nom: "Bloc de texte" },
  { id: "avis", nom: "Témoignages" },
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
}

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
    },
    bloc: {
      fond: "#1E1711",
      couleur: "#B07A4E",
      texteCouleur: "#FBF5EA",
      typeFond: "solid",
      transparence: 100,
      flou: 0,
      rayon: 0,
      ombre: 6,
      marge: 44,
    },
    modeles: {
      hero: "editorial",
      produits: "editorial",
      chiffres: "xl",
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
    },
    bloc: {
      fond: "#17120B",
      couleur: "#D9B36C",
      texteCouleur: "#FAF3E4",
      typeFond: "gradient",
      transparence: 100,
      flou: 0,
      rayon: 2,
      ombre: 30,
      marge: 42,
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
    },
    bloc: {
      fond: "#0E0E0E",
      couleur: "#C6FF00",
      texteCouleur: "#F4F4EF",
      typeFond: "solid",
      transparence: 100,
      flou: 0,
      rayon: 4,
      ombre: 18,
      marge: 24,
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
    },
    bloc: {
      fond: "#241713",
      couleur: "#E89A86",
      texteCouleur: "#FBF2ED",
      typeFond: "solid",
      transparence: 100,
      flou: 0,
      rayon: 26,
      ombre: 8,
      marge: 32,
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
    description: "Bleu profond, verre dépoli et lignes nettes.",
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
    },
    bloc: {
      fond: "#071C19",
      couleur: "#2DD4BF",
      texteCouleur: "#E6FFFA",
      typeFond: "glass",
      transparence: 72,
      flou: 14,
      rayon: 18,
      ombre: 24,
      marge: 30,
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
    },
    bloc: {
      fond: "#201A15",
      couleur: "#C7A98B",
      texteCouleur: "#F8F1E7",
      typeFond: "gradient",
      transparence: 100,
      flou: 0,
      rayon: 22,
      ombre: 22,
      marge: 38,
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
]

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

export function styleBloc(bloc, mode = "sombre") {
  const clair = mode === "clair"
  const alpha =
    Math.min(100, Math.max(0, Number(bloc.transparence) || 0)) / 100
  const fondClair = melangerCouleurs(bloc.fond, "#ffffff", 0.93)

  const fond =
    bloc.typeFond === "glass"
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
    border: `1px solid ${couleurAvecAlpha(bloc.couleur, clair ? 0.22 : 0.28)}`,
    borderRadius: `${Number(bloc.rayon) || 0}px`,
    padding: `min(${Number(bloc.marge) || 0}px, 9vw)`,
    boxShadow: `0 18px 50px ${couleurAvecAlpha(
      "#000000",
      clair
        ? 0.08
        : Math.min(80, Math.max(0, Number(bloc.ombre) || 0)) / 100
    )}`,
    backdropFilter:
      bloc.typeFond === "glass" ? `blur(${Number(bloc.flou) || 0}px)` : "none",
    WebkitBackdropFilter:
      bloc.typeFond === "glass" ? `blur(${Number(bloc.flou) || 0}px)` : "none",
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

  // Aperçu local d'un design : /?vitrine=slug&apercu=galerie-lin
  if (typeof window !== "undefined") {
    const idApercu = new URLSearchParams(window.location.search).get("apercu")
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
        theme: { ...theme, ...designApercu.theme },
        entete: { ...base.entete, ...(config.entete || {}) },
        blocs,
      }
    }
  }

  return {
    version: 3,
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

  // Conserve l'aperçu de design pendant la navigation dans la même visite.
  const apercu = new URLSearchParams(window.location.search).get("apercu")
  if (apercu) params.set("apercu", apercu)

  const page = options.page || "accueil"
  if (page !== "accueil") params.set("page", page)
  if (options.produit) {
    params.set("page", "produit")
    params.set("p", options.produit)
  }

  return `${window.location.origin}${window.location.pathname}?${params.toString()}`
}

export function lienPage(boutique, page) {
  return lienVitrine(boutique, { page })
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
