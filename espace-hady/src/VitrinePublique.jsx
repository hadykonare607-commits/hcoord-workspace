import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  Menu,
  X,
  Search,
  ArrowLeft,
  ArrowUpRight,
  Sun,
  Moon,
} from "lucide-react"
import { supabase } from "./supabase"
import {
  PAGES_VITRINE,
  normaliserConfig,
  styleBloc,
  fondPageVitrine,
  lienPage,
  lienProduit,
  lienWhatsapp,
  lienReseau,
  paletteVitrine,
} from "./vitrine"
import { formatMontant, initiales, nombre } from "./backoffice"
import { BlocVitrine } from "./VitrineBloc"
import "./VitrineBloc.css"
import "./VitrinePublique.css"

const ANNEE = new Date().getFullYear()

const TITRES_PAGES = {
  accueil: "Accueil",
  boutique: "Boutique",
  services: "Services",
  realisations: "Réalisations",
  apropos: "À propos",
  faq: "FAQ",
  contact: "Contact",
}

function mouvementReduit() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

function lireRoute() {
  if (typeof window === "undefined") {
    return { page: "accueil", produit: "", cat: "" }
  }
  const params = new URLSearchParams(window.location.search)
  const page = params.get("page") || "accueil"
  const produit = params.get("p") || ""
  const cat = params.get("cat") || ""
  if (page === "produit") return { page: "produit", produit, cat: "" }
  return { page, produit: "", cat: page === "boutique" ? cat : "" }
}

function prixEffectif(produit) {
  const normal = nombre(produit.prix)
  const promo = nombre(produit.prix_promotionnel)
  const enPromo = promo > 0 && promo < normal
  return { normal, promo, enPromo, prix: enPromo ? promo : normal }
}

function trierProduits(produits, tri) {
  const liste = [...produits]
  if (tri === "prix-asc") {
    return liste.sort((a, b) => prixEffectif(a).prix - prixEffectif(b).prix)
  }
  if (tri === "prix-desc") {
    return liste.sort((a, b) => prixEffectif(b).prix - prixEffectif(a).prix)
  }
  if (tri === "nom") {
    return liste.sort((a, b) => a.nom.localeCompare(b.nom, "fr"))
  }
  return liste
}

/* ------------------------------------------------------------------ */
/* FICHE PRODUIT                                                       */
/* ------------------------------------------------------------------ */

function CarteLiee({ produit, boutique, onProduit }) {
  const { normal, prix, enPromo } = prixEffectif(produit)

  return (
    <a
      className="vt-liee"
      href={lienProduit(boutique, produit)}
      onClick={(event) => onProduit(produit, event)}
    >
      <span className="vt-liee-visuel">
        {produit.image_url ? (
          <img src={produit.image_url} alt={produit.nom} loading="lazy" />
        ) : (
          <span className="vt-produit-initiales">{initiales(produit.nom)}</span>
        )}
      </span>
      <span className="vt-liee-corps">
        <strong>{produit.nom}</strong>
        <span>
          {formatMontant(prix, boutique.devise || "XOF")}
          {enPromo && <s>{formatMontant(normal, boutique.devise || "XOF")}</s>}
        </span>
      </span>
    </a>
  )
}

