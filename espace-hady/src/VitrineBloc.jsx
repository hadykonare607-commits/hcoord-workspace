import { useEffect, useRef, useState } from "react"
import { formatMontant, initiales, nombre } from "./backoffice"
import { lienPage, lienProduit, lienReseau, lienWhatsapp } from "./vitrine"

function mouvementReduit() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

/* Compteur animé : démarre quand l'élément entre dans l'écran. */
function Compteur({ valeur, suffixe = "" }) {
  const ref = useRef(null)
  const cible = Math.max(0, Math.round(Number(valeur) || 0))

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined

    if (mouvementReduit()) {
      el.textContent = String(cible)
      return undefined
    }

    let frame = 0
    let observateur = null

    function animer() {
      const debut = performance.now()
      const duree = 1100
      const pas = (maintenant) => {
        const avancement = Math.min(1, (maintenant - debut) / duree)
        const douceur = 1 - Math.pow(1 - avancement, 3)
        el.textContent = String(Math.round(cible * douceur))
        if (avancement < 1) frame = requestAnimationFrame(pas)
      }
      frame = requestAnimationFrame(pas)
    }

    if (typeof IntersectionObserver === "undefined") {
      animer()
    } else {
      observateur = new IntersectionObserver(
        (entrees) => {
          if (entrees.some((entree) => entree.isIntersecting)) {
            observateur.disconnect()
            animer()
          }
        },
        { threshold: 0.4 }
      )
      observateur.observe(el)
    }

    return () => {
      if (observateur) observateur.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [cible])

  return (
    <span ref={ref} className="vt-compteur" aria-label={`${cible}${suffixe}`}>
      0
    </span>
  )
}

/* Carte inclinable à la souris (effet 3D). */
function Carte3D({ children, className = "", force = 1 }) {
  const ref = useRef(null)

  function bouger(event) {
    const el = ref.current
    if (!el || mouvementReduit()) return
    if (window.matchMedia("(pointer: coarse)").matches) return

    const rect = el.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5

    el.style.setProperty("--rx", `${(-y * 9 * force).toFixed(2)}deg`)
    el.style.setProperty("--ry", `${(x * 11 * force).toFixed(2)}deg`)
    el.style.setProperty("--lx", `${(x * 100 + 50).toFixed(1)}%`)
    el.style.setProperty("--ly", `${(y * 100 + 50).toFixed(1)}%`)
  }

  function sortir() {
    const el = ref.current
    if (!el) return
    el.style.setProperty("--rx", "0deg")
    el.style.setProperty("--ry", "0deg")
    el.style.setProperty("--lx", "50%")
    el.style.setProperty("--ly", "50%")
  }

  return (
    <div
      ref={ref}
      className={`vt-3d ${className}`.trim()}
      onPointerMove={bouger}
      onPointerLeave={sortir}
    >
      {children}
    </div>
  )
}

function Bouton({
  interactif,
  href,
  onClick,
  children,
  className = "",
  style,
}) {
  const classes = `vt-btn ${className}`.trim()

  if (!interactif) {
    return (
      <span className={classes} style={style}>
        {children}
      </span>
    )
  }

  let externe = /^https?:\/\//i.test(href || "")
  if (externe && typeof window !== "undefined") {
    try {
      externe = new URL(href).origin !== window.location.origin
    } catch {
      externe = true
    }
  }

  return (
    <a
      className={classes}
      style={style}
      href={href || "#vt-contact"}
      onClick={onClick}
      target={externe ? "_blank" : undefined}
      rel={externe ? "noreferrer" : undefined}
    >
      {children}
    </a>
  )
}

function Etoiles({ couleur }) {
  return (
    <div className="vt-etoiles" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((etoile) => (
        <span key={etoile} style={{ color: couleur }}>
          ★
        </span>
      ))}
    </div>
  )
}

function VisuelProduit({ produit }) {
  if (produit.image_url) {
    return <img src={produit.image_url} alt={produit.nom} loading="lazy" />
  }

  return (
    <span className="vt-produit-initiales" aria-hidden="true">
      {initiales(produit.nom)}
    </span>
  )
}

function prixEffectif(produit) {
  const normal = nombre(produit.prix)
  const promo = nombre(produit.prix_promotionnel)
  const enPromo = promo > 0 && promo < normal
  return { normal, promo, enPromo, prix: enPromo ? promo : normal }
}

function remiseDe(produit) {
  const { normal, prix, enPromo } = prixEffectif(produit)
  if (!enPromo || normal <= 0) return 0
  return Math.round(((normal - prix) / normal) * 100)
}

function imageHeroDe(bloc, boutique, produits) {
  const imageProduit = produits.find((produit) => produit.image_url)?.image_url
  return bloc.image || imageProduit || boutique.logo_url || ""
}

function messageProduit(boutique, produit) {
  return `Bonjour, je souhaite commander « ${produit.nom} » sur ${boutique.nom}.`
}

/* Les blocs éditoriaux utilisent une ligne = un élément, avec des champs
   séparés par « | ». On tolère les espaces et les lignes vides. */
function lignesStructurees(texte) {
  return String(texte || "")
    .split(/\n+/)
    .map((ligne) => ligne.trim())
    .filter(Boolean)
    .map((ligne) => ligne.split("|").map((morceau) => morceau.trim()))
}

/* ------------------------------------------------------------------ */
/* PRODUITS                                                            */
/* ------------------------------------------------------------------ */

function CarteProduit({
  produit,
  boutique,
  bloc,
  nomCategorie,
  hrefProduit,
  onProduit,
}) {
  const { normal, prix, enPromo } = prixEffectif(produit)
  const stock = nombre(produit.stock)
  const categorie = nomCategorie.get(produit.categorie_id)
  const remise = remiseDe(produit)
  const lien = lienWhatsapp(boutique, messageProduit(boutique, produit)) || "#vt-contact"
  const url = hrefProduit
    ? hrefProduit(produit)
    : lienProduit(boutique, produit)

  return (
    <article className="vt-produit">
      {onProduit && (
        <a
          className="vt-produit-overlay"
          href={url}
          aria-label={`Voir ${produit.nom}`}
          onClick={(event) => onProduit(produit, event)}
        />
      )}

      <div className="vt-produit-visuel">
        <VisuelProduit produit={produit} />
        {enPromo && <span className="vt-promo">-{remise}%</span>}
        {stock <= 0 && <span className="vt-rupture-badge">Rupture</span>}
      </div>

      <div className="vt-produit-corps">
        {categorie && <small className="vt-produit-cat">{categorie}</small>}
        <h3>{produit.nom}</h3>
        {produit.description && <p>{produit.description}</p>}

        <div className="vt-produit-bas">
          <span className="vt-produit-prix">
            <strong>{formatMontant(prix, boutique.devise || "XOF")}</strong>
            {enPromo && <s>{formatMontant(normal, boutique.devise || "XOF")}</s>}
          </span>
          {stock > 0 ? (
            <span className="vt-stock">
              {stock <= 3 ? `Plus que ${stock}` : "En stock"}
            </span>
          ) : (
            <span className="vt-rupture">Épuisé</span>
          )}
        </div>

        <Bouton
          interactif={stock > 0}
          href={lien}
          className="vt-btn-small vt-btn-plein"
          style={{ background: bloc.couleur }}
        >
          {stock > 0 ? "Commander" : "Indisponible"}
        </Bouton>
      </div>
    </article>
  )
}

