
import { useEffect, useState } from "react"
import "./index.css"
import Studio from "./Studio"


const TEMPLATES = [
  {
    id: "mode",
    nom: "Maison Élégance",
    categorie: "Mode",
    description: "Boutique de mode premium et raffinée.",
    couleur: "#c98282",
    fond: "#fff8f4",
    titre: "L'élégance, tout simplement.",
    sousTitre: "Des pièces intemporelles pour révéler votre style.",
    bouton: "Découvrir la collection",
    sections: ["Accueil", "Collection", "À propos", "Contact"],
    heroImage:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85",
    produits: [
      {
        nom: "Collection intemporelle",
        image:
          "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=500&q=80",
      },
      {
        nom: "Élégance urbaine",
        image:
          "https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=500&q=80",
      },
      {
        nom: "Style essentiel",
        image:
          "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=500&q=80",
      },
    ],
  },
  {
    id: "beaute",
    nom: "Pure Beauty",
    categorie: "Beauté",
    description: "Un univers cosmétique doux et luxueux.",
    couleur: "#c36b9b",
    fond: "#fff5fa",
    titre: "Révélez votre beauté.",
    sousTitre: "Des rituels de beauté pensés pour vous.",
    bouton: "Explorer nos soins",
    sections: ["Accueil", "Nos produits", "Notre histoire", "Contact"],
    heroImage:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1200&q=85",
    produits: [
      {
        nom: "Rituel éclat",
        image:
          "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=500&q=80",
      },
      {
        nom: "Soin quotidien",
        image:
          "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=500&q=80",
      },
      {
        nom: "Collection douceur",
        image:
          "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=500&q=80",
      },
    ],
  },
  {
    id: "agence",
    nom: "Studio Créatif",
    categorie: "Services",
    description: "Un site élégant pour une agence moderne.",
    couleur: "#d9ae67",
    fond: "#111318",
    titre: "Donnez vie à vos idées.",
    sousTitre: "Nous transformons vos ambitions en expériences mémorables.",
    bouton: "Parlons de votre projet",
    sections: ["Accueil", "Services", "Projets", "Contact"],
    heroImage:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85",
    produits: [
      {
        nom: "Identité visuelle",
        image:
          "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=500&q=80",
      },
      {
        nom: "Design digital",
        image:
          "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=500&q=80",
      },
      {
        nom: "Direction créative",
        image:
          "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=500&q=80",
      },
    ],
  },
]

const CLE_PROJETS = "espaceHady_projets"

function lireProjets() {
  try {
    const donnees = localStorage.getItem(CLE_PROJETS)
    return donnees ? JSON.parse(donnees) : []
  } catch {
    return []
  }
}

function creerProjet(template) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    templateId: template.id,
    nom: template.nom,
    titre: template.titre,
    sousTitre: template.sousTitre,
    bouton: template.bouton,
    couleur: template.couleur,
    fond: template.fond,
    sections: [...template.sections],
    dateModification: new Date().toISOString(),
  }
}