function PageProduit({
  produit,
  boutique,
  produits,
  categories,
  onProduit,
  aller,
}) {
  const devise = boutique.devise || "XOF"
  const { normal, prix, enPromo } = prixEffectif(produit)
  const stock = nombre(produit.stock)
  const categorie = categories.find(
    (element) => element.id === produit.categorie_id
  )
  const remise = enPromo ? Math.round(((normal - prix) / normal) * 100) : 0
  const whatsapp = lienWhatsapp(
    boutique,
    `Bonjour ${boutique.nom}, je souhaite commander « ${produit.nom} ».`
  )

  const liees = produits
    .filter((element) => element.id !== produit.id)
    .sort((a, b) => {
      const memeA = a.categorie_id === produit.categorie_id ? 0 : 1
      const memeB = b.categorie_id === produit.categorie_id ? 0 : 1
      return memeA - memeB
    })
    .slice(0, 3)

  return (
    <div className="vt-produit-page">
      <nav className="vt-fil" aria-label="Fil d'Ariane">
        <a href={lienPage(boutique, "accueil")} onClick={aller("accueil")}>
          Accueil
        </a>
        <span>/</span>
        <a href={lienPage(boutique, "boutique")} onClick={aller("boutique")}>
          Boutique
        </a>
        <span>/</span>
        <strong>{produit.nom}</strong>
      </nav>

      <div className="vt-produit-page-grille">
        <div className="vt-produit-page-visuel">
          {produit.image_url ? (
            <img src={produit.image_url} alt={produit.nom} />
          ) : (
            <span className="vt-produit-initiales">
              {initiales(produit.nom)}
            </span>
          )}
          {enPromo && <span className="vt-promo">-{remise}%</span>}
          {stock <= 0 && <span className="vt-rupture-badge">Rupture</span>}
        </div>

        <div className="vt-produit-page-infos">
          {categorie && (
            <span
              className="vt-kicker"
              style={{ color: "var(--vt-accent-texte)" }}
            >
              <i
                className="vt-kicker-dot"
                style={{ background: "var(--vt-accent)" }}
              />
              {categorie.nom}
            </span>
          )}

          <h1>{produit.nom}</h1>

          <div className="vt-produit-page-prix">
            <strong>{formatMontant(prix, devise)}</strong>
            {enPromo && <s>{formatMontant(normal, devise)}</s>}
            <span className={stock > 0 ? "vt-stock" : "vt-rupture"}>
              {stock > 0
                ? stock <= 3
                  ? `Plus que ${stock} en stock`
                  : "En stock"
                : "Épuisé"}
            </span>
          </div>

          {produit.description && (
            <p className="vt-produit-page-description">{produit.description}</p>
          )}

          <div className="vt-produit-page-actions">
            {stock > 0 && whatsapp ? (
              <a
                className="vt-btn vt-btn-glow vt-btn-large"
                href={whatsapp}
                target="_blank"
                rel="noreferrer"
                style={{ background: "var(--vt-accent)" }}
              >
                Commander sur WhatsApp
                <ArrowUpRight size={16} />
              </a>
            ) : (
              <span className="vt-btn vt-btn-large vt-btn-ghost desactive">
                {stock > 0 ? "Commande indisponible" : "Produit épuisé"}
              </span>
            )}

            <button
              type="button"
              className="vt-btn vt-btn-ghost vt-btn-large"
              onClick={aller("boutique")}
            >
              <ArrowLeft size={15} /> Retour à la boutique
            </button>
          </div>

          <dl className="vt-produit-page-meta">
            {boutique.livraison_texte && (
              <>
                <dt>Livraison</dt>
                <dd>{boutique.livraison_texte}</dd>
              </>
            )}
            {boutique.telephone && (
              <>
                <dt>Téléphone</dt>
                <dd>{boutique.telephone}</dd>
              </>
            )}
            <dt>Commande</dt>
            <dd>Directement sur WhatsApp, sans compte à créer.</dd>
          </dl>
        </div>
      </div>

      {liees.length > 0 && (
        <section className="vt-liees">
          <header className="vt-section-tete">
            <h2 className="vt-titre">Vous aimerez aussi</h2>
            <a
              className="vt-lien-discret"
              href={lienPage(boutique, "boutique")}
              onClick={aller("boutique")}
            >
              Tout voir
            </a>
          </header>
          <div className="vt-liees-grille">
            {liees.map((element) => (
              <CarteLiee
                key={element.id}
                produit={element}
                boutique={boutique}
                onProduit={onProduit}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* PAGE PUBLIQUE                                                       */
/* ------------------------------------------------------------------ */

export default function VitrinePublique({ identifiant }) {
  const [donnees, setDonnees] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)
  const [route, setRoute] = useState(lireRoute)
  const [menuOuvert, setMenuOuvert] = useState(false)
  const [modeChoisi, setModeChoisi] = useState(() => {
    if (typeof window === "undefined") return null
    try {
      const stocke = window.localStorage.getItem(`vt-mode-${identifiant}`)
      return stocke === "clair" || stocke === "sombre" ? stocke : null
    } catch {
      return null
    }
  })
  const [modeSysteme, setModeSysteme] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: light)").matches
      ? "clair"
      : "sombre"
  )

  const [categorieActive, setCategorieActive] = useState(
    () => lireRoute().cat || ""
  )
  const [recherche, setRecherche] = useState("")
  const [tri, setTri] = useState("recent")

  const racineRef = useRef(null)
  const barreRef = useRef(null)

  useEffect(() => {
    let actif = true

    async function charger() {
      try {
        const { data, error } = await supabase.rpc("vitrine_publique", {
          p_slug: identifiant,
        })

        if (!actif) return

        if (error) {
          setErreur(error)
        } else {
          setDonnees(data)
          setErreur(null)
        }
      } catch (errorChargement) {
        if (actif) setErreur(errorChargement)
      }

      if (actif) setChargement(false)
    }

    charger()
    return () => {
      actif = false
    }
  }, [identifiant])

  useEffect(() => {
    function surRetour() {
      const suivante = lireRoute()
      setRoute(suivante)
      setCategorieActive(suivante.cat || "")
      window.scrollTo({ top: 0, behavior: "auto" })
    }
    window.addEventListener("popstate", surRetour)
    return () => window.removeEventListener("popstate", surRetour)
  }, [])

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined

    const media = window.matchMedia("(prefers-color-scheme: light)")
    function surChangement() {
      setModeSysteme(media.matches ? "clair" : "sombre")
    }

    surChangement()
    media.addEventListener?.("change", surChangement)
    return () => media.removeEventListener?.("change", surChangement)
  }, [])

  const boutique = donnees?.boutique

  const config = useMemo(
    () => (donnees ? normaliserConfig(donnees.config, donnees.boutique) : null),
    [donnees]
  )

  const modeDefaut = config?.theme?.mode
  const mode =
    modeChoisi ||
    (modeDefaut === "auto"
      ? modeSysteme
      : modeDefaut === "clair"
        ? "clair"
        : "sombre")

  useEffect(() => {
    if (!config?.theme || typeof document === "undefined") return

    const palette = paletteVitrine(config.theme, mode)
    let meta = document.querySelector('meta[name="theme-color"]')
    if (!meta) {
      meta = document.createElement("meta")
      meta.setAttribute("name", "theme-color")
      document.head.appendChild(meta)
    }
    meta.setAttribute("content", palette.fond)
  }, [config, mode])

  const produits = useMemo(() => donnees?.produits ?? [], [donnees])
  const categories = useMemo(() => donnees?.categories ?? [], [donnees])

  const pagesDisponibles = useMemo(() => {
    if (!config) return []
    return PAGES_VITRINE.filter((page) =>
      config.blocs.some((bloc) => bloc.page === page.id)
    )
  }, [config])

  const categoriesAvecProduits = useMemo(() => {
    const utilisees = new Set(
      produits.map((produit) => produit.categorie_id).filter(Boolean)
    )
    return categories.filter((categorie) => utilisees.has(categorie.id))
  }, [produits, categories])

  const produitsAffiches = useMemo(() => {
    const terme = recherche.trim().toLowerCase()
    const filtres = produits.filter((produit) => {
      if (categorieActive && produit.categorie_id !== categorieActive) {
        return false
      }
      if (!terme) return true
      return `${produit.nom} ${produit.description || ""}`
        .toLowerCase()
        .includes(terme)
    })
    return trierProduits(filtres, tri)
  }, [produits, categorieActive, recherche, tri])

  const filtreActif = Boolean(categorieActive || recherche.trim())

  const produitCourant = useMemo(() => {
    if (route.page !== "produit" || !route.produit) return null
    return (
      produits.find(
        (produit) =>
          produit.id === route.produit || produit.slug === route.produit
      ) || null
    )
  }, [produits, route])

  const naviguer = useCallback((page, produit, categorie) => {
    const url = new URL(window.location.href)

    if (page === "produit" && produit) {
      url.searchParams.set("page", "produit")
      url.searchParams.set("p", produit)
      url.searchParams.delete("cat")
    } else {
      if (page && page !== "accueil") url.searchParams.set("page", page)
      else url.searchParams.delete("page")
      url.searchParams.delete("p")

      if (page === "boutique" && categorie) {
        url.searchParams.set("cat", categorie)
      } else {
        url.searchParams.delete("cat")
      }
    }

    window.history.pushState({}, "", `${url.pathname}${url.search}`)
    setRoute({
      page,
      produit: produit || "",
      cat: page === "boutique" ? categorie || "" : "",
    })
    setCategorieActive(page === "boutique" ? categorie || "" : "")
    setMenuOuvert(false)
    window.scrollTo({ top: 0, behavior: "auto" })
  }, [])

  const aller = useCallback(
    (page, produit) => (event) => {
      if (
        event &&
        (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      ) {
        return
      }
      event?.preventDefault?.()
      naviguer(page, produit)
    },
    [naviguer]
  )

  const ouvrirCategorie = useCallback(
    (categorie) => {
      naviguer("boutique", "", categorie)
    },
    [naviguer]
  )

  const ouvrirProduit = useCallback(
    (produit, event) => {
      if (
        event &&
        (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      ) {
        return
      }
      event?.preventDefault?.()
      naviguer("produit", produit.id)
    },
    [naviguer]
  )

  function basculerMode() {
    const suivant = mode === "clair" ? "sombre" : "clair"
    setModeChoisi(suivant)
    try {
      window.localStorage.setItem(`vt-mode-${identifiant}`, suivant)
    } catch {
      /* Le choix reste actif pour la session si le stockage est bloqué. */
    }
  }

  useEffect(() => {
    if (!boutique?.nom) return
    const page = route.page === "produit" ? produitCourant?.nom : TITRES_PAGES[route.page]
    document.title = page
      ? `${page} · ${boutique.nom}`
      : `${boutique.nom} · Boutique en ligne`
  }, [boutique, route, produitCourant])

  const intensite = Math.min(
    2,
    Math.max(0, Number(config?.theme?.intensite ?? 2))
  )
  const ambiance = ["aurore", "grille", "nuit"].includes(
    config?.theme?.ambiance
  )
    ? config.theme.ambiance
    : "aurore"
  const police = ["manrope", "grotesk", "editorial"].includes(
    config?.theme?.police
  )
    ? config.theme.police
    : "manrope"
  const parallaxe = config?.theme?.parallaxe !== false
  const reduire = mouvementReduit()
  const animer = intensite > 0 && !reduire

  // Révélation des sections au scroll (aucun état React : classes DOM).
  useEffect(() => {
    const racine = racineRef.current
    if (!racine || !animer) return undefined

    const blocs = racine.querySelectorAll(".vt-reveal")

    if (typeof IntersectionObserver === "undefined") {
      blocs.forEach((bloc) => bloc.classList.add("vu"))
      return undefined
    }

    const observateur = new IntersectionObserver(
      (entrees) => {
        entrees.forEach((entree) => {
          if (entree.isIntersecting) {
            entree.target.classList.add("vu")
            observateur.unobserve(entree.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    )

    blocs.forEach((bloc) => observateur.observe(bloc))
    return () => observateur.disconnect()
  }, [animer, config, route.page, route.produit])

  // Parallaxe (souris + scroll) et barre de progression.
  useEffect(() => {
    const racine = racineRef.current
    if (!racine) return undefined

    let frame = 0

    function surScroll() {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const hauteur =
          document.documentElement.scrollHeight - window.innerHeight
        const progression = hauteur > 0 ? window.scrollY / hauteur : 0
        if (barreRef.current) {
          barreRef.current.style.transform = `scaleX(${Math.min(
            1,
            Math.max(0, progression)
          )})`
        }
        racine.style.setProperty("--vt-scroll", String(window.scrollY))
      })
    }

    window.addEventListener("scroll", surScroll, { passive: true })
    surScroll()

    let surSouris = null

    if (animer && parallaxe && !reduire) {
      surSouris = (event) => {
        if (frame) return
        frame = requestAnimationFrame(() => {
          frame = 0
          const x = (event.clientX / window.innerWidth - 0.5) * 2
          const y = (event.clientY / window.innerHeight - 0.5) * 2
          racine.style.setProperty("--vt-mx", x.toFixed(3))
          racine.style.setProperty("--vt-my", y.toFixed(3))
          racine.style.setProperty("--vt-px", `${event.clientX}px`)
          racine.style.setProperty("--vt-py", `${event.clientY}px`)
        })
      }
      window.addEventListener("pointermove", surSouris, { passive: true })
    }

    return () => {
      window.removeEventListener("scroll", surScroll)
      if (surSouris) window.removeEventListener("pointermove", surSouris)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [animer, parallaxe, reduire])

  if (chargement) {
    return (
      <div className="vitrine-publique vitrine-centre">
        <div className="vt-chargement">
          <span className="vt-logo">HC</span>
          <p>Chargement de la vitrine…</p>
        </div>
      </div>
    )
  }

  if (erreur) {
    const fonctionAbsente =
      erreur.code === "PGRST202" ||
      /could not find the function|schema cache|function .* does not exist/i.test(
        erreur.message || ""
      )

    return (
      <div className="vitrine-publique vitrine-centre">
        <div className="vt-message">
          <span className="vt-logo">HC</span>
          <h1>{fonctionAbsente ? "Vitrine à activer" : "Vitrine indisponible"}</h1>
          <p>
            {fonctionAbsente
              ? "La vitrine publique n'est pas encore activée sur ce projet. Le propriétaire doit exécuter le script SUPABASE_VITRINE_PROPOSED.sql dans Supabase."
              : "Cette vitrine n'a pas pu être chargée pour le moment. Réessaie dans un instant."}
          </p>
          {!fonctionAbsente && <small>{erreur.message}</small>}
        </div>
      </div>
    )
  }

  if (!boutique || !config) {
    return (
      <div className="vitrine-publique vitrine-centre">
        <div className="vt-message">
          <span className="vt-logo">HC</span>
          <h1>Vitrine introuvable</h1>
          <p>
            Ce lien ne correspond à aucune vitrine publiée. Vérifie l'adresse ou
            demande le bon lien à la boutique.
          </p>
        </div>
      </div>
    )
  }

  const theme = config.theme
  const palette = paletteVitrine(theme, mode)
  const whatsapp = lienWhatsapp(
    boutique,
    `Bonjour ${boutique.nom}, je vous contacte depuis votre vitrine.`
  )

  const pageCourante = pagesDisponibles.some((page) => page.id === route.page)
    ? route.page
    : null

  const pageActive =
    route.page === "produit" ? "boutique" : pageCourante || "accueil"

  const blocsPage =
    route.page === "produit"
      ? []
      : config.blocs.filter((bloc) => bloc.page === (pageCourante || "accueil"))

  const nav = pagesDisponibles.map((page) => ({
    ...page,
    href: lienPage(boutique, page.id),
  }))

  const reseaux = [
    boutique.instagram && {
      libelle: "Instagram",
      href: lienReseau(boutique.instagram, "https://instagram.com/"),
    },
    boutique.tiktok && {
      libelle: "TikTok",
      href: lienReseau(boutique.tiktok, "https://tiktok.com/@"),
    },
    boutique.facebook && {
      libelle: "Facebook",
      href: lienReseau(boutique.facebook, "https://facebook.com/"),
    },
  ].filter(Boolean)

  const classesRacine = [
    "vitrine-publique",
    `vt-amb-${ambiance}`,
    `vt-int-${intensite}`,
    `vt-police-${police}`,
    `vt-fond-${theme.fondStyle || "uni"}`,
    theme.sansCadre ? "vt-sans-cadre" : "",
    mode === "clair" ? "vt-clair" : "",
    animer ? "vt-anim" : "",
  ]
    .filter(Boolean)
    .join(" ")

  const titrePage =
    route.page === "produit"
      ? produitCourant?.nom || "Produit"
      : TITRES_PAGES[pageCourante || "accueil"]

  const sousTitrePage =
    route.page === "boutique"
      ? `${produits.length} produit${produits.length > 1 ? "s" : ""} publié${
          produits.length > 1 ? "s" : ""
        }${boutique.ville ? ` · ${boutique.ville}` : ""}`
      : route.page === "services"
        ? "Prestations, accompagnements et savoir-faire."
        : route.page === "realisations"
          ? "Une sélection de projets et de réalisations."
          : route.page === "apropos"
            ? config.entete.slogan || boutique.description || ""
            : route.page === "faq"
              ? "Les réponses aux questions les plus fréquentes."
              : route.page === "contact"
                ? "Une question, une commande ? Écris-nous, la réponse arrive vite."
                : ""

  return (
    <div
      ref={racineRef}
      className={classesRacine}
      style={{
        ...fondPageVitrine(theme, mode, palette),
        "--vt-accent": theme.couleur,
        "--vt-fond": palette.fond,
        "--vt-texte": palette.texte,
        "--vt-sur-accent": palette.surAccent,
        "--vt-accent-texte": palette.accentTexte,
        color: palette.texte,
        colorScheme: mode,
      }}
    >
      <div className="vt-scene" aria-hidden="true">
        <span className="vt-scene-lueur" />
        <span className="vt-orb vt-orb-a" />
        <span className="vt-orb vt-orb-b" />
        <span className="vt-orb vt-orb-c" />
        {ambiance === "grille" && <span className="vt-scene-grille" />}
        {ambiance === "nuit" && <span className="vt-scene-etoiles" />}
        <span className="vt-scene-voile" />
        <span className="vt-grain" />
      </div>

      <span ref={barreRef} className="vt-progress" aria-hidden="true" />

      {boutique.livraison_texte && (
        <div className="vt-annonce">{boutique.livraison_texte}</div>
      )}

      <header className="vt-entete">
        <a
          className="vt-marque"
          href={lienPage(boutique, "accueil")}
          onClick={aller("accueil")}
        >
          {boutique.logo_url ? (
            <img src={boutique.logo_url} alt="" />
          ) : (
            <span className="vt-logo">{initiales(boutique.nom)}</span>
          )}
          <strong>{config.entete.titre || boutique.nom}</strong>
        </a>

        <nav className="vt-nav" aria-label="Navigation du site">
          {nav.map((page) => (
            <a
              key={page.id}
              href={page.href}
              className={pageActive === page.id ? "actif" : ""}
              aria-current={pageActive === page.id ? "page" : undefined}
              onClick={aller(page.id)}
            >
              {page.nom}
            </a>
          ))}
        </nav>

        <div className="vt-entete-actions">
          <button
            type="button"
            className="vt-mode"
            onClick={basculerMode}
            aria-label={
              mode === "clair"
                ? "Passer en mode sombre"
                : "Passer en mode clair"
            }
            title={
              mode === "clair"
                ? "Passer en mode sombre"
                : "Passer en mode clair"
            }
          >
            {mode === "clair" ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          {whatsapp && (
            <a
              className="vt-btn vt-btn-small vt-entete-cta"
              href={whatsapp}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
          )}
          <button
            type="button"
            className="vt-burger"
            aria-label={menuOuvert ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOuvert}
            onClick={() => setMenuOuvert((ouvert) => !ouvert)}
          >
            {menuOuvert ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <div className={`vt-menu-mobile ${menuOuvert ? "ouvert" : ""}`}>
          {nav.map((page) => (
            <a
              key={page.id}
              href={page.href}
              className={pageActive === page.id ? "actif" : ""}
              onClick={aller(page.id)}
            >
              {page.nom}
              <span>↗</span>
            </a>
          ))}
        </div>
      </header>

      <main
        className="vt-contenu"
        id="vt-haut"
        key={`${route.page}-${route.produit}`}
      >
        {route.page === "produit" ? (
          produitCourant ? (
            <PageProduit
              produit={produitCourant}
              boutique={boutique}
              produits={produits}
              categories={categories}
              onProduit={ouvrirProduit}
              aller={aller}
            />
          ) : (
            <div className="vt-page-vide">
              <span className="vt-logo">HC</span>
              <h1>Produit introuvable</h1>
              <p>
                Ce produit n'est plus en ligne ou le lien a changé. Retrouve
                toute la sélection dans la boutique.
              </p>
              <a
                className="vt-btn vt-btn-glow"
                href={lienPage(boutique, "boutique")}
                onClick={aller("boutique")}
                style={{ background: theme.couleur }}
              >
                Voir la boutique
              </a>
            </div>
          )
        ) : !pageCourante ? (
          <div className="vt-page-vide">
            <span className="vt-logo">HC</span>
            <h1>Page introuvable</h1>
            <p>Cette page n'existe pas sur ce site.</p>
            <a
              className="vt-btn vt-btn-glow"
              href={lienPage(boutique, "accueil")}
              onClick={aller("accueil")}
              style={{ background: theme.couleur }}
            >
              Retour à l'accueil
            </a>
          </div>
        ) : (
          <>
            {pageCourante !== "accueil" && (
              <header className="vt-page-tete">
                <div>
                  <span className="vt-kicker" style={{ color: theme.couleur }}>
                    <i
                      className="vt-kicker-dot"
                      style={{ background: theme.couleur }}
                    />
                    {boutique.nom}
                  </span>
                  <h1>{titrePage}</h1>
                  {sousTitrePage && <p>{sousTitrePage}</p>}
                </div>
                <span className="vt-page-tete-index" aria-hidden="true">
                  {String(
                    pagesDisponibles.findIndex(
                      (page) => page.id === pageCourante
                    ) + 1
                  ).padStart(2, "0")}
                </span>
              </header>
            )}

            {pageCourante === "boutique" && (
              <div className="vt-catalogue-barre">
                <label className="vt-recherche">
                  <Search size={15} />
                  <input
                    type="search"
                    placeholder="Rechercher un produit…"
                    value={recherche}
                    onChange={(event) => setRecherche(event.target.value)}
                  />
                </label>

                <div className="vt-filtres" role="group" aria-label="Filtrer par catégorie">
                  <button
                    type="button"
                    className={!categorieActive ? "active" : ""}
                    onClick={() => setCategorieActive("")}
                  >
                    Tout
                  </button>
                  {categoriesAvecProduits.map((categorie) => (
                    <button
                      type="button"
                      key={categorie.id}
                      className={categorieActive === categorie.id ? "active" : ""}
                      onClick={() => setCategorieActive(categorie.id)}
                    >
                      {categorie.nom}
                    </button>
                  ))}
                </div>

                <select
                  className="vt-tri"
                  value={tri}
                  onChange={(event) => setTri(event.target.value)}
                  aria-label="Trier les produits"
                >
                  <option value="recent">Nouveautés</option>
                  <option value="prix-asc">Prix croissant</option>
                  <option value="prix-desc">Prix décroissant</option>
                  <option value="nom">Nom (A → Z)</option>
                </select>
              </div>
            )}

            {blocsPage.length === 0 ? (
              <div className="vt-page-vide">
                <span className="vt-logo">HC</span>
                <h1>Page en préparation</h1>
                <p>Cette page n'a pas encore de contenu.</p>
              </div>
            ) : (
              blocsPage.map((bloc, index) => {
                const estDefile = bloc.type === "defile"
                const liste =
                  bloc.type === "produits" ? produitsAffiches : produits

                return (
                  <section
                    key={bloc.id || `${bloc.type}-${index}`}
                    id={`vt-${bloc.type}-${index}`}
                    className={`vt-bloc vt-bloc-${bloc.type} vt-bloc-modele-${bloc.modele} ${
                      estDefile ? "vt-bloc-defile" : ""
                    } vt-reveal`}
                    style={
                      estDefile
                        ? { padding: 0, border: 0, background: "transparent", boxShadow: "none", borderRadius: 0 }
                        : styleBloc(bloc, mode, {
                            sansCadre: theme.sansCadre,
                          })
                    }
                  >
                    <BlocVitrine
                      bloc={bloc}
                      boutique={boutique}
                      produits={liste}
                      categories={categories}
                      onPage={aller}
                      onProduit={ouvrirProduit}
                      onCategorie={ouvrirCategorie}
                      messageVide={
                        filtreActif
                          ? "Aucun produit ne correspond à ta recherche."
                          : undefined
                      }
                    />
                  </section>
                )
              })
            )}
          </>
        )}
      </main>

      <footer className="vt-pied">
        <div className="vt-pied-marque">
          <strong>{config.entete.titre || boutique.nom}</strong>
          {config.entete.slogan && <span>{config.entete.slogan}</span>}
          <small>
            © {ANNEE} {boutique.nom} · Vitrine propulsée par Cabinet HC
          </small>
        </div>

        <div className="vt-pied-colonnes">
          <div>
            <small>Navigation</small>
            {nav.map((page) => (
              <a
                key={page.id}
                href={page.href}
                onClick={aller(page.id)}
              >
                {page.nom}
              </a>
            ))}
          </div>

          <div>
            <small>Contact</small>
            {boutique.telephone && (
              <a href={`tel:${String(boutique.telephone).replace(/\s/g, "")}`}>
                {boutique.telephone}
              </a>
            )}
            {boutique.email && (
              <a href={`mailto:${boutique.email}`}>{boutique.email}</a>
            )}
            {reseaux.map((reseau) => (
              <a
                key={reseau.libelle}
                href={reseau.href}
                target="_blank"
                rel="noreferrer"
              >
                {reseau.libelle}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}
