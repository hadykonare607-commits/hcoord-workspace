import { Fragment, useState } from "react"
import {
  Undo2,
  Redo2,
  Monitor,
  Tablet,
  Smartphone,
  Save,
  Layers,
  Type,
  Image,
  ShoppingBag,
  MessageSquare,
  Mail,
  Plus,
  Trash2,
  Palette,
  LayoutTemplate,
  Eye,
  Settings2,
  BarChart3,
  Sparkles,
  MousePointerClick,
  Megaphone,
  Briefcase,
  BadgeCheck,
  Clock,
  HelpCircle,
  Images,
  LayoutGrid,
  Check,
  Maximize2,
  Minimize2,
  X,
} from "lucide-react"
import {
  BLOCS_VITRINE,
  CATEGORIES_TEMPLATES,
  DESIGNS_VITRINE,
  FONDS_PAGE_VITRINE,
  MODES_VITRINE,
  NOUVEAU_BLOC,
  PAGES_VITRINE,
  PRESETS_VITRINE,
  TEMPLATES_VITRINE,
  THEME_DEFAUT,
  configDepuisTemplate,
  fondPageVitrine,
  lienVitrine,
  normaliserConfig,
  paletteVitrine,
  styleBloc,
  nomBloc,
  nomModele,
  modelesDe,
} from "./vitrine"
import { initiales } from "./backoffice"
import { BlocVitrine } from "./VitrineBloc"
import "./Studio.css"
import "./VitrineBloc.css"

const ICONES = {
  hero: Image,
  produits: ShoppingBag,
  collections: LayoutGrid,
  services: Briefcase,
  atouts: BadgeCheck,
  galerie: Images,
  chiffres: BarChart3,
  texte: Type,
  avis: MessageSquare,
  faq: HelpCircle,
  horaires: Clock,
  contact: Mail,
  defile: Megaphone,
}

const HINTS_TEXTE = {
  defile: "Une ligne = un élément du bandeau défilant.",
  avis: "Une ligne = un témoignage. Ajoute « — Prénom » pour signer l'avis.",
  produits:
    "Les produits affichés viennent du catalogue publié. Un produit en brouillon disparaît de la vitrine.",
  collections:
    "Les collections sont calculées à partir des catégories et des produits publiés.",
  services:
    "Une ligne = prestation | description | tarif. Le bouton ouvre la page Contact.",
  atouts: "Une ligne = point fort | description courte.",
  galerie:
    "Une ligne = URL de photo | légende. Sans URL, les photos des produits sont utilisées.",
  faq: "Une ligne = question | réponse.",
  horaires: "Une ligne = jour | horaires.",
  contact: "Le bouton ouvre WhatsApp avec le message prérempli du client.",
  chiffres:
    "Une ligne = valeur | libellé pour des chiffres personnalisés. Sans ligne avec « | », les chiffres du catalogue sont utilisés.",
}

const LABELS_TEXTE = {
  defile: "Éléments du bandeau",
  avis: "Témoignages",
  collections: "Collections",
  services: "Prestations",
  atouts: "Points forts",
  galerie: "Photos (URL | légende)",
  faq: "Questions & réponses",
  horaires: "Jours & horaires",
  produits: "Introduction",
  chiffres: "Chiffres ou introduction",
}

const AMBIANCES = [
  ["aurore", "Aurore"],
  ["grille", "Grille 3D"],
  ["nuit", "Nuit étoilée"],
]

const INTENSITES = [
  ["0", "Sobre"],
  ["1", "Équilibré"],
  ["2", "Spectaculaire"],
]

const ANNEE = new Date().getFullYear()

let compteurBlocs = 0

function nouvelId(type) {
  compteurBlocs += 1
  return `${type}-${compteurBlocs}`
}