function ApercuSite({ projet, template, mode = "desktop" }) {
  const modele =
    template ||
    TEMPLATES.find((t) => t.id === projet?.templateId) ||
    TEMPLATES[0]

  if (!projet || !modele) return null

  const sombre = projet.templateId === "agence"
  const fond = projet.fond || modele.fond || "#ffffff"
  const couleur = projet.couleur || modele.couleur || "#ed4b9b"
  const texte = projet.texte || (sombre ? "#ffffff" : "#292323")

  const sections = Array.isArray(projet.sections)
    ? projet.sections
    : []

  const produits = Array.isArray(modele.produits)
    ? modele.produits
    : []

  return (
    <div
      style={{
        width: "100%",
        overflow: "hidden",
        borderRadius: 12,
        background: fond,
        color: texte,
        fontFamily: "Arial, sans-serif",
        boxSizing: "border-box",
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
          padding: mode === "mobile" ? 16 : "20px 28px",
          borderBottom: "1px solid #88888830",
          flexWrap: "wrap",
        }}
      >
        <strong style={{ fontFamily: "Georgia, serif", fontSize: 18 }}>
          {projet.nom || modele.nom}
        </strong>

        <nav
          style={{
            display: "flex",
            gap: 14,
            flexWrap: "wrap",
            fontSize: 11,
          }}
        >
          {sections.map((section) => (
            <span key={section}>{section}</span>
          ))}
        </nav>
      </header>

      <section
        style={{
          display: "grid",
          gridTemplateColumns:
            mode === "mobile" ? "1fr" : "1fr 1fr",
          minHeight: mode === "mobile" ? 0 : 330,
        }}
      >
        <div
          style={{
            padding: mode === "mobile" ? 24 : "45px 32px",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center",
            gap: 15,
            boxSizing: "border-box",
          }}
        >
          <span
            style={{
              color: couleur,
              fontSize: 11,
              letterSpacing: 2,
              fontWeight: 700,
              textTransform: "uppercase",
            }}
          >
            {modele.categorie}
          </span>

          <h1
            style={{
              margin: 0,
              fontFamily: "Georgia, serif",
              fontSize: mode === "mobile" ? 36 : 48,
              fontWeight: 500,
              lineHeight: 1.08,
              overflowWrap: "anywhere",
            }}
          >
            {projet.titre || "Votre titre"}
          </h1>

          <p style={{ margin: 0, lineHeight: 1.8, fontSize: 14 }}>
            {projet.sousTitre || "Présentez votre activité ici."}
          </p>

          <button
            type="button"
            style={{
              marginTop: 8,
              padding: "13px 18px",
              border: 0,
              borderRadius: 4,
              background: couleur,
              color: "#171717",
              fontWeight: 700,
              fontSize: 12,
              cursor: "default",
            }}
          >
            {projet.bouton || "Découvrir"}
          </button>
        </div>

        <img
          src={modele.heroImage}
          alt={`Visuel principal de ${projet.nom || modele.nom}`}
          style={{
            width: "100%",
            height: mode === "mobile" ? 250 : "100%",
            minHeight: mode === "mobile" ? 250 : 330,
            objectFit: "cover",
            display: "block",
          }}
        />
      </section>

      <section style={{ padding: mode === "mobile" ? 20 : 28 }}>
        <h2
          style={{
            textAlign: "center",
            fontFamily: "Georgia, serif",
            fontWeight: 500,
            fontSize: 25,
            margin: "8px 0 24px",
          }}
        >
          {projet.templateId === "mode"
            ? "Une allure qui vous ressemble"
            : projet.templateId === "beaute"
              ? "Votre rituel, votre moment"
              : "Nos expertises"}
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              mode === "mobile" ? "1fr" : "repeat(3, minmax(0, 1fr))",
            gap: 18,
          }}
        >
          {produits.map((item) => (
            <article key={item.nom} style={{ minWidth: 0 }}>
              <img
                src={item.image}
                alt={item.nom}
                loading="lazy"
                style={{
                  display: "block",
                  width: "100%",
                  height: mode === "mobile" ? 220 : 160,
                  objectFit: "cover",
                  borderRadius: 5,
                }}
              />
              <h3
                style={{
                  fontFamily: "Georgia, serif",
                  fontWeight: 500,
                  fontSize: 16,
                  marginBottom: 5,
                }}
              >
                {item.nom}
              </h3>
            </article>
          ))}
        </div>
      </section>

      <footer
        style={{
          padding: 22,
          textAlign: "center",
          borderTop: "1px solid #88888830",
          fontSize: 12,
        }}
      >
        © {new Date().getFullYear()} {projet.nom || modele.nom}
      </footer>
    </div>
  )
}