function LigneProduit({
  produit,
  boutique,
  bloc,
  nomCategorie,
  hrefProduit,
  onProduit,
}) {
  const { normal, prix, enPromo } = prixEffectif(produit)
  const stock = nombre(produit.stock)
  const categorie = nomCategorie.get(produit.categorie_id)
  const lien = lienWhatsapp(boutique, messageProduit(boutique, produit)) || "#vt-contact"
  const url = hrefProduit ? hrefProduit(produit) : lienProduit(boutique, produit)

  return (
    <article className="vt-produit-ligne">
      {onProduit && (
        <a
          className="vt-produit-overlay"
          href={url}
          aria-label={`Voir ${produit.nom}`}
          onClick={(event) => onProduit(produit, event)}
        />
      )}

      <div className="vt-ligne-visuel">
        <VisuelProduit produit={produit} />
      </div>

      <div className="vt-ligne-corps">
        {categorie && <small className="vt-produit-cat">{categorie}</small>}
        <h3>{produit.nom}</h3>
        {produit.description && <p>{produit.description}</p>}
      </div>

      <div className="vt-ligne-bas">
        <span className="vt-produit-prix">
          <strong>{formatMontant(prix, boutique.devise || "XOF")}</strong>
          {enPromo && <s>{formatMontant(normal, boutique.devise || "XOF")}</s>}
        </span>
        <span className={stock > 0 ? "vt-stock" : "vt-rupture"}>
          {stock > 0 ? (stock <= 3 ? `Plus que ${stock}` : "En stock") : "Épuisé"}
        </span>
        <Bouton
          interactif={stock > 0}
          href={lien}
          className="vt-btn-small"
          style={{ background: bloc.couleur }}
        >
          {stock > 0 ? "Commander" : "Indisponible"}
        </Bouton>
      </div>
    </article>
  )
}