export default function StudioVitrine({
  boutique,
  configInitiale,
  publiee,
  produits,
  categories,
  onSauvegarder,
  enregistrement,
  message,
}) {
  const [config, setConfig] = useState(() =>
    normaliserConfig(configInitiale, boutique)
  )
  const [selection, setSelection] = useState(0)
  const [mode, setMode] = useState("desktop")
  const [onglet, setOnglet] = useState("contenu")
  const [categorieModele, setCategorieModele] = useState(
    () =>
      TEMPLATES_VITRINE.find((modele) => modele.id === config.template)
        ?.categorie || "vitrine"
  )
  const [historique, setHistorique] = useState([])
  const [futur, setFutur] = useState([])
  const [grandApercu, setGrandApercu] = useState(false)
  const [volet, setVolet] = useState(null)

  const bloc = config.blocs[selection] || config.blocs[0]

  const modeCouleur =
    config.theme.mode === "clair"
      ? "clair"
      : config.theme.mode === "auto" &&
          typeof window !== "undefined" &&
          window.matchMedia?.("(prefers-color-scheme: light)").matches
        ? "clair"
        : "sombre"
  const palette = paletteVitrine(config.theme, modeCouleur)

  function instantane() {
    return {
      blocs: config.blocs,
      theme: config.theme,
      entete: config.entete,
      template: config.template || "",
    }
  }

  function appliquerBlocs(nouveauxBlocs) {
    setHistorique((actuel) => [...actuel, instantane()].slice(-30))
    setFutur([])
    setConfig((actuel) => ({ ...actuel, blocs: nouveauxBlocs }))
  }

  function modifierBloc(champ, valeur) {
    appliquerBlocs(
      config.blocs.map((element, index) =>
        index === selection ? { ...element, [champ]: valeur } : element
      )
    )
  }

  function modifierTheme(champ, valeur) {
    setConfig((actuel) => ({
      ...actuel,
      theme: { ...actuel.theme, [champ]: valeur },
    }))
  }

  function appliquerPreset(preset) {
    setHistorique((actuel) => [...actuel, instantane()].slice(-30))
    setFutur([])
    setConfig((actuel) => ({
      ...actuel,
      theme: { ...actuel.theme, ...preset.theme },
      blocs: actuel.blocs.map((element) => ({
        ...element,
        fond: preset.fondBloc,
        couleur: preset.theme.couleur,
      })),
    }))
  }

  function appliquerDesign(design) {
    setHistorique((actuel) => [...actuel, instantane()].slice(-30))
    setFutur([])
    setConfig((actuel) => ({
      ...actuel,
      theme: { ...actuel.theme, ...THEME_DEFAUT, ...design.theme },
      blocs: actuel.blocs.map((element) => ({
        ...element,
        ...design.bloc,
        ...(design.modeles[element.type]
          ? { modele: design.modeles[element.type] }
          : {}),
      })),
    }))
  }

  function designActif(design) {
    const themeIdentique = Object.entries(design.theme).every(
      ([champ, valeur]) => config.theme[champ] === valeur
    )
    const modelesIdentiques = config.blocs.every(
      (element) =>
        !design.modeles[element.type] ||
        element.modele === design.modeles[element.type]
    )
    return themeIdentique && modelesIdentiques
  }

  function synchroniserCategorie(template) {
    const modele = TEMPLATES_VITRINE.find((element) => element.id === template)
    if (modele) setCategorieModele(modele.categorie)
  }

  function appliquerTemplate(modele) {
    const nouvelle = configDepuisTemplate(modele, boutique, config.entete)
    if (!nouvelle) return

    setHistorique((actuel) => [...actuel, instantane()].slice(-30))
    setFutur([])
    setConfig(nouvelle)
    setCategorieModele(modele.categorie)
    setSelection(0)
    setOnglet("contenu")
  }

  function modifierEntete(champ, valeur) {
    setConfig((actuel) => ({
      ...actuel,
      entete: { ...actuel.entete, [champ]: valeur },
    }))
  }

  function selectionnerBloc(index) {
    setSelection(index)
    if (grandApercu) setVolet("proprietes")
  }

  function basculerGrandApercu() {
    setGrandApercu((actuel) => !actuel)
    setVolet(null)
  }

  function ajouterBloc(type) {
    const nouveau = {
      id: nouvelId(type),
      type,
      ...NOUVEAU_BLOC[type],
      couleur: config.theme.couleur,
      fond: config.blocs[0]?.fond || NOUVEAU_BLOC[type].fond,
    }
    appliquerBlocs([...config.blocs, nouveau])
    setSelection(config.blocs.length)
    setOnglet("contenu")
    if (grandApercu) setVolet("proprietes")
  }

  function supprimerBloc(index = selection) {
    if (config.blocs.length <= 1) return
    const suivants = config.blocs.filter((_, position) => position !== index)
    appliquerBlocs(suivants)
    setSelection(Math.max(0, Math.min(index, suivants.length - 1)))
  }

  function annuler() {
    if (!historique.length) return
    const precedent = historique[historique.length - 1]
    setFutur((actuel) => [...actuel, instantane()])
    setHistorique((actuel) => actuel.slice(0, -1))
    setConfig((actuel) => ({
      ...actuel,
      blocs: precedent.blocs,
      theme: precedent.theme,
      entete: precedent.entete || actuel.entete,
      template: precedent.template || "",
    }))
    synchroniserCategorie(precedent.template)
    setSelection(Math.min(selection, precedent.blocs.length - 1))
  }

  function retablir() {
    if (!futur.length) return
    const suivant = futur[futur.length - 1]
    setHistorique((actuel) => [...actuel, instantane()])
    setFutur((actuel) => actuel.slice(0, -1))
    setConfig((actuel) => ({
      ...actuel,
      blocs: suivant.blocs,
      theme: suivant.theme,
      entete: suivant.entete || actuel.entete,
      template: suivant.template || "",
    }))
    synchroniserCategorie(suivant.template)
    setSelection(Math.min(selection, suivant.blocs.length - 1))
  }

  const nav = PAGES_VITRINE.filter((page) =>
    config.blocs.some((bloc) => bloc.page === page.id)
  )

  return (
    <div
      className={`studio studio-vitrine ${grandApercu ? "studio-grand" : ""}`}
    >
      <header className="studio-topbar">
        <div className="studio-project">
          <strong>{config.entete.titre || boutique.nom}</strong>
          <span>Studio vitrine · enregistré dans Supabase</span>
        </div>

        <div className="studio-top-actions">
          <button
            type="button"
            className="studio-icon-btn"
            onClick={annuler}
            disabled={!historique.length || enregistrement}
            title="Annuler"
          >
            <Undo2 size={17} />
          </button>
          <button
            type="button"
            className="studio-icon-btn"
            onClick={retablir}
            disabled={!futur.length || enregistrement}
            title="Rétablir"
          >
            <Redo2 size={17} />
          </button>

          <div className="studio-separator" />

          {[
            ["desktop", Monitor],
            ["tablet", Tablet],
            ["mobile", Smartphone],
          ].map(([valeur, Icone]) => (
            <button
              type="button"
              key={valeur}
              className={`studio-icon-btn ${mode === valeur ? "selected" : ""}`}
              onClick={() => setMode(valeur)}
              title={`Aperçu ${valeur}`}
            >
              <Icone size={17} />
            </button>
          ))}

          <div className="studio-separator" />

          <button
            type="button"
            className={`studio-publish ${publiee ? "en-ligne" : ""}`}
            onClick={() => onSauvegarder(config, !publiee)}
            disabled={enregistrement}
            title={
              publiee
                ? "La vitrine est en ligne. Clique pour la remettre en brouillon."
                : "Enregistrer et rendre la vitrine accessible publiquement."
            }
          >
            <Eye size={15} />
            {publiee ? "Dépublier" : "Publier"}
          </button>

          <button
            type="button"
            className="studio-save"
            onClick={() => onSauvegarder(config, publiee)}
            disabled={enregistrement}
          >
            <Save size={16} />
            {enregistrement ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </header>

      <div
        className={`studio-workspace ${
          grandApercu ? "studio-workspace-grand" : ""
        }`}
      >
        {grandApercu && volet && (
          <button
            type="button"
            className="studio-volet-fond"
            aria-label="Fermer le panneau"
            onClick={() => setVolet(null)}
          />
        )}

        <aside
          className={`studio-library ${
            grandApercu ? "studio-volet" : ""
          } ${volet === "blocs" ? "ouvert" : ""}`}
        >
          <div className="studio-panel-title">
            <Layers size={17} /> Bibliothèque
            {grandApercu && (
              <button
                type="button"
                className="studio-volet-fermer"
                onClick={() => setVolet(null)}
                title="Fermer la bibliothèque"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <p className="studio-hint">Ajoute des sections à ta vitrine.</p>

          {BLOCS_VITRINE.map(({ id, nom }) => {
            const Icone = ICONES[id] || LayoutTemplate
            return (
              <button
                type="button"
                key={id}
                className="studio-block-option"
                onClick={() => ajouterBloc(id)}
                disabled={enregistrement}
              >
                <Icone size={17} />
                <span>{nom}</span>
                <Plus size={15} />
              </button>
            )
          })}

          <div className="studio-library-divider" />
          <div className="studio-panel-title">
            <LayoutTemplate size={16} /> Structure
          </div>

          {PAGES_VITRINE.map((page) => {
            const elements = config.blocs
              .map((element, index) => ({ element, index }))
              .filter(({ element }) => element.page === page.id)

            if (!elements.length) return null

            return (
              <div className="studio-layer-groupe" key={page.id}>
                <span className="studio-layer-groupe-titre">{page.nom}</span>
                {elements.map(({ element, index }) => (
                  <div
                    className={`studio-layer-ligne ${
                      index === selection ? "active" : ""
                    }`}
                    key={element.id}
                  >
                    <button
                      type="button"
                      className={`studio-layer ${
                        index === selection ? "active" : ""
                      }`}
                      onClick={() => selectionnerBloc(index)}
                    >
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <span className="studio-layer-nom">
                        {nomBloc(element.type)}
                      </span>
                      <span className="studio-layer-modele">
                        {nomModele(element.type, element.modele)}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="studio-layer-suppr"
                      onClick={() => supprimerBloc(index)}
                      disabled={config.blocs.length <= 1 || enregistrement}
                      title="Supprimer cette section"
                      aria-label={`Supprimer ${nomBloc(element.type)}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )
          })}
        </aside>

        <main className="studio-canvas-area">
          <div className="studio-canvas-toolbar">
            <span>
              <Eye size={15} /> Aperçu de la vitrine
            </span>
            <div className="studio-canvas-outils">
              {grandApercu && (
                <>
                  <button
                    type="button"
                    className={`studio-toolbar-btn ${
                      volet === "blocs" ? "active" : ""
                    }`}
                    onClick={() =>
                      setVolet(volet === "blocs" ? null : "blocs")
                    }
                    title="Ouvrir la bibliothèque de sections"
                  >
                    <Layers size={14} /> Sections
                  </button>
                  <button
                    type="button"
                    className={`studio-toolbar-btn ${
                      volet === "proprietes" ? "active" : ""
                    }`}
                    onClick={() =>
                      setVolet(volet === "proprietes" ? null : "proprietes")
                    }
                    title="Ouvrir les réglages de la section"
                  >
                    <Settings2 size={14} /> Réglages
                  </button>
                </>
              )}
              <span className="studio-device-label">
                {mode === "desktop"
                  ? "Ordinateur"
                  : mode === "tablet"
                    ? "Tablette"
                    : "Mobile"}
              </span>
              <button
                type="button"
                className={`studio-toolbar-btn studio-grand-toggle ${
                  grandApercu ? "active" : ""
                }`}
                onClick={basculerGrandApercu}
                title={
                  grandApercu
                    ? "Revenir à l'aperçu normal"
                    : "Afficher l'aperçu en grand"
                }
              >
                {grandApercu ? (
                  <Minimize2 size={14} />
                ) : (
                  <Maximize2 size={14} />
                )}
                {grandApercu ? "Aperçu normal" : "Grand aperçu"}
              </button>
            </div>
          </div>

          <div className="studio-canvas-scroll">
            <div
              className={`studio-page studio-page-${mode} studio-page-police-${
                config.theme.police || "manrope"
              } ${config.theme.intensite > 0 ? "studio-page-anim" : ""} ${
                modeCouleur === "clair" ? "vt-clair" : ""
              } ${config.theme.sansCadre ? "vt-sans-cadre" : ""}`}
              style={{
                ...fondPageVitrine(config.theme, modeCouleur, palette),
                color: palette.texte,
                "--vt-accent": config.theme.couleur,
                "--vt-fond": palette.fond,
                "--vt-texte": palette.texte,
                "--vt-sur-accent": palette.surAccent,
                "--vt-accent-texte": palette.accentTexte,
                colorScheme: modeCouleur,
              }}
            >
              <div
                className={`studio-scene studio-scene-${config.theme.ambiance}`}
                aria-hidden="true"
              >
                <span className="studio-scene-lueur" />
                <span className="studio-orb studio-orb-a" />
                <span className="studio-orb studio-orb-b" />
                {config.theme.ambiance === "grille" && (
                  <span className="studio-scene-grille" />
                )}
                {config.theme.ambiance === "nuit" && (
                  <span className="studio-scene-etoiles" />
                )}
              </div>

              <header className="studio-site-header">
                <div className="studio-site-marque">
                  {boutique.logo_url ? (
                    <img src={boutique.logo_url} alt="" />
                  ) : (
                    <span>{initiales(boutique.nom)}</span>
                  )}
                  <strong>{config.entete.titre || boutique.nom}</strong>
                </div>
                <nav>
                  {nav.map((page) => (
                    <span key={page.id}>{page.nom}</span>
                  ))}
                </nav>
              </header>

              {config.blocs.map((element, index) => {
                const page = PAGES_VITRINE.find(
                  (candidat) => candidat.id === element.page
                )
                const pageAvant =
                  index > 0
                    ? config.blocs[index - 1].page
                    : null
                const nouvellePage = pageAvant !== element.page

                return (
                  <Fragment key={element.id}>
                    {nouvellePage && (
                      <div className="studio-page-separateur">
                        <span>Page</span>
                        <strong>{page?.nom || "Accueil"}</strong>
                      </div>
                    )}

                    <section
                      className={`studio-preview-block ${
                        selection === index ? "focused" : ""
                      } ${
                        element.type === "defile"
                          ? "studio-preview-block-defile"
                          : ""
                      }`}
                      style={
                        element.type === "defile"
                          ? {
                              padding: 0,
                              border: 0,
                              borderRadius: 0,
                              background: "transparent",
                              boxShadow: "none",
                            }
                          : styleBloc(element, modeCouleur, {
                              sansCadre: config.theme.sansCadre,
                            })
                      }
                      onClick={() => selectionnerBloc(index)}
                    >
                      {selection === index && (
                        <span className="studio-selected-label">
                          Section sélectionnée
                        </span>
                      )}

                      <BlocVitrine
                        bloc={element}
                        boutique={boutique}
                        produits={produits}
                        categories={categories}
                        interactif={false}
                      />
                    </section>
                  </Fragment>
                )
              })}

              <footer className="studio-site-footer">
                © {ANNEE} {config.entete.titre || boutique.nom}
              </footer>
            </div>
          </div>
        </main>

        <aside
          className={`studio-properties ${
            grandApercu ? "studio-volet" : ""
          } ${volet === "proprietes" ? "ouvert" : ""}`}
        >
          <div className="studio-panel-title">
            <Settings2 size={17} /> Propriétés
            {grandApercu && (
              <button
                type="button"
                className="studio-volet-fermer"
                onClick={() => setVolet(null)}
                title="Fermer les propriétés"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="studio-property-tabs">
            <button
              type="button"
              className={onglet === "contenu" ? "active" : ""}
              onClick={() => setOnglet("contenu")}
            >
              Contenu
            </button>
            <button
              type="button"
              className={onglet === "modeles" ? "active" : ""}
              onClick={() => setOnglet("modeles")}
            >
              <LayoutTemplate size={14} /> Modèles
            </button>
            <button
              type="button"
              className={onglet === "designs" ? "active" : ""}
              onClick={() => setOnglet("designs")}
            >
              <Sparkles size={14} /> Designs
            </button>
            <button
              type="button"
              className={onglet === "theme" ? "active" : ""}
              onClick={() => setOnglet("theme")}
            >
              <Eye size={14} /> Thème
            </button>
            <button
              type="button"
              className={onglet === "style" ? "active" : ""}
              onClick={() => setOnglet("style")}
            >
              <Palette size={14} /> Style
            </button>
          </div>

          {onglet === "contenu" ? (
            !bloc ? (
              <p className="studio-hint">Sélectionne une section de la vitrine.</p>
            ) : (
              <div className="studio-property-group">
                <label>
                  <LayoutTemplate size={13} /> Modèle de section
                </label>
                <div className="studio-modeles">
                  {modelesDe(bloc.type).map((modele) => (
                    <button
                      type="button"
                      key={modele.id}
                      className={`studio-modele ${
                        bloc.modele === modele.id ? "active" : ""
                      }`}
                      onClick={() => modifierBloc("modele", modele.id)}
                      disabled={enregistrement}
                      title={modele.description}
                    >
                      <strong>{modele.nom}</strong>
                      <small>{modele.description}</small>
                    </button>
                  ))}
                </div>

                <label>Page du site</label>
                <select
                  value={bloc.page}
                  onChange={(event) => modifierBloc("page", event.target.value)}
                >
                  {PAGES_VITRINE.map((page) => (
                    <option key={page.id} value={page.id}>
                      {page.nom}
                    </option>
                  ))}
                </select>

                {bloc.type === "hero" && (
                  <>
                    <label>Surtitre</label>
                    <input
                      value={bloc.surtitre || ""}
                      onChange={(event) =>
                        modifierBloc("surtitre", event.target.value)
                      }
                    />
                  </>
                )}

                {bloc.type !== "defile" && (
                  <>
                    <label>Titre</label>
                    <textarea
                      value={bloc.titre || ""}
                      onChange={(event) =>
                        modifierBloc("titre", event.target.value)
                      }
                      rows={3}
                    />
                  </>
                )}

                {bloc.type !== "collections" && (
                  <>
                    <label>
                      {LABELS_TEXTE[bloc.type] || "Texte"}
                    </label>
                    <textarea
                      value={bloc.texte || ""}
                      onChange={(event) =>
                        modifierBloc("texte", event.target.value)
                      }
                      rows={
                        ["defile", "avis", "services", "faq", "atouts"].includes(
                          bloc.type
                        )
                          ? 7
                          : 4
                      }
                    />
                  </>
                )}

                {HINTS_TEXTE[bloc.type] && (
                  <p className="studio-hint">{HINTS_TEXTE[bloc.type]}</p>
                )}

                {["hero", "contact", "services", "horaires"].includes(
                  bloc.type
                ) && (
                  <>
                    <label>Texte du bouton</label>
                    <input
                      value={bloc.bouton || ""}
                      onChange={(event) =>
                        modifierBloc("bouton", event.target.value)
                      }
                    />
                  </>
                )}

                {bloc.type === "hero" && (
                  <>
                    <label>Image de bannière (URL)</label>
                    <input
                      value={bloc.image || ""}
                      onChange={(event) =>
                        modifierBloc("image", event.target.value)
                      }
                      placeholder="Laisse vide pour utiliser le logo ou un produit"
                    />
                  </>
                )}

                <button
                  type="button"
                  className="studio-delete"
                  onClick={() => supprimerBloc(selection)}
                  disabled={config.blocs.length <= 1 || enregistrement}
                >
                  <Trash2 size={15} /> Supprimer cette section
                </button>

                {config.blocs.length <= 1 && (
                  <p className="studio-hint">
                    Garde au moins une section : la vitrine a besoin d'un
                    contenu de départ.
                  </p>
                )}
              </div>
            )
          ) : onglet === "modeles" ? (
            <div className="studio-property-group studio-templates-panel">
              <p className="studio-hint">
                Trois gammes, neuf sites complets. Appliquer un modèle remplace
                la structure et les textes de présentation. Les produits, les
                catégories et les coordonnées de la boutique restent inchangés.
                Tu peux annuler avec la flèche en haut.
              </p>

              <div className="studio-offres">
                {CATEGORIES_TEMPLATES.map((categorie) => {
                  const total = TEMPLATES_VITRINE.filter(
                    (modele) => modele.categorie === categorie.id
                  ).length
                  return (
                    <button
                      type="button"
                      key={categorie.id}
                      className={`studio-offre ${
                        categorieModele === categorie.id ? "active" : ""
                      }`}
                      onClick={() => setCategorieModele(categorie.id)}
                    >
                      <span className="studio-offre-tete">
                        <strong>{categorie.nom}</strong>
                        <em>{total} modèles</em>
                      </span>
                      <span>{categorie.accroche}</span>
                      <small>{categorie.description}</small>
                    </button>
                  )
                })}
              </div>

              <div className="studio-templates">
                {TEMPLATES_VITRINE.filter(
                  (modele) => modele.categorie === categorieModele
                ).map((modele) => {
                  const design =
                    DESIGNS_VITRINE.find(
                      (element) => element.id === modele.design
                    ) || DESIGNS_VITRINE[0]
                  const apercu = paletteVitrine(design.theme, design.theme.mode)
                  const actif = config.template === modele.id

                  return (
                    <article
                      className={`studio-template ${actif ? "active" : ""}`}
                      key={modele.id}
                    >
                      <div
                        className={`studio-template-apercu studio-template-apercu-${modele.apercu}`}
                        style={{
                          background: apercu.fond,
                          color: apercu.texte,
                        }}
                      >
                        <span className="sta-barre">
                          <i />
                          <i />
                          <i />
                        </span>
                        <div className="sta-hero">
                          <div className="sta-texte">
                            <b />
                            <b />
                            <i />
                            <span style={{ background: design.theme.couleur }} />
                          </div>
                          <div
                            className="sta-visuel"
                            style={{
                              background: `linear-gradient(145deg, ${design.theme.couleur}, ${apercu.fond})`,
                            }}
                          />
                        </div>
                        <div className="sta-cartes">
                          <i />
                          <i />
                          <i />
                        </div>
                      </div>

                      <div className="studio-template-corps">
                        <div className="studio-template-titre">
                          <strong>{modele.nom}</strong>
                          {actif && (
                            <span className="studio-template-actif">
                              <Check size={10} /> Appliqué
                            </span>
                          )}
                        </div>
                        <small className="studio-template-badge">
                          {modele.badge}
                        </small>
                        <p>{modele.description}</p>
                        <ul>
                          {modele.fonctionnalites.map((fonctionnalite) => (
                            <li key={fonctionnalite}>{fonctionnalite}</li>
                          ))}
                        </ul>
                        <div className="studio-template-pied">
                          <span>{modele.pages.join(" · ")}</span>
                          <div className="studio-template-actions">
                            {publiee && (
                              <a
                                href={lienVitrine(boutique, {
                                  modele: modele.id,
                                })}
                                target="_blank"
                                rel="noreferrer"
                              >
                                Aperçu public
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => appliquerTemplate(modele)}
                              disabled={enregistrement}
                            >
                              {actif ? "Réappliquer" : "Utiliser ce modèle"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          ) : onglet === "designs" ? (
            <div className="studio-property-group">
              <p className="studio-hint">
                Un design applique la palette, la police, l'ambiance et les
                modèles de sections. Tes textes, tes photos et tes produits
                restent inchangés.
              </p>
              <div className="studio-designs">
                {DESIGNS_VITRINE.map((design) => {
                  const actif = designActif(design)
                  const apercu = paletteVitrine(design.theme, design.theme.mode)
                  const police =
                    design.theme.police === "editorial"
                      ? "'Playfair Display', Georgia, serif"
                      : design.theme.police === "grotesk"
                        ? "'Space Grotesk', sans-serif"
                        : "'Manrope', sans-serif"

                  return (
                    <button
                      type="button"
                      key={design.id}
                      className={`studio-design ${actif ? "active" : ""}`}
                      onClick={() => appliquerDesign(design)}
                      disabled={enregistrement}
                      title={design.description}
                    >
                      <span
                        className="studio-design-apercu"
                        style={{
                          background: apercu.fond,
                          color: apercu.texte,
                        }}
                      >
                        <i style={{ background: design.theme.couleur }} />
                        <b style={{ fontFamily: police }}>Aa</b>
                        <span className="studio-design-lignes">
                          <span style={{ background: apercu.texte }} />
                          <span style={{ background: apercu.texte }} />
                          <span style={{ background: design.theme.couleur }} />
                        </span>
                      </span>
                      <span className="studio-design-texte">
                        <strong>{design.nom}</strong>
                        <small>{design.description}</small>
                        <em>{actif ? "Design appliqué" : design.resume}</em>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : onglet === "theme" ? (
            <div className="studio-property-group">
              <label>Ambiances prêtes à l'emploi</label>
              <div className="studio-presets">
                {PRESETS_VITRINE.map((preset) => (
                  <button
                    type="button"
                    key={preset.id}
                    className={`studio-preset ${
                      config.theme.couleur === preset.theme.couleur &&
                      config.theme.ambiance === preset.theme.ambiance
                        ? "active"
                        : ""
                    }`}
                    onClick={() => appliquerPreset(preset)}
                    disabled={enregistrement}
                    title={preset.description}
                  >
                    <span
                      className="studio-preset-apercu"
                      style={{
                        background: `radial-gradient(circle at 25% 20%, ${preset.theme.couleur}, ${preset.theme.fond} 72%)`,
                      }}
                    >
                      <Sparkles size={13} />
                    </span>
                    <span>
                      <strong>{preset.nom}</strong>
                      <small>{preset.description}</small>
                    </span>
                  </button>
                ))}
              </div>

              <label>Titre du site</label>
              <input
                value={config.entete.titre || ""}
                onChange={(event) =>
                  modifierEntete("titre", event.target.value)
                }
              />

              <label>Slogan</label>
              <textarea
                value={config.entete.slogan || ""}
                onChange={(event) =>
                  modifierEntete("slogan", event.target.value)
                }
                rows={3}
              />

              <label>Couleur d'accent</label>
              <div className="studio-color-row">
                <input
                  type="color"
                  value={config.theme.couleur}
                  onChange={(event) =>
                    modifierTheme("couleur", event.target.value)
                  }
                />
                <input
                  value={config.theme.couleur}
                  onChange={(event) =>
                    modifierTheme("couleur", event.target.value)
                  }
                />
              </div>

              <label>Couleur de fond de page</label>
              <div className="studio-color-row">
                <input
                  type="color"
                  value={config.theme.fond}
                  onChange={(event) => modifierTheme("fond", event.target.value)}
                />
                <input
                  value={config.theme.fond}
                  onChange={(event) => modifierTheme("fond", event.target.value)}
                />
              </div>

              <label>Couleur du texte de page</label>
              <input
                type="color"
                value={config.theme.texte}
                onChange={(event) => modifierTheme("texte", event.target.value)}
              />

              <label>Style du fond de page</label>
              <div className="studio-segments">
                {FONDS_PAGE_VITRINE.map((fond) => (
                  <button
                    type="button"
                    key={fond.id}
                    className={
                      (config.theme.fondStyle || "uni") === fond.id
                        ? "active"
                        : ""
                    }
                    onClick={() => modifierTheme("fondStyle", fond.id)}
                  >
                    {fond.nom}
                  </button>
                ))}
              </div>

              {config.theme.fondStyle === "photo" && (
                <>
                  <label>URL de la photo de fond</label>
                  <input
                    value={config.theme.fondImage || ""}
                    placeholder="https://…"
                    onChange={(event) =>
                      modifierTheme("fondImage", event.target.value)
                    }
                  />
                  <label>
                    Voile sur la photo · {config.theme.fondVoile ?? 55}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="90"
                    value={config.theme.fondVoile ?? 55}
                    onChange={(event) =>
                      modifierTheme("fondVoile", Number(event.target.value))
                    }
                  />
                </>
              )}

              <button
                type="button"
                className={`studio-switch ${
                  config.theme.sansCadre ? "active" : ""
                }`}
                onClick={() =>
                  modifierTheme("sansCadre", !config.theme.sansCadre)
                }
              >
                <LayoutGrid size={15} />
                Sections sans cadre
                <span className="studio-switch-etat">
                  {config.theme.sansCadre ? "Activées" : "Désactivées"}
                </span>
              </button>
              <p className="studio-hint">
                Sans cadre : les sections, les cartes et les photos se fondent
                directement dans le fond de la page.
              </p>

              <label>Mode d'affichage par défaut</label>
              <div className="studio-segments">
                {MODES_VITRINE.map((modeVitrine) => (
                  <button
                    type="button"
                    key={modeVitrine.id}
                    className={
                      config.theme.mode === modeVitrine.id ? "active" : ""
                    }
                    onClick={() => modifierTheme("mode", modeVitrine.id)}
                  >
                    {modeVitrine.nom}
                  </button>
                ))}
              </div>
              <p className="studio-hint">
                Le visiteur peut toujours basculer entre clair et sombre. Ce
                réglage définit l'affichage à l'arrivée sur le site.
              </p>

              <label>Ambiance animée</label>
              <div className="studio-segments">
                {AMBIANCES.map(([valeur, libelle]) => (
                  <button
                    type="button"
                    key={valeur}
                    className={config.theme.ambiance === valeur ? "active" : ""}
                    onClick={() => modifierTheme("ambiance", valeur)}
                  >
                    {libelle}
                  </button>
                ))}
              </div>

              <label>Intensité des animations</label>
              <div className="studio-segments">
                {INTENSITES.map(([valeur, libelle]) => (
                  <button
                    type="button"
                    key={valeur}
                    className={
                      String(config.theme.intensite) === valeur ? "active" : ""
                    }
                    onClick={() => modifierTheme("intensite", Number(valeur))}
                  >
                    {libelle}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className={`studio-switch ${
                  config.theme.parallaxe ? "active" : ""
                }`}
                onClick={() =>
                  modifierTheme("parallaxe", !config.theme.parallaxe)
                }
              >
                <MousePointerClick size={15} />
                Parallaxe à la souris
                <span className="studio-switch-etat">
                  {config.theme.parallaxe ? "Activée" : "Désactivée"}
                </span>
              </button>
            </div>
          ) : !bloc ? (
            <p className="studio-hint">Sélectionne une section de la vitrine.</p>
          ) : (
            <div className="studio-property-group">
              <label>Type d'arrière-plan</label>
              <select
                value={bloc.typeFond}
                onChange={(event) =>
                  modifierBloc("typeFond", event.target.value)
                }
              >
                <option value="solid">Couleur unie</option>
                <option value="gradient">Dégradé accent et noir</option>
                <option value="glass">Verre dépoli</option>
                <option value="transparent">Fond de page (sans cadre)</option>
              </select>

              {bloc.typeFond !== "transparent" && (
                <>
                  <label>Couleur de fond</label>
                  <div className="studio-color-row">
                    <input
                      type="color"
                      value={bloc.fond}
                      onChange={(event) =>
                        modifierBloc("fond", event.target.value)
                      }
                    />
                    <input
                      value={bloc.fond}
                      onChange={(event) =>
                        modifierBloc("fond", event.target.value)
                      }
                    />
                  </div>
                </>
              )}

              <label>Couleur d'accent</label>
              <div className="studio-color-row">
                <input
                  type="color"
                  value={bloc.couleur}
                  onChange={(event) =>
                    modifierBloc("couleur", event.target.value)
                  }
                />
                <input
                  value={bloc.couleur}
                  onChange={(event) =>
                    modifierBloc("couleur", event.target.value)
                  }
                />
              </div>

              <label>Couleur du texte</label>
              <input
                type="color"
                value={bloc.texteCouleur}
                onChange={(event) =>
                  modifierBloc("texteCouleur", event.target.value)
                }
              />

              {bloc.typeFond === "glass" && (
                <>
                  <label>Transparence · {bloc.transparence}%</label>
                  <input
                    type="range"
                    min="5"
                    max="85"
                    value={bloc.transparence}
                    onChange={(event) =>
                      modifierBloc("transparence", Number(event.target.value))
                    }
                  />
                  <label>Flou du verre · {bloc.flou}px</label>
                  <input
                    type="range"
                    min="0"
                    max="35"
                    value={bloc.flou}
                    onChange={(event) =>
                      modifierBloc("flou", Number(event.target.value))
                    }
                  />
                </>
              )}

              {bloc.typeFond !== "transparent" &&
                !config.theme.sansCadre && (
                  <>
                    <label>Arrondi des coins · {bloc.rayon}px</label>
                    <input
                      type="range"
                      min="0"
                      max="40"
                      value={bloc.rayon}
                      onChange={(event) =>
                        modifierBloc("rayon", Number(event.target.value))
                      }
                    />

                    <label>Intensité de l'ombre · {bloc.ombre}%</label>
                    <input
                      type="range"
                      min="0"
                      max="80"
                      value={bloc.ombre}
                      onChange={(event) =>
                        modifierBloc("ombre", Number(event.target.value))
                      }
                    />
                  </>
                )}

              {bloc.typeFond === "transparent" && (
                <p className="studio-hint">
                  Cette section prend directement le fond de la page : ni
                  bordure, ni ombre, ni arrondi.
                </p>
              )}

              <label>Espacement intérieur · {bloc.marge}px</label>
              <input
                type="range"
                min="8"
                max="64"
                value={bloc.marge}
                onChange={(event) =>
                  modifierBloc("marge", Number(event.target.value))
                }
              />

              <button
                type="button"
                className="studio-delete"
                onClick={supprimerBloc}
                disabled={config.blocs.length <= 1 || enregistrement}
              >
                <Trash2 size={15} /> Supprimer cette section
              </button>
            </div>
          )}
        </aside>
      </div>

      {message && <div className="studio-status">{message}</div>}
    </div>
  )
}
