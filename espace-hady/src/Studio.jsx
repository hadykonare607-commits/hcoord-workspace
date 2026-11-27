
import { useEffect, useState } from "react"
import {
  ArrowLeft, Undo2, Redo2, Monitor, Tablet, Smartphone,
  Save, Layers, Type, Image, ShoppingBag, MessageSquare,
  Mail, Plus, Trash2, Palette, Sparkles, LayoutTemplate,
  Eye, Settings2
} from "lucide-react"
import "./Studio.css"

const BLOCS = [
  { id: "hero", nom: "Bannière principale", icon: Image },
  { id: "produits", nom: "Grille de produits", icon: ShoppingBag },
  { id: "texte", nom: "Bloc de texte", icon: Type },
  { id: "avis", nom: "Témoignages", icon: MessageSquare },
  { id: "contact", nom: "Contact", icon: Mail },
]

const NOUVEAU_BLOC = {
  hero: {
    titre: "Une expérience unique.",
    texte: "Présentez votre univers et vos produits.",
    fond: "#17121f",
    couleur: "#e879b0",
    texteCouleur: "#ffffff",
    typeFond: "gradient",
    transparence: 18,
    flou: 16,
    rayon: 20,
    ombre: 35,
    marge: 32,
  },
  produits: {
    titre: "Nos collections",
    texte: "Découvrez nos produits.",
    fond: "#201925",
    couleur: "#e879b0",
    texteCouleur: "#ffffff",
    typeFond: "solid",
    transparence: 100,
    flou: 0,
    rayon: 14,
    ombre: 20,
    marge: 24,
  },
  texte: {
    titre: "Notre histoire",
    texte: "Racontez ici l'histoire de votre marque.",
    fond: "#211b26",
    couleur: "#e879b0",
    texteCouleur: "#ffffff",
    typeFond: "glass",
    transparence: 25,
    flou: 18,
    rayon: 18,
    ombre: 25,
    marge: 24,
  },
  avis: {
    titre: "Ils nous font confiance",
    texte: "Découvrez les avis de nos clients.",
    fond: "#211b26",
    couleur: "#e879b0",
    texteCouleur: "#ffffff",
    typeFond: "glass",
    transparence: 25,
    flou: 18,
    rayon: 18,
    ombre: 25,
    marge: 24,
  },
  contact: {
    titre: "Parlons de votre projet",
    texte: "Contactez-nous pour en savoir plus.",
    fond: "#211b26",
    couleur: "#e879b0",
    texteCouleur: "#ffffff",
    typeFond: "gradient",
    transparence: 100,
    flou: 0,
    rayon: 18,
    ombre: 25,
    marge: 24,
  },
}