function App() {
  const [projets, setProjets] = useState(lireProjets)
  const [vue, setVue] = useState("templates")
  const [projetActifId, setProjetActifId] = useState(null)
  const [modeApercu, setModeApercu] = useState("desktop")
  const [message, setMessage] = useState("")

  const projetActif = projets.find((p) => p.id === projetActifId)
  const templateActif = TEMPLATES.find(
    (t) => t.id === projetActif?.templateId
  )

  useEffect(() => {
    try {
      localStorage.setItem(CLE_PROJETS, JSON.stringify(projets))
    } catch (erreur) {
      console.error("Erreur de sauvegarde :", erreur)
      setMessage("Sauvegarde impossible : espace de stockage insuffisant.")
    }
  }, [projets])

  function nouveauProjet(template) {
    const projet = creerProjet(template)
    setProjets((anciens) => [...anciens, projet])
    setProjetActifId(projet.id)
    setVue("editeur")
    setMessage("")
  }

  function modifierProjet(champ, valeur) {
    setProjets((anciens) =>
      anciens.map((p) =>
        p.id === projetActifId
          ? {
              ...p,
              [champ]: valeur,
              dateModification: new Date().toISOString(),
            }
          : p
      )
    )
  }

  function supprimerProjet(id) {
    if (!window.confirm("Supprimer définitivement ce projet ?")) return

    setProjets((anciens) => anciens.filter((p) => p.id !== id))

    if (projetActifId === id) {
      setProjetActifId(null)
      setVue("projets")
    }
  }

  function ouvrirProjet(projet) {
    setProjetActifId(projet.id)
    setVue("editeur")
    setMessage("")
  }

  function revenirAuxProjets() {
    setProjetActifId(null)
    setVue("projets")
  }

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">H.</span>
          <span>Espace Hady</span>
        </div>

        <p className="nav-label">CONSTRUCTEUR DE SITES</p>

        <nav className="navigation">
          <button
            className={`nav-link ${vue === "templates" ? "active" : ""}`}
            onClick={() => setVue("templates")}
          >
            ▦ Templates
          </button>

          <button
            className={`nav-link ${vue === "projets" ? "active" : ""}`}
            onClick={() => setVue("projets")}
          >
            ▣ Mes projets
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="avatar">H</div>
          <div>
            <strong>Espace Hady</strong>
            <p>Website Builder</p>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">ESPACE DE CRÉATION</p>
            <h1>
              {vue === "templates"
                ? "Choisir un template"
                : vue === "projets"
                  ? "Mes projets"
                  : "Éditeur de site"}
            </h1>
          </div>

          <button
            className="primary-button"
            onClick={() => setVue("templates")}
          >
            + Nouveau site
          </button>
        </header>

        {message && (
          <p role="status" style={{ padding: 12 }}>
            {message}
          </p>
        )}

        {vue === "templates" && (
          <section className="stores-section">
            <div className="welcome">
              <div>
                <p className="eyebrow">TON IDÉE. TON SITE. TON UNIVERS.</p>
                <h2>Crée ton site sans coder.</h2>
                <p>
                  Choisis un modèle, personnalise-le et construis ton univers
                  en quelques étapes.
                </p>
              </div>
            </div>

            <div className="section-heading">
              <div>
                <h2>Templates disponibles</h2>
                <p>Choisis un modèle pour démarrer ton projet.</p>
              </div>
            </div>

            
{TEMPLATES.map((template) => (
  <article
    key={template.id}
    style={{
      minWidth: 0,
      overflow: "hidden",
      borderRadius: 16,
      border: "1px solid rgba(180,180,200,0.22)",
      background: "#171923",
      boxShadow: "0 12px 35px rgba(0,0,0,0.18)",
    }}
  >
    {/* Aperçu miniature du site */}
    <div
      style={{
        margin: 10,
        overflow: "hidden",
        borderRadius: 10,
        background: template.fond,
        color: template.id === "agence" ? "#716c6c" : "#252020",
      }}
    >
      <div
        style={{
          padding: "12px 14px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
          fontSize: 10,
          borderBottom: "1px solid #88888825",
        }}
      >
        <strong>{template.nom}</strong>
        <span>{template.categorie}</span>
        <span>☰</span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 0.85fr",
          minHeight: 190,
        }}
      >
        <div
          style={{
            padding: "22px 12px 18px 16px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "flex-start",
            gap: 10,
          }}
        >
          <p
            style={{
              margin: 0,
              color: template.couleur,
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: 1.5,
              textTransform: "uppercase",
            }}
          >
            {template.categorie}
          </p>

          <h3
            style={{
              margin: 0,
              fontFamily: "Georgia, serif",
              fontSize: 23,
              lineHeight: 1.12,
              fontWeight: 500,
            }}
          >
            {template.titre}
          </h3>

          <p
            style={{
              margin: 0,
              fontSize: 10,
              lineHeight: 1.6,
              opacity: 0.8,
            }}
          >
            {template.sousTitre}
          </p>

          <span
            style={{
              display: "inline-block",
              padding: "9px 11px",
              background: template.couleur,
              color: "#171717",
              borderRadius: 4,
              fontSize: 9,
              fontWeight: 700,
            }}
          >
            {template.bouton}
          </span>
        </div>

        <img
          src={template.heroImage}
          alt={`Aperçu du template ${template.nom}`}
          loading="lazy"
          style={{
            width: "100%",
            height: "100%",
            minHeight: 190,
            objectFit: "cover",
          }}
        />
      </div>

      <div
        style={{
          padding: "14px 12px",
          background: template.id === "agence" ? "#191b22" : "#7d7575",
          color: template.id === "agence" ? "#efd0d0" : "#252020",
        }}
      >
        <p
          style={{
            margin: "0 0 10px",
            textAlign: "center",
            fontFamily: "Georgia, serif",
            fontSize: 16,
          }}
        >
          {template.id === "mode"
            ? "Une allure qui vous ressemble"
            : template.id === "beaute"
              ? "Votre rituel, votre moment"
              : "Nos expertises"}
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 7,
          }}
        >
          {template.produits.map((item) => (
            <div key={item.nom} style={{ minWidth: 0 }}>
              <img
                src={item.image}
                alt={item.nom}
                loading="lazy"
                style={{
                  width: "100%",
                  height: 65,
                  objectFit: "cover",
                  borderRadius: 4,
                  display: "block",
                }}
              />
              <p
                style={{
                  margin: "6px 0 0",
                  fontSize: 9,
                  lineHeight: 1.4,
                }}
              >
                {item.nom}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Informations du template */}
    <div style={{ padding: "10px 14px 16px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        <h3 style={{ margin: 0, fontSize: 16 }}>{template.nom}</h3>

        <span
          style={{
            fontSize: 11,
            color: template.couleur,
            border: `1px solid ${template.couleur}70`,
            padding: "5px 9px",
            borderRadius: 20,
          }}
        >
          {template.categorie}
        </span>
      </div>

      <p
        style={{
          color: "#8a8b99",
          fontSize: 12,
          lineHeight: 1.6,
          margin: "9px 0 14px",
        }}
      >
        {template.description}
      </p>

      <button
        className="primary-button"
        style={{ width: "100%", justifyContent: "center" }}
        onClick={() => nouveauProjet(template)}
      >
        Utiliser ce template →
      </button>
    </div>
  </article>
))}

          </section>
        )}

      
{vue === "editeur" && projetActif && templateActif && (
  <Studio
    projet={projetActif}
    template={templateActif}
    onModifier={modifierProjet}
    onRetour={revenirAuxProjets}
    onSauvegarder={() => {
      setMessage("Projet sauvegardé dans ce navigateur.")
    }}
    message={message}
  />
)}


        <footer className="footer">
          Espace Hady <span>•</span> Website Builder
        </footer>
      </main>
    </div>
  )
}

export default App