function BlocProduits({
  bloc,
  boutique,
  produits,
  categories,
  hrefProduit,
  onProduit,
  messageVide,
}) {
  const nomCategorie = new Map(
    (categories ?? []).map((categorie) => [categorie.id, categorie.nom])
  )
  const modele = bloc.modele || "grille"

  const commun = {
    boutique,
    bloc,
    nomCategorie,
    hrefProduit,
    onProduit,
  }

  return (
    <>
      <header className="vt-section-tete">
        <div>
          {bloc.titre && <h2 className="vt-titre">{bloc.titre}</h2>}
          {bloc.texte && <p className="vt-intro">{bloc.texte}</p>}
        </div>
        {produits.length > 0 && (
          <span className="vt-compte-pastille">
            {produits.length} article{produits.length > 1 ? "s" : ""}
          </span>
        )}
      </header>

      {produits.length === 0 ? (
        <p className="vt-vide">
          {messageVide || "Aucun produit publié pour le moment. Reviens bientôt."}
        </p>
      ) : modele === "liste" ? (
        <div className="vt-produits-liste">
          {produits.map((produit) => (
            <LigneProduit key={produit.id} produit={produit} {...commun} />
          ))}
        </div>
      ) : (
        <div
          className={`vt-produits vt-produits-${modele}`}
          data-modele={modele}
        >
          {produits.map((produit, index) => (
            <div
              className="vt-produit-cellule"
              key={produit.id}
              style={{ "--i": index }}
            >
              <CarteProduit produit={produit} {...commun} />
            </div>
          ))}
        </div>
      )}

      {modele === "carrousel" && produits.length > 2 && (
        <p className="vt-carrousel-aide" aria-hidden="true">
          Fais défiler pour voir toute la sélection →
        </p>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* CHIFFRES                                                            */
/* ------------------------------------------------------------------ */

function statistiques(boutique, produits, categories) {
  const prix = produits
    .map((produit) => prixEffectif(produit).prix)
    .filter((valeur) => valeur > 0)
  const prixMoyen = prix.length
    ? prix.reduce((somme, valeur) => somme + valeur, 0) / prix.length
    : 0
  const enStock = produits.filter((produit) => nombre(produit.stock) > 0).length

  const parCategorie = categories
    .map((categorie) => ({
      id: categorie.id,
      nom: categorie.nom,
      total: produits.filter((produit) => produit.categorie_id === categorie.id)
        .length,
    }))
    .filter((ligne) => ligne.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 6)

  return { prixMoyen, enStock, parCategorie, devise: boutique.devise || "XOF" }
}

function BlocChiffres({ bloc, boutique, produits = [], categories = [] }) {
  const { prixMoyen, enStock, parCategorie, devise } = statistiques(
    boutique,
    produits,
    categories
  )
  const maximum = Math.max(1, ...parCategorie.map((ligne) => ligne.total))
  const modele = bloc.modele || "cartes"

  const personnalises = lignesStructurees(bloc.texte).filter(
    (ligne) => ligne.length >= 2
  )
  const personnalise = personnalises.length > 0

  const donnees = personnalise
    ? personnalises.map(([valeur, libelle]) => ({
        valeur,
        libelle,
        texte: !/^\d+$/.test(valeur),
      }))
    : [
        { valeur: produits.length, libelle: "produits en ligne" },
        { valeur: enStock, libelle: "références en stock" },
        { valeur: formatMontant(prixMoyen, devise), libelle: "prix moyen", texte: true },
        { valeur: categories.length, libelle: "catégories" },
      ]

  return (
    <>
      <header className="vt-section-tete">
        <div>
          {bloc.titre && <h2 className="vt-titre">{bloc.titre}</h2>}
          {!personnalise && bloc.texte && <p className="vt-intro">{bloc.texte}</p>}
        </div>
      </header>

      {modele === "bandeau" ? (
        <div className="vt-chiffres-bandeau">
          {donnees.map((donnee) => (
            <div className="vt-chiffre-ligne" key={donnee.libelle}>
              <strong>
                {donnee.texte ? donnee.valeur : <Compteur valeur={donnee.valeur} />}
              </strong>
              <span>{donnee.libelle}</span>
            </div>
          ))}
        </div>
      ) : modele === "xl" ? (
        <div className="vt-chiffres-xl">
          {donnees.map((donnee) => (
            <div className="vt-chiffre-xl" key={donnee.libelle}>
              <strong>
                {donnee.texte ? donnee.valeur : <Compteur valeur={donnee.valeur} />}
              </strong>
              <span>{donnee.libelle}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="vt-chiffres-grille">
          {donnees.map((donnee) => (
            <article
              className="vt-chiffre"
              key={donnee.libelle}
              style={{ "--accent": bloc.couleur }}
            >
              <strong>
                {donnee.texte ? donnee.valeur : <Compteur valeur={donnee.valeur} />}
              </strong>
              <span>{donnee.libelle}</span>
              <i aria-hidden="true" />
            </article>
          ))}
        </div>
      )}

      {!personnalise && parCategorie.length > 0 && modele !== "bandeau" && (
        <div
          className="vt-graphique"
          aria-label="Répartition des produits par catégorie"
        >
          <div className="vt-graphique-tete">
            <span>Répartition de la sélection</span>
            <small>par catégorie</small>
          </div>

          {parCategorie.map((ligne, index) => (
            <div className="vt-barre-ligne" key={ligne.id} style={{ "--i": index }}>
              <span className="vt-barre-nom">{ligne.nom}</span>
              <span className="vt-barre-piste">
                <span
                  className="vt-barre"
                  style={{
                    "--largeur": `${Math.max(8, (ligne.total / maximum) * 100)}%`,
                    background: `linear-gradient(90deg, ${bloc.couleur}, ${bloc.couleur}55)`,
                  }}
                />
              </span>
              <strong>{ligne.total}</strong>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* BANDEAU DÉFILANT                                                    */
/* ------------------------------------------------------------------ */

function BlocDefile({ bloc }) {
  const elements = String(bloc.texte || "")
    .split(/\n+/)
    .map((element) => element.trim())
    .filter(Boolean)

  if (!elements.length) return null

  const modele = bloc.modele === "plein" ? "plein" : "classique"

  return (
    <div
      className={`vt-defile vt-defile-${modele}`}
      aria-label={elements.join(", ")}
    >
      <div className="vt-defile-piste">
        {[0, 1].map((copie) => (
          <div className="vt-defile-groupe" key={copie} aria-hidden={copie === 1}>
            {elements.map((element, index) => (
              <span className="vt-defile-item" key={`${copie}-${index}`}>
                {element}
                <i aria-hidden="true">✦</i>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* HERO                                                                */
/* ------------------------------------------------------------------ */

function contenuHero(bloc, boutique, produits) {
  const image = imageHeroDe(bloc, boutique, produits)
  const whatsapp = lienWhatsapp(
    boutique,
    `Bonjour ${boutique.nom}, je souhaite passer commande.`
  )

  const promotions = produits
    .map((produit) => ({ produit, ...prixEffectif(produit) }))
    .filter((ligne) => ligne.enPromo)
  const meilleurePromo = promotions.sort(
    (a, b) => a.prix / a.normal - b.prix / b.normal
  )[0]
  const meilleureRemise = meilleurePromo ? remiseDe(meilleurePromo.produit) : 0
  const enStock = produits.filter((produit) => nombre(produit.stock) > 0).length

  return { image, whatsapp, meilleureRemise, enStock }
}

function IconeInstagram() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function IconeTikTok() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.6 3c.35 2.03 1.55 3.5 3.4 3.93v3.05a7.3 7.3 0 0 1-3.4-1.02v5.6a5.9 5.9 0 1 1-5.9-5.9c.28 0 .55.02.82.06v3.2a2.7 2.7 0 1 0 1.9 2.58V3h3.18Z" />
    </svg>
  )
}

function IconeFacebook() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.2c0-.9.3-1.5 1.6-1.5H16V5.1c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2V11H7v3h2.5v7h4Z" />
    </svg>
  )
}

const ICONES_RESEAUX = {
  instagram: IconeInstagram,
  tiktok: IconeTikTok,
  facebook: IconeFacebook,
}

function reseauxDe(boutique) {
  return [
    boutique.instagram && {
      id: "instagram",
      libelle: "Instagram",
      href: lienReseau(boutique.instagram, "https://instagram.com/"),
    },
    boutique.tiktok && {
      id: "tiktok",
      libelle: "TikTok",
      href: lienReseau(boutique.tiktok, "https://tiktok.com/@"),
    },
    boutique.facebook && {
      id: "facebook",
      libelle: "Facebook",
      href: lienReseau(boutique.facebook, "https://facebook.com/"),
    },
  ].filter(Boolean)
}

function HeroReseaux({ boutique, interactif, variant = "" }) {
  const reseaux = reseauxDe(boutique)
  if (!reseaux.length) return null

  return (
    <div
      className={`vt-hero-reseaux ${variant ? `vt-hero-reseaux-${variant}` : ""}`.trim()}
    >
      {reseaux.map((reseau) => {
        const Icone = ICONES_RESEAUX[reseau.id] || IconeInstagram
        const contenu = (
          <>
            <span className="vt-reseau-icone">
              <Icone />
            </span>
            <span className="vt-reseau-libelle">{reseau.libelle}</span>
          </>
        )

        return interactif ? (
          <a
            key={reseau.id}
            className={`vt-reseau-3d vt-reseau-${reseau.id}`}
            href={reseau.href}
            target="_blank"
            rel="noreferrer"
            aria-label={`${reseau.libelle} — ${boutique.nom}`}
            title={`${reseau.libelle} — ${boutique.nom}`}
          >
            {contenu}
          </a>
        ) : (
          <span
            key={reseau.id}
            className={`vt-reseau-3d vt-reseau-${reseau.id}`}
          >
            {contenu}
          </span>
        )
      })}
    </div>
  )
}

function ActionsHero({
  bloc,
  boutique,
  interactif,
  hrefBoutique,
  onPage,
  whatsapp,
  variant = "",
}) {
  return (
    <>
      <div className={`vt-hero-actions ${variant}`.trim()}>
        <Bouton
          interactif={interactif}
          href={hrefBoutique}
          onClick={(event) => onPage?.("boutique", event)}
          className="vt-btn-glow"
          style={{ background: bloc.couleur }}
        >
          {bloc.bouton || "Découvrir la boutique"}
        </Bouton>

        {whatsapp && (
          <Bouton
            interactif={interactif}
            href={whatsapp}
            className="vt-btn-ghost"
          >
            Commander sur WhatsApp
          </Bouton>
        )}
      </div>

      <HeroReseaux boutique={boutique} interactif={interactif} />
    </>
  )
}

function HeroScene({ bloc, boutique, produits, categories, interactif, onPage }) {
  const { image, whatsapp, meilleureRemise, enStock } = contenuHero(
    bloc,
    boutique,
    produits
  )
  const hrefBoutique = lienPage(boutique, "boutique")

  return (
    <div className="vt-hero">
      <span
        className="vt-hero-lueur"
        style={{ background: bloc.couleur }}
        aria-hidden="true"
      />

      <div className="vt-hero-texte">
        <span className="vt-kicker" style={{ color: "var(--vt-bloc-accent-texte, var(--vt-accent))" }}>
          <i className="vt-kicker-dot" style={{ background: bloc.couleur }} />
          {bloc.surtitre || "Boutique"}
        </span>
        <h1>{bloc.titre}</h1>
        <p>{bloc.texte}</p>

        <ActionsHero
          bloc={bloc}
          boutique={boutique}
          interactif={interactif}
          hrefBoutique={hrefBoutique}
          onPage={onPage}
          whatsapp={whatsapp}
        />

        <div className="vt-hero-stats">
          <div className="vt-hero-stat">
            <strong>
              <Compteur valeur={produits.length} />
            </strong>
            <span>produits</span>
          </div>
          {categories.length > 0 && (
            <div className="vt-hero-stat">
              <strong>
                <Compteur valeur={categories.length} />
              </strong>
              <span>{categories.length > 1 ? "catégories" : "catégorie"}</span>
            </div>
          )}
          <div className="vt-hero-stat">
            <strong>{whatsapp ? "WhatsApp" : "Sur mesure"}</strong>
            <span>commande directe</span>
          </div>
        </div>
      </div>

      <Carte3D className="vt-hero-scene">
        <span
          className="vt-hero-anneau vt-hero-anneau-1"
          style={{ borderColor: bloc.couleur }}
          aria-hidden="true"
        />
        <span
          className="vt-hero-anneau vt-hero-anneau-2"
          style={{ borderColor: bloc.couleur }}
          aria-hidden="true"
        />

        <div className="vt-hero-carte">
          <div className="vt-hero-visuel">
            {image ? (
              <img src={image} alt={boutique.nom} />
            ) : (
              <div
                className="vt-hero-placeholder"
                style={{
                  background: `radial-gradient(circle at 30% 20%, ${bloc.couleur}, #1a1220 70%)`,
                }}
              >
                <span>{initiales(boutique.nom)}</span>
              </div>
            )}
            <span className="vt-hero-reflet" aria-hidden="true" />
          </div>

          <div className="vt-hero-carte-bas">
            <div>
              <small>Collection</small>
              <strong>{boutique.nom}</strong>
            </div>
            {enStock > 0 && (
              <span className="vt-etat-pastille">
                <i /> En stock
              </span>
            )}
          </div>
        </div>

        {meilleureRemise > 0 && (
          <span
            className="vt-flottant vt-flottant-1"
            style={{ borderColor: `${bloc.couleur}66` }}
          >
            <small>Offre</small>
            <strong>-{meilleureRemise}%</strong>
          </span>
        )}

        {produits.length > 0 && (
          <span
            className="vt-flottant vt-flottant-2"
            style={{ borderColor: `${bloc.couleur}66` }}
          >
            <small>Sélection</small>
            <strong>{produits.length} pièces</strong>
          </span>
        )}
      </Carte3D>
    </div>
  )
}

function HeroEditorial({
  bloc,
  boutique,
  produits,
  categories,
  interactif,
  onPage,
}) {
  const { image, whatsapp, meilleureRemise } = contenuHero(
    bloc,
    boutique,
    produits
  )
  const hrefBoutique = lienPage(boutique, "boutique")
  const vedette = produits.find((produit) => produit.image_url)

  return (
    <div className="vt-hero-editorial">
      <div className="vt-hero-editorial-texte">
        <span className="vt-kicker" style={{ color: "var(--vt-bloc-accent-texte, var(--vt-accent))" }}>
          <i className="vt-kicker-dot" style={{ background: bloc.couleur }} />
          {bloc.surtitre || "Boutique"}
        </span>
        <h1>{bloc.titre}</h1>
        <p>{bloc.texte}</p>

        <ActionsHero
          bloc={bloc}
          boutique={boutique}
          interactif={interactif}
          hrefBoutique={hrefBoutique}
          onPage={onPage}
          whatsapp={whatsapp}
        />

        <div className="vt-hero-editorial-bas">
          <div>
            <strong>{produits.length}</strong>
            <span>pièces en ligne</span>
          </div>
          <div>
            <strong>{categories.length}</strong>
            <span>catégories</span>
          </div>
          {meilleureRemise > 0 && (
            <div>
              <strong>-{meilleureRemise}%</strong>
              <span>meilleure offre</span>
            </div>
          )}
        </div>
      </div>

      <Carte3D className="vt-hero-editorial-visuel" force={0.6}>
        <span
          className="vt-hero-editorial-barre"
          style={{ background: bloc.couleur }}
          aria-hidden="true"
        />
        {image ? (
          <img src={image} alt={boutique.nom} />
        ) : (
          <div
            className="vt-hero-placeholder"
            style={{
              background: `radial-gradient(circle at 30% 20%, ${bloc.couleur}, #1a1220 70%)`,
            }}
          >
            <span>{initiales(boutique.nom)}</span>
          </div>
        )}
        <div className="vt-hero-editorial-legende">
          <small>{vedette?.nom || "Collection"}</small>
          <strong>{boutique.nom}</strong>
        </div>
      </Carte3D>
    </div>
  )
}

function HeroPlein({ bloc, boutique, produits, categories, interactif, onPage }) {
  const { image, whatsapp } = contenuHero(bloc, boutique, produits)
  const hrefBoutique = lienPage(boutique, "boutique")

  return (
    <div className="vt-hero-plein">
      {image ? (
        <img className="vt-hero-plein-fond" src={image} alt="" />
      ) : (
        <div
          className="vt-hero-plein-fond"
          style={{
            background: `radial-gradient(circle at 70% 20%, ${bloc.couleur}, #120c16 68%)`,
          }}
        />
      )}
      <span className="vt-hero-plein-voile" aria-hidden="true" />

      <div className="vt-hero-plein-contenu">
        <span className="vt-kicker" style={{ color: "var(--vt-bloc-accent-texte, var(--vt-accent))" }}>
          <i className="vt-kicker-dot" style={{ background: bloc.couleur }} />
          {bloc.surtitre || "Boutique"}
        </span>
        <h1>{bloc.titre}</h1>
        <p>{bloc.texte}</p>

        <ActionsHero
          bloc={bloc}
          boutique={boutique}
          interactif={interactif}
          hrefBoutique={hrefBoutique}
          onPage={onPage}
          whatsapp={whatsapp}
          variant="vt-hero-actions-clair"
        />

        <div className="vt-hero-plein-pied">
          <span>{produits.length} pièces</span>
          <span>{categories.length} catégories</span>
          <span>{boutique.ville || "Commande WhatsApp"}</span>
        </div>
      </div>
    </div>
  )
}

function HeroMinimal({
  bloc,
  boutique,
  produits,
  categories,
  interactif,
  onPage,
}) {
  const { whatsapp } = contenuHero(bloc, boutique, produits)
  const hrefBoutique = lienPage(boutique, "boutique")

  return (
    <div className="vt-hero-minimal">
      <span className="vt-kicker" style={{ color: "var(--vt-bloc-accent-texte, var(--vt-accent))" }}>
        <i className="vt-kicker-dot" style={{ background: bloc.couleur }} />
        {bloc.surtitre || "Boutique"}
      </span>
      <h1>{bloc.titre}</h1>
      <p>{bloc.texte}</p>

      <ActionsHero
        bloc={bloc}
        boutique={boutique}
        interactif={interactif}
        hrefBoutique={hrefBoutique}
        onPage={onPage}
        whatsapp={whatsapp}
        variant="vt-hero-actions-centre"
      />

      <div className="vt-hero-minimal-ligne" aria-hidden="true">
        <span style={{ background: bloc.couleur }} />
      </div>

      <div className="vt-hero-minimal-meta">
        <span>{boutique.nom}</span>
        <span>{produits.length} produits</span>
        <span>{categories.length} catégories</span>
      </div>
    </div>
  )
}

function HeroGalerie({
  bloc,
  boutique,
  produits,
  categories,
  interactif,
  onPage,
}) {
  const { image, whatsapp } = contenuHero(bloc, boutique, produits)
  const hrefBoutique = lienPage(boutique, "boutique")
  const galerie = produits.some((produit) => produit.image_url)
    ? produits.filter((produit) => produit.image_url)
    : produits
  const [position, setPosition] = useState(0)
  const total = galerie.length
  const index = total > 0 ? position % total : 0
  const actif = galerie[index] || null
  const suivant = total > 1 ? galerie[(index + 1) % total] : null
  const prix = actif ? prixEffectif(actif) : null
  const devise = boutique.devise || "XOF"
  const visuel = actif?.image_url || (!actif ? image : "")
  const hrefPrincipal = actif ? lienProduit(boutique, actif) : hrefBoutique

  function tourner(pas) {
    if (total < 2) return
    setPosition((valeur) => (valeur + pas + total) % total)
  }

  return (
    <div className="vt-hero-galerie">
      <div className="vt-galerie-texte">
        <span
          className="vt-kicker"
          style={{ color: "var(--vt-bloc-accent-texte, var(--vt-accent))" }}
        >
          <i className="vt-kicker-dot" style={{ background: bloc.couleur }} />
          {bloc.surtitre || "Boutique"}
        </span>
        <h1>{bloc.titre}</h1>
        <p>{bloc.texte}</p>

        <div className="vt-galerie-cta">
          <Bouton
            interactif={interactif}
            href={hrefPrincipal}
            onClick={
              actif
                ? undefined
                : (event) => onPage?.("boutique", event)
            }
            className="vt-galerie-bouton"
            style={{ background: "var(--vt-texte)", color: "var(--vt-fond)" }}
          >
            {bloc.bouton || "Voir la pièce"}
            <span aria-hidden="true">→</span>
          </Bouton>
          <small>
            {produits.length} pièce{produits.length > 1 ? "s" : ""} ·{" "}
            {categories.length} collection{categories.length > 1 ? "s" : ""}
          </small>
        </div>

        <HeroReseaux
          boutique={boutique}
          interactif={interactif}
          variant="icones"
        />
      </div>

      <div className="vt-galerie-scene">
        <span
          className="vt-galerie-halo"
          style={{ background: bloc.couleur }}
          aria-hidden="true"
        />
        <span className="vt-galerie-ombre" aria-hidden="true" />

        {visuel ? (
          <div className="vt-galerie-produit" key={actif?.id || "hero"}>
            <img src={visuel} alt={actif?.nom || boutique.nom} />
          </div>
        ) : (
          <div className="vt-galerie-produit vt-galerie-produit-vide" key="vide">
            <span
              className="vt-galerie-initiales"
              style={{
                background: `radial-gradient(circle at 30% 20%, ${bloc.couleur}, #1a1220 72%)`,
              }}
            >
              {initiales(boutique.nom)}
            </span>
          </div>
        )}

        {total > 1 && (
          <>
            <button
              type="button"
              className="vt-galerie-fleche vt-galerie-fleche-gauche"
              onClick={() => tourner(-1)}
              aria-label="Pièce précédente"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              className="vt-galerie-fleche vt-galerie-fleche-droite"
              onClick={() => tourner(1)}
              aria-label="Pièce suivante"
            >
              <span aria-hidden="true">→</span>
            </button>
          </>
        )}

        {suivant && (
          <button
            type="button"
            className="vt-galerie-vignette"
            onClick={() => tourner(1)}
            aria-label={`Voir ${suivant.nom}`}
          >
            {suivant.image_url ? (
              <img src={suivant.image_url} alt="" />
            ) : (
              <span>{initiales(suivant.nom)}</span>
            )}
            <i aria-hidden="true">↗</i>
          </button>
        )}
      </div>

      <div className="vt-galerie-signature" aria-live="polite">
        {actif && interactif ? (
          <a href={lienProduit(boutique, actif)}>
            <strong>{actif.nom}</strong>
            <span>Voir la fiche →</span>
          </a>
        ) : (
          <>
            <strong>{actif?.nom || boutique.nom}</strong>
            <span>{actif ? "Pièce signature" : "Collection"}</span>
          </>
        )}
      </div>

      <div className="vt-galerie-infos">
        <div className="vt-galerie-prix">
          {prix?.enPromo && <s>{formatMontant(prix.normal, devise)}</s>}
          <strong>
            {actif ? formatMontant(prix.prix, devise) : "Sur commande"}
          </strong>
          {prix?.enPromo && <em>−{remiseDe(actif)} %</em>}
        </div>

        <span className="vt-galerie-etat">
          <i
            style={{
              background:
                actif && nombre(actif.stock) > 0
                  ? bloc.couleur
                  : "currentColor",
            }}
          />
          {actif && nombre(actif.stock) > 0 ? "En stock" : "Sur commande"}
        </span>

        {categories.length > 0 && (
          <div className="vt-galerie-collections">
            <small>Collections</small>
            <div className="vt-galerie-puces">
              {interactif ? (
                <a
                  className="vt-galerie-puce vt-galerie-puce-tout"
                  href={hrefBoutique}
                  onClick={(event) => onPage?.("boutique", event)}
                  aria-label="Toute la boutique"
                  title="Toute la boutique"
                >
                  ✦
                </a>
              ) : (
                <span
                  className="vt-galerie-puce vt-galerie-puce-tout"
                  aria-hidden="true"
                >
                  ✦
                </span>
              )}
              {categories.slice(0, 4).map((categorie) =>
                interactif ? (
                  <a
                    key={categorie.id}
                    className="vt-galerie-puce"
                    href={hrefBoutique}
                    onClick={(event) => onPage?.("boutique", event)}
                    aria-label={categorie.nom}
                    title={categorie.nom}
                  >
                    {initiales(categorie.nom)}
                  </a>
                ) : (
                  <span
                    key={categorie.id}
                    className="vt-galerie-puce"
                    title={categorie.nom}
                  >
                    {initiales(categorie.nom)}
                  </span>
                )
              )}
            </div>
          </div>
        )}

        {whatsapp && (
          <Bouton
            interactif={interactif}
            href={whatsapp}
            className="vt-btn-ghost vt-btn-small vt-galerie-whatsapp"
          >
            Commander sur WhatsApp
          </Bouton>
        )}
      </div>
    </div>
  )
}

function BlocHero(props) {
  const modele = props.bloc.modele || "scene"
  if (modele === "editorial") return <HeroEditorial {...props} />
  if (modele === "plein") return <HeroPlein {...props} />
  if (modele === "minimal") return <HeroMinimal {...props} />
  if (modele === "galerie") return <HeroGalerie {...props} />
  return <HeroScene {...props} />
}

/* ------------------------------------------------------------------ */
/* TEXTE / AVIS                                                        */
/* ------------------------------------------------------------------ */

function BlocTexte({ bloc }) {
  const modele = bloc.modele || "centre"

  if (modele === "colonnes") {
    return (
      <div className="vt-texte-colonnes">
        <div>
          {bloc.titre && <h2 className="vt-titre">{bloc.titre}</h2>}
          <span
            className="vt-texte-filets"
            style={{ background: bloc.couleur }}
            aria-hidden="true"
          />
        </div>
        <p>{bloc.texte}</p>
      </div>
    )
  }

  if (modele === "citation") {
    return (
      <div className="vt-texte-citation">
        <span className="vt-quote" style={{ color: "var(--vt-bloc-accent-texte, var(--vt-accent))" }} aria-hidden="true">
          “
        </span>
        <p>{bloc.texte}</p>
        {bloc.titre && (
          <span className="vt-signature" style={{ color: "var(--vt-bloc-accent-texte, var(--vt-accent))" }}>
            {bloc.titre}
          </span>
        )}
      </div>
    )
  }

  return (
    <div className="vt-texte">
      {bloc.titre && <h2 className="vt-titre">{bloc.titre}</h2>}
      <p>{bloc.texte}</p>
    </div>
  )
}

function avisDe(bloc) {
  return String(bloc.texte || "")
    .split(/\n+/)
    .map((ligne) => ligne.trim())
    .filter(Boolean)
    .map((ligne) => {
      const separateur = ligne.lastIndexOf(" — ")
      if (separateur > 0) {
        return {
          texte: ligne.slice(0, separateur).trim(),
          auteur: ligne.slice(separateur + 3).trim(),
        }
      }
      return { texte: ligne, auteur: "Avis client" }
    })
}

function CarteAvis({ avis, bloc, vedette = false }) {
  return (
    <figure className={`vt-avis-carte ${vedette ? "vt-avis-vedette" : ""}`.trim()}>
      <Etoiles couleur={bloc.couleur} />
      <blockquote>« {avis.texte} »</blockquote>
      <figcaption>— {avis.auteur}</figcaption>
    </figure>
  )
}

function BlocAvis({ bloc }) {
  const avis = avisDe(bloc)
  const modele = bloc.modele || "carte"

  if (!avis.length) {
    return (
      <div className="vt-texte">
        {bloc.titre && <h2 className="vt-titre">{bloc.titre}</h2>}
      </div>
    )
  }

  if (modele === "carrousel") {
    return (
      <>
        <header className="vt-section-tete">
          <div>
            {bloc.titre && <h2 className="vt-titre">{bloc.titre}</h2>}
          </div>
          <span className="vt-compte-pastille">
            {avis.length} avis
          </span>
        </header>
        <div className="vt-avis-carrousel">
          {avis.map((element, index) => (
            <CarteAvis key={index} avis={element} bloc={bloc} />
          ))}
        </div>
      </>
    )
  }

  if (modele === "citation") {
    return (
      <div className="vt-avis-citation">
        <span className="vt-quote" style={{ color: "var(--vt-bloc-accent-texte, var(--vt-accent))" }} aria-hidden="true">
          “
        </span>
        <blockquote>{avis[0].texte}</blockquote>
        <Etoiles couleur={bloc.couleur} />
        <span className="vt-signature">— {avis[0].auteur}</span>
      </div>
    )
  }

  return (
    <div className="vt-avis">
      {bloc.titre && <h2 className="vt-titre">{bloc.titre}</h2>}
      <CarteAvis avis={avis[0]} bloc={bloc} vedette />
      {avis.length > 1 && (
        <div className="vt-avis-mini">
          {avis.slice(1, 4).map((element, index) => (
            <CarteAvis key={index} avis={element} bloc={bloc} />
          ))}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* CONTACT                                                             */
/* ------------------------------------------------------------------ */

function coordonneesDe(boutique) {
  const coordonnees = [
    boutique.telephone && {
      libelle: "Téléphone",
      valeur: boutique.telephone,
      href: `tel:${String(boutique.telephone).replace(/\s/g, "")}`,
    },
    boutique.email && {
      libelle: "E-mail",
      valeur: boutique.email,
      href: `mailto:${boutique.email}`,
    },
    (boutique.adresse || boutique.ville) && {
      libelle: "Adresse",
      valeur: [boutique.adresse, boutique.ville, boutique.pays]
        .filter(Boolean)
        .join(", "),
      href: "",
    },
  ].filter(Boolean)

  const reseaux = reseauxDe(boutique)

  return { coordonnees, reseaux }
}

function ListeCoordonnees({ coordonnees, reseaux, interactif }) {
  return (
    <>
      {coordonnees.map((element) => (
        <div className="vt-contact-ligne" key={element.libelle}>
          <small>{element.libelle}</small>
          {element.href && interactif ? (
            <a href={element.href}>{element.valeur}</a>
          ) : (
            <strong>{element.valeur}</strong>
          )}
        </div>
      ))}

      {reseaux.length > 0 && (
        <div className="vt-reseaux">
          {reseaux.map((reseau) =>
            interactif ? (
              <a
                key={reseau.libelle}
                href={reseau.href}
                target="_blank"
                rel="noreferrer"
              >
                {reseau.libelle}
              </a>
            ) : (
              <span key={reseau.libelle}>{reseau.libelle}</span>
            )
          )}
        </div>
      )}
    </>
  )
}

function BlocContact({ bloc, boutique, interactif }) {
  const whatsapp = lienWhatsapp(
    boutique,
    `Bonjour ${boutique.nom}, je vous contacte depuis votre vitrine.`
  )
  const { coordonnees, reseaux } = coordonneesDe(boutique)
  const modele = bloc.modele || "deux"

  if (modele === "carte") {
    return (
      <div className="vt-contact-carte">
        <span className="vt-kicker" style={{ color: "var(--vt-bloc-accent-texte, var(--vt-accent))" }}>
          <i className="vt-kicker-dot" style={{ background: bloc.couleur }} />
          Contact
        </span>
        <h2 className="vt-titre">{bloc.titre}</h2>
        {bloc.texte && <p className="vt-intro">{bloc.texte}</p>}

        {whatsapp && (
          <Bouton
            interactif={interactif}
            href={whatsapp}
            className="vt-btn-glow"
            style={{ background: bloc.couleur }}
          >
            {bloc.bouton || "Nous contacter sur WhatsApp"}
          </Bouton>
        )}

        <div className="vt-contact-carte-liste">
          <ListeCoordonnees
            coordonnees={coordonnees}
            reseaux={reseaux}
            interactif={interactif}
          />
          {boutique.livraison_texte && (
            <div className="vt-contact-ligne">
              <small>Livraison</small>
              <strong>{boutique.livraison_texte}</strong>
            </div>
          )}
        </div>
      </div>
    )
  }

  if (modele === "bandeau") {
    return (
      <div className="vt-contact-bandeau">
        <div>
          <span className="vt-kicker" style={{ color: "var(--vt-bloc-accent-texte, var(--vt-accent))" }}>
            <i className="vt-kicker-dot" style={{ background: bloc.couleur }} />
            Contact
          </span>
          <h2 className="vt-titre">{bloc.titre}</h2>
          {bloc.texte && <p className="vt-intro">{bloc.texte}</p>}
          {whatsapp && (
            <Bouton
              interactif={interactif}
              href={whatsapp}
              className="vt-btn-glow"
              style={{ background: bloc.couleur }}
            >
              {bloc.bouton || "Nous contacter sur WhatsApp"}
            </Bouton>
          )}
        </div>

        <div className="vt-contact-bandeau-liste">
          <ListeCoordonnees
            coordonnees={coordonnees}
            reseaux={reseaux}
            interactif={interactif}
          />
          {boutique.livraison_texte && (
            <div className="vt-contact-ligne">
              <small>Livraison</small>
              <strong>{boutique.livraison_texte}</strong>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="vt-contact">
      <div className="vt-contact-texte">
        <h2 className="vt-titre">{bloc.titre}</h2>
        {bloc.texte && <p className="vt-intro">{bloc.texte}</p>}
        {whatsapp && (
          <Bouton
            interactif={interactif}
            href={whatsapp}
            className="vt-btn-glow"
            style={{ background: bloc.couleur }}
          >
            {bloc.bouton || "Nous contacter sur WhatsApp"}
          </Bouton>
        )}
      </div>

      <div className="vt-contact-liste">
        <ListeCoordonnees
          coordonnees={coordonnees}
          reseaux={reseaux}
          interactif={interactif}
        />
        {boutique.livraison_texte && (
          <div className="vt-contact-ligne">
            <small>Livraison</small>
            <strong>{boutique.livraison_texte}</strong>
          </div>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* POINTS FORTS                                                        */
/* ------------------------------------------------------------------ */

function BlocAtouts({ bloc }) {
  const points = lignesStructurees(bloc.texte)
    .filter((ligne) => ligne[0])
    .map(([titre, description]) => ({ titre, description }))
  const modele = bloc.modele || "bandeau"

  return (
    <>
      <header className="vt-section-tete">
        <div>
          {bloc.titre && <h2 className="vt-titre">{bloc.titre}</h2>}
        </div>
      </header>

      {points.length === 0 ? (
        <p className="vt-vide">
          Ajoutez vos points forts dans le Studio : un titre et une phrase par
          ligne.
        </p>
      ) : (
        <div className={`vt-atouts vt-atouts-${modele}`}>
          {points.map((point, index) => (
            <article className="vt-atout" key={`${point.titre}-${index}`}>
              <span
                className="vt-atout-marque"
                style={{ color: "var(--vt-bloc-accent-texte, var(--vt-accent))" }}
                aria-hidden="true"
              >
                {modele === "icones" ? "✓" : String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <strong>{point.titre}</strong>
                {point.description && <p>{point.description}</p>}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* PRESTATIONS                                                         */
/* ------------------------------------------------------------------ */

function BlocServices({ bloc, boutique, interactif, onPage }) {
  const prestations = lignesStructurees(bloc.texte)
    .filter((ligne) => ligne[0])
    .map(([nom, description, prix]) => ({ nom, description, prix }))
  const modele = bloc.modele || "cartes"
  const hrefContact = lienPage(boutique, "contact")

  return (
    <>
      <header className="vt-section-tete">
        <div>
          {bloc.titre && <h2 className="vt-titre">{bloc.titre}</h2>}
        </div>
      </header>

      {prestations.length === 0 ? (
        <p className="vt-vide">
          Ajoutez vos prestations dans le Studio : une prestation, sa
          description et son tarif par ligne.
        </p>
      ) : (
        <div className={`vt-services vt-services-${modele}`}>
          {prestations.map((prestation, index) => (
            <article className="vt-service" key={`${prestation.nom}-${index}`}>
              <span className="vt-service-num" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="vt-service-corps">
                <h3>{prestation.nom}</h3>
                {prestation.description && <p>{prestation.description}</p>}
              </div>
              {prestation.prix && (
                <strong className="vt-service-prix">{prestation.prix}</strong>
              )}
            </article>
          ))}
        </div>
      )}

      {bloc.bouton && (
        <div className="vt-services-cta">
          <Bouton
            interactif={interactif}
            href={hrefContact}
            onClick={(event) => onPage?.("contact", event)}
            className="vt-btn-glow"
            style={{ background: bloc.couleur }}
          >
            {bloc.bouton}
          </Bouton>
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* GALERIE DE RÉALISATIONS                                             */
/* ------------------------------------------------------------------ */

function BlocGalerie({ bloc, boutique, produits = [] }) {
  const personnalisees = lignesStructurees(bloc.texte)
    .filter((ligne) => ligne[0])
    .map(([url, legende]) => ({ url, legende }))
  const produitsIllustres = produits
    .filter((produit) => produit.image_url)
    .slice(0, 6)
    .map((produit) => ({ url: produit.image_url, legende: produit.nom }))
  const images = personnalisees.length ? personnalisees.slice(0, 6) : produitsIllustres
  const modele = bloc.modele || "mosaique"
  const elements = images.length
    ? images
    : [0, 1, 2].map((index) => ({
        url: "",
        legende: `Réalisation ${String(index + 1).padStart(2, "0")}`,
      }))

  return (
    <>
      <header className="vt-section-tete">
        <div>
          {bloc.titre && <h2 className="vt-titre">{bloc.titre}</h2>}
        </div>
      </header>

      <div className={`vt-real vt-real-${modele}`}>
        {elements.map((image, index) => (
          <figure className="vt-real-item" key={`${image.url}-${index}`}>
            {image.url ? (
              <img src={image.url} alt={image.legende || ""} loading="lazy" />
            ) : (
              <span
                className="vt-real-vide"
                style={{
                  background: `radial-gradient(circle at 30% 20%, ${bloc.couleur}, #17121f 74%)`,
                }}
                aria-hidden="true"
              >
                {initiales(boutique.nom)}
              </span>
            )}
            {image.legende && <figcaption>{image.legende}</figcaption>}
          </figure>
        ))}
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

function BlocFaq({ bloc }) {
  const questions = lignesStructurees(bloc.texte)
    .filter((ligne) => ligne[0])
    .map(([question, reponse]) => ({ question, reponse }))
  const modele = bloc.modele || "liste"

  return (
    <>
      <header className="vt-section-tete">
        <div>
          {bloc.titre && <h2 className="vt-titre">{bloc.titre}</h2>}
        </div>
      </header>

      {questions.length === 0 ? (
        <p className="vt-vide">
          Ajoutez vos questions dans le Studio : une question et sa réponse par
          ligne.
        </p>
      ) : (
        <div className={`vt-faq vt-faq-${modele}`}>
          {questions.map((element, index) => (
            <details
              className="vt-faq-item"
              key={`${element.question}-${index}`}
              open={modele === "carte" && index === 0}
            >
              <summary>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{element.question}</strong>
                <i aria-hidden="true">+</i>
              </summary>
              {element.reponse && <p>{element.reponse}</p>}
            </details>
          ))}
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* HORAIRES                                                            */
/* ------------------------------------------------------------------ */

function BlocHoraires({ bloc, boutique, interactif, onPage }) {
  const jours = lignesStructurees(bloc.texte)
    .filter((ligne) => ligne[0])
    .map(([jour, horaire]) => ({ jour, horaire }))
  const modele = bloc.modele || "table"
  const whatsapp = lienWhatsapp(
    boutique,
    `Bonjour ${boutique.nom}, je souhaite connaître vos disponibilités.`
  )
  const href = whatsapp || lienPage(boutique, "contact")

  return (
    <>
      <header className="vt-section-tete">
        <div>
          {bloc.titre && <h2 className="vt-titre">{bloc.titre}</h2>}
        </div>
      </header>

      {jours.length === 0 ? (
        <p className="vt-vide">
          Ajoutez vos horaires dans le Studio : un jour et ses horaires par
          ligne.
        </p>
      ) : (
        <div className={`vt-horaires vt-horaires-${modele}`}>
          {jours.map((element, index) => (
            <div className="vt-horaire" key={`${element.jour}-${index}`}>
              <span>{element.jour}</span>
              <strong>{element.horaire || "Fermé"}</strong>
            </div>
          ))}
        </div>
      )}

      {bloc.bouton && (
        <div className="vt-horaires-cta">
          <Bouton
            interactif={interactif}
            href={href}
            onClick={whatsapp ? undefined : (event) => onPage?.("contact", event)}
            className="vt-btn-ghost vt-btn-small"
          >
            {bloc.bouton}
          </Bouton>
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* COLLECTIONS                                                         */
/* ------------------------------------------------------------------ */

function BlocCollections({
  bloc,
  boutique,
  produits = [],
  categories = [],
  interactif,
  onCategorie,
}) {
  const collections = categories
    .map((categorie) => {
      const articles = produits.filter(
        (produit) => produit.categorie_id === categorie.id
      )
      return {
        ...categorie,
        total: articles.length,
        image: articles.find((produit) => produit.image_url)?.image_url || "",
      }
    })
    .filter((categorie) => categorie.total > 0)
  const modele = bloc.modele || "tuiles"

  function contenuCollection(collection) {
    return (
      <>
        <span className="vt-collection-visuel">
          {collection.image ? (
            <img src={collection.image} alt="" loading="lazy" />
          ) : (
            <span className="vt-collection-initiales">
              {initiales(collection.nom)}
            </span>
          )}
          <i>
            {collection.total} pièce{collection.total > 1 ? "s" : ""}
          </i>
        </span>
        <span className="vt-collection-corps">
          <strong>{collection.nom}</strong>
          <small>Découvrir la collection</small>
          <b aria-hidden="true">→</b>
        </span>
      </>
    )
  }

  return (
    <>
      <header className="vt-section-tete">
        <div>
          {bloc.titre && <h2 className="vt-titre">{bloc.titre}</h2>}
          {bloc.texte && <p className="vt-intro">{bloc.texte}</p>}
        </div>
        {collections.length > 0 && (
          <span className="vt-compte-pastille">
            {collections.length} collection{collections.length > 1 ? "s" : ""}
          </span>
        )}
      </header>

      {collections.length === 0 ? (
        <p className="vt-vide">
          Les collections apparaîtront ici dès que des produits seront publiés
          dans une catégorie.
        </p>
      ) : (
        <div className={`vt-collections vt-collections-${modele}`}>
          {collections.map((collection, index) => {
            const href = lienPage(boutique, "boutique", { cat: collection.id })
            const ouvrir = (event) => {
              event?.preventDefault?.()
              onCategorie?.(collection.id)
            }

            return (
              <article className="vt-collection" key={collection.id}>
                {interactif ? (
                  <a
                    className="vt-collection-lien"
                    href={href}
                    onClick={ouvrir}
                    style={{ "--i": index }}
                  >
                    {contenuCollection(collection)}
                  </a>
                ) : (
                  <div className="vt-collection-lien" style={{ "--i": index }}>
                    {contenuCollection(collection)}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* RENDU PUBLIC                                                        */
/* ------------------------------------------------------------------ */

export function BlocVitrine({
  bloc,
  boutique,
  produits = [],
  categories = [],
  interactif = true,
  onPage,
  onProduit,
  onCategorie,
  messageVide,
}) {
  if (!bloc) return null

  const hrefProduit = (produit) => lienProduit(boutique, produit)

  if (bloc.type === "hero") {
    return (
      <BlocHero
        bloc={bloc}
        boutique={boutique}
        produits={produits}
        categories={categories}
        interactif={interactif}
        onPage={onPage}
      />
    )
  }

  if (bloc.type === "produits") {
    return (
      <BlocProduits
        bloc={bloc}
        boutique={boutique}
        produits={produits}
        categories={categories}
        hrefProduit={hrefProduit}
        onProduit={onProduit}
        messageVide={messageVide}
      />
    )
  }

  if (bloc.type === "collections") {
    return (
      <BlocCollections
        bloc={bloc}
        boutique={boutique}
        produits={produits}
        categories={categories}
        interactif={interactif}
        onCategorie={onCategorie}
      />
    )
  }

  if (bloc.type === "services") {
    return (
      <BlocServices
        bloc={bloc}
        boutique={boutique}
        interactif={interactif}
        onPage={onPage}
      />
    )
  }

  if (bloc.type === "atouts") {
    return <BlocAtouts bloc={bloc} />
  }

  if (bloc.type === "galerie") {
    return (
      <BlocGalerie bloc={bloc} boutique={boutique} produits={produits} />
    )
  }

  if (bloc.type === "defile") {
    return <BlocDefile bloc={bloc} />
  }

  if (bloc.type === "chiffres") {
    return (
      <BlocChiffres
        bloc={bloc}
        boutique={boutique}
        produits={produits}
        categories={categories}
      />
    )
  }

  if (bloc.type === "faq") {
    return <BlocFaq bloc={bloc} />
  }

  if (bloc.type === "horaires") {
    return (
      <BlocHoraires
        bloc={bloc}
        boutique={boutique}
        interactif={interactif}
        onPage={onPage}
      />
    )
  }

  if (bloc.type === "contact") {
    return <BlocContact bloc={bloc} boutique={boutique} interactif={interactif} />
  }

  if (bloc.type === "avis") {
    return <BlocAvis bloc={bloc} />
  }

  return <BlocTexte bloc={bloc} />
}