function couleurAvecAlpha(hex, alpha) {
  const propre = hex.replace("#", "")
  const complet = propre.length === 3
    ? propre.split("").map((c) => c + c).join("")
    : propre
  const n = Number.parseInt(complet, 16)
  if (Number.isNaN(n)) return `rgba(30,20,35,${alpha})`
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`
}

export default function Studio({
  projet,
  template,
  onModifier,
  onRetour,
  onSauvegarder,
  message,
}) {
  
const [blocs, setBlocs] = useState(() => {
  const existants = projet?.blocs

  if (Array.isArray(existants) && existants.length > 0) {
    return existants
  }

  return ["hero", "produits"].map((type, index) => ({
    id: `${type}-${index}`,
    type,
    ...NOUVEAU_BLOC[type],
  }))
})


  const [selection, setSelection] = useState(0)
  const [mode, setMode] = useState("desktop")
  const [onglet, setOnglet] = useState("style")
  const [historique, setHistorique] = useState([])
  const [futur, setFutur] = useState([])

  const bloc = blocs[selection] || blocs[0]

  function enregistrerBlocs(nouveaux) {
    setHistorique((h) => [...h, blocs].slice(-30))
    setFutur([])
    setBlocs(nouveaux)
    onModifier("blocs", nouveaux)
  }

  function modifierBloc(champ, valeur) {
    enregistrerBlocs(
      blocs.map((b, i) =>
        i === selection ? { ...b, [champ]: valeur } : b
      )
    )
  }

  function ajouterBloc(type) {
    const nouveau = {
      id: `${type}-${Date.now()}`,
      type,
      ...NOUVEAU_BLOC[type],
    }
    enregistrerBlocs([...blocs, nouveau])
    setSelection(blocs.length)
  }

  function supprimerBloc() {
    if (blocs.length <= 1) return
    const suivants = blocs.filter((_, i) => i !== selection)
    enregistrerBlocs(suivants)
    setSelection(Math.max(0, selection - 1))
  }

  function annuler() {
    if (!historique.length) return
    const precedent = historique[historique.length - 1]
    setFutur((f) => [...f, blocs])
    setHistorique((h) => h.slice(0, -1))
    setBlocs(precedent)
    onModifier("blocs", precedent)
    setSelection(Math.min(selection, precedent.length - 1))
  }

  function retablir() {
    if (!futur.length) return
    const suivant = futur[futur.length - 1]
    setHistorique((h) => [...h, blocs])
    setFutur((f) => f.slice(0, -1))
    setBlocs(suivant)
    onModifier("blocs", suivant)
    setSelection(Math.min(selection, suivant.length - 1))
  }

  function styleBloc(b) {
    const fond = b.typeFond === "glass"
      ? couleurAvecAlpha(b.fond, b.transparence / 100)
      : b.typeFond === "gradient"
        ? `radial-gradient(circle at 10% 10%, ${b.couleur}70, transparent 45%), linear-gradient(135deg, ${b.fond}, #0b0b12)`
        : b.fond

    return {
      background: fond,
      color: b.texteCouleur,
      border: `1px solid ${couleurAvecAlpha(b.couleur, 0.35)}`,
      borderRadius: `${b.rayon}px`,
      padding: `${b.marge}px`,
      boxShadow: `0 16px 45px ${couleurAvecAlpha("#000000", b.ombre / 100)}`,
      backdropFilter: b.typeFond === "glass" ? `blur(${b.flou}px)` : "none",
      WebkitBackdropFilter: b.typeFond === "glass" ? `blur(${b.flou}px)` : "none",
      transition: "background 180ms, box-shadow 180ms, border-radius 180ms",
      overflow: "hidden",
    }
  }

  if (!projet || !template) return null

  return (
    <div className="studio">
      <header className="studio-topbar">
        <button className="studio-icon-btn" onClick={onRetour} title="Retour">
          <ArrowLeft size={18} />
        </button>

        <div className="studio-project">
          <strong>{projet.nom || "Ma boutique"}</strong>
          <span>Studio visuel · Enregistrement local</span>
        </div>

        <div className="studio-top-actions">
          <button className="studio-icon-btn" onClick={annuler} disabled={!historique.length} title="Annuler">
            <Undo2 size={17} />
          </button>
          <button className="studio-icon-btn" onClick={retablir} disabled={!futur.length} title="Rétablir">
            <Redo2 size={17} />
          </button>
          <div className="studio-separator" />
          {[
            ["desktop", Monitor],
            ["tablet", Tablet],
            ["mobile", Smartphone],
          ].map(([valeur, Icone]) => (
            <button
              key={valeur}
              className={`studio-icon-btn ${mode === valeur ? "selected" : ""}`}
              onClick={() => setMode(valeur)}
              title={`Aperçu ${valeur}`}
            >
              <Icone size={17} />
            </button>
          ))}
          <button className="studio-save" onClick={onSauvegarder}>
            <Save size={16} /> Sauvegarder
          </button>
        </div>
      </header>

      <div className="studio-workspace">
        <aside className="studio-library">
          <div className="studio-panel-title">
            <Layers size={17} /> Bibliothèque
          </div>
          <p className="studio-hint">Ajoute des sections à ton site.</p>

          {BLOCS.map(({ id, nom, icon: Icone }) => (
            <button key={id} className="studio-block-option" onClick={() => ajouterBloc(id)}>
              <Icone size={17} />
              <span>{nom}</span>
              <Plus size={15} />
            </button>
          ))}

          <div className="studio-library-divider" />
          <div className="studio-panel-title">
            <LayoutTemplate size={16} /> Structure
          </div>

          {blocs.map((b, i) => (
            <button
              key={b.id}
              className={`studio-layer ${i === selection ? "active" : ""}`}
              onClick={() => setSelection(i)}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              <span>{BLOCS.find((item) => item.id === b.type)?.nom || b.type}</span>
            </button>
          ))}
        </aside>

        <main className="studio-canvas-area">
          <div className="studio-canvas-toolbar">
            <span><Eye size={15} /> Aperçu du site</span>
            <span>{mode === "desktop" ? "Ordinateur" : mode === "tablet" ? "Tablette" : "Mobile"}</span>
          </div>

          <div className="studio-canvas-scroll">
            <div className={`studio-page studio-page-${mode}`}>
              <header className="studio-site-header">
                <strong>{projet.nom || template.nom}</strong>
                <nav>
                  {(projet.sections || template.sections || []).slice(0, mode === "mobile" ? 2 : 4).map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </nav>
              </header>

              {blocs.map((b, i) => (
                <section
                  key={b.id}
                  className={`studio-preview-block ${selection === i ? "focused" : ""}`}
                  style={styleBloc(b)}
                  onClick={() => setSelection(i)}
                >
                  {selection === i && <span className="studio-selected-label">Section sélectionnée</span>}

                  {b.type === "hero" && (
                    <div className={`studio-hero-content studio-hero-${mode}`}>
                      <div>
                        <span className="studio-kicker" style={{ color: b.couleur }}>
                          {template.categorie}
                        </span>
                        <h1>{b.titre}</h1>
                        <p>{b.texte}</p>
                        <button style={{ background: b.couleur }}>
                          {projet.bouton || template.bouton}
                        </button>
                      </div>
                      <img src={template.heroImage} alt="Image principale du site" />
                    </div>
                  )}

                  {b.type === "produits" && (
                    <>
                      <h2>{b.titre}</h2>
                      <p>{b.texte}</p>
                      <div className="studio-products">
                        {template.produits.map((p) => (
                          <article key={p.nom}>
                            <img src={p.image} alt={p.nom} loading="lazy" />
                            <strong>{p.nom}</strong>
                          </article>
                        ))}
                      </div>
                    </>
                  )}

                  {b.type === "texte" && (
                    <div className="studio-text-section">
                      <Sparkles size={22} color={b.couleur} />
                      <h2>{b.titre}</h2>
                      <p>{b.texte}</p>
                    </div>
                  )}

                  {b.type === "avis" && (
                    <div className="studio-text-section">
                      <MessageSquare size={22} color={b.couleur} />
                      <h2>{b.titre}</h2>
                      <p>« {b.texte} »</p>
                      <span>— Avis client à personnaliser</span>
                    </div>
                  )}

                  {b.type === "contact" && (
                    <div className="studio-text-section">
                      <Mail size={22} color={b.couleur} />
                      <h2>{b.titre}</h2>
                      <p>{b.texte}</p>
                      <button style={{ background: b.couleur }}>Nous contacter</button>
                    </div>
                  )}
                </section>
              ))}

              <footer className="studio-site-footer">
                © {new Date().getFullYear()} {projet.nom || template.nom}
              </footer>
            </div>
          </div>
        </main>

        <aside className="studio-properties">
          <div className="studio-panel-title">
            <Settings2 size={17} /> Propriétés
          </div>

          <div className="studio-property-tabs">
            <button className={onglet === "contenu" ? "active" : ""} onClick={() => setOnglet("contenu")}>
              Contenu
            </button>
            <button className={onglet === "style" ? "active" : ""} onClick={() => setOnglet("style")}>
              <Palette size={14} /> Style
            </button>
          </div>

          {!bloc ? (
            <p className="studio-hint">Sélectionne une section du site.</p>
          ) : onglet === "contenu" ? (
            <div className="studio-property-group">
              <label>Titre</label>
              <textarea value={bloc.titre} onChange={(e) => modifierBloc("titre", e.target.value)} rows={3} />
              <label>Texte</label>
              <textarea value={bloc.texte} onChange={(e) => modifierBloc("texte", e.target.value)} rows={4} />
              <label>Nom de la boutique</label>
              <input value={projet.nom || ""} onChange={(e) => onModifier("nom", e.target.value)} />
              <label>Texte du bouton</label>
              <input value={projet.bouton || ""} onChange={(e) => onModifier("bouton", e.target.value)} />
            </div>
          ) : (
            <div className="studio-property-group">
              <label>Type d'arrière-plan</label>
              <select value={bloc.typeFond} onChange={(e) => modifierBloc("typeFond", e.target.value)}>
                <option value="solid">Couleur unie</option>
                <option value="gradient">Dégradé rose et noir</option>
                <option value="glass">Verre dépoli</option>
              </select>

              <label>Couleur de fond</label>
              <div className="studio-color-row">
                <input type="color" value={bloc.fond} onChange={(e) => modifierBloc("fond", e.target.value)} />
                <input value={bloc.fond} onChange={(e) => modifierBloc("fond", e.target.value)} />
              </div>

              <label>Couleur d'accent</label>
              <div className="studio-color-row">
                <input type="color" value={bloc.couleur} onChange={(e) => modifierBloc("couleur", e.target.value)} />
                <input value={bloc.couleur} onChange={(e) => modifierBloc("couleur", e.target.value)} />
              </div>

              <label>Couleur du texte</label>
              <input type="color" value={bloc.texteCouleur} onChange={(e) => modifierBloc("texteCouleur", e.target.value)} />

              {bloc.typeFond === "glass" && (
                <>
                  <label>Transparence · {bloc.transparence}%</label>
                  <input type="range" min="5" max="85" value={bloc.transparence} onChange={(e) => modifierBloc("transparence", Number(e.target.value))} />
                  <label>Flou du verre · {bloc.flou}px</label>
                  <input type="range" min="0" max="35" value={bloc.flou} onChange={(e) => modifierBloc("flou", Number(e.target.value))} />
                </>
              )}

              <label>Arrondi des coins · {bloc.rayon}px</label>
              <input type="range" min="0" max="40" value={bloc.rayon} onChange={(e) => modifierBloc("rayon", Number(e.target.value))} />

              <label>Intensité de l'ombre · {bloc.ombre}%</label>
              <input type="range" min="0" max="80" value={bloc.ombre} onChange={(e) => modifierBloc("ombre", Number(e.target.value))} />

              <label>Espacement intérieur · {bloc.marge}px</label>
              <input type="range" min="8" max="64" value={bloc.marge} onChange={(e) => modifierBloc("marge", Number(e.target.value))} />

              <button className="studio-delete" onClick={supprimerBloc} disabled={blocs.length <= 1}>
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
