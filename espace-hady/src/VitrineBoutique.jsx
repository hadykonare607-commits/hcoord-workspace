import { useCallback, useEffect, useState } from "react"
import { supabase } from "./supabase"
import {
  creerConfigVitrine,
  normaliserConfig,
  lienVitrine,
} from "./vitrine"
import StudioVitrine from "./StudioVitrine"
import "./Backoffice.css"

function estTableAbsente(error) {
  if (!error) return false
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    /could not find the table|relation .* does not exist/i.test(
      error.message || ""
    )
  )
}

async function chargerVitrine(boutiqueId) {
  const [vitrineRes, produitsRes, categoriesRes] = await Promise.all([
    supabase
      .from("vitrines")
      .select("*")
      .eq("boutique_id", boutiqueId)
      .maybeSingle(),
    supabase
      .from("produits")
      .select(
        "id, nom, slug, description, prix, prix_promotionnel, image_url, stock, categorie_id, statut, created_at"
      )
      .eq("boutique_id", boutiqueId)
      .eq("statut", "publie")
      .order("created_at", { ascending: false }),
    supabase
      .from("categories")
      .select("id, nom, slug")
      .eq("boutique_id", boutiqueId)
      .order("nom", { ascending: true }),
  ])

  const tableAbsente = estTableAbsente(vitrineRes.error)

  if (vitrineRes.error && !tableAbsente) throw vitrineRes.error
  if (produitsRes.error) throw produitsRes.error
  if (categoriesRes.error) throw categoriesRes.error

  return {
    vitrine: vitrineRes.data ?? null,
    tableAbsente,
    produits: produitsRes.data ?? [],
    categories: categoriesRes.data ?? [],
  }
}

export default function VitrineBoutique({ boutique }) {
  const boutiqueId = boutique.id

  const [config, setConfig] = useState(() => creerConfigVitrine(boutique))
  const [publiee, setPubliee] = useState(false)
  const [produits, setProduits] = useState([])
  const [categories, setCategories] = useState([])
  const [chargement, setChargement] = useState(true)
  const [enregistrement, setEnregistrement] = useState(false)
  const [erreur, setErreur] = useState("")
  const [message, setMessage] = useState("")
  const [tableAbsente, setTableAbsente] = useState(false)

  const lien = lienVitrine(boutique)

  useEffect(() => {
    let actif = true

    async function demarrer() {
      try {
        const donnees = await chargerVitrine(boutiqueId)
        if (!actif) return

        setConfig(normaliserConfig(donnees.vitrine?.config, boutique))
        setPubliee(Boolean(donnees.vitrine?.publiee))
        setProduits(donnees.produits)
        setCategories(donnees.categories)
        setTableAbsente(donnees.tableAbsente)
        setErreur("")
      } catch (error) {
        if (actif) setErreur(`Chargement impossible : ${error.message}`)
      }
      if (actif) setChargement(false)
    }

    demarrer()
    return () => {
      actif = false
    }
  }, [boutique, boutiqueId])

  const sauvegarder = useCallback(
    async (configSauvee, publieeSauvee) => {
      setEnregistrement(true)
      setErreur("")
      setMessage("")

      try {
        const { data, error } = await supabase
          .from("vitrines")
          .upsert(
            {
              boutique_id: boutiqueId,
              config: configSauvee,
              publiee: publieeSauvee,
            },
            { onConflict: "boutique_id" }
          )
          .select()
          .single()

        if (error) throw error

        setConfig(normaliserConfig(data.config, boutique))
        setPubliee(Boolean(data.publiee))
        setTableAbsente(false)
        setMessage(
          publieeSauvee
            ? "Vitrine enregistrée et publiée."
            : "Vitrine enregistrée en brouillon."
        )
      } catch (error) {
        console.error(error)
        if (estTableAbsente(error)) setTableAbsente(true)
        setErreur(
          `Enregistrement impossible : ${error.message || "erreur inconnue"}`
        )
      } finally {
        setEnregistrement(false)
      }
    },
    [boutique, boutiqueId]
  )

  async function copierLien() {
    if (!lien) {
      setErreur(
        "Aucun identifiant de boutique. Enregistre d'abord les paramètres de la boutique."
      )
      return
    }

    try {
      await navigator.clipboard.writeText(lien)
      setMessage("Lien de la vitrine copié.")
    } catch {
      setErreur(
        "Copie automatique impossible : sélectionne le lien affiché puis Ctrl+C."
      )
    }
  }

  return (
    <div className="bo-page vitrine-page">
      <header className="bo-head">
        <div>
          <p className="eyebrow">SITE PUBLIC</p>
          <h1>Vitrine</h1>
          <p className="boutique-description">
            Compose le site public de {boutique.nom} : sections, couleurs,
            produits publiés et contact WhatsApp. Aucune carte bancaire, les
            commandes arrivent directement sur WhatsApp.
          </p>
        </div>
        <div className="vitrine-head-actions">
          <span
            className={`bo-badge ${publiee ? "bo-badge-succes" : "bo-badge-neutre"}`}
          >
            {publiee ? "En ligne" : "Brouillon"}
          </span>
          <button
            type="button"
            className="secondary-button"
            onClick={copierLien}
            disabled={!lien}
          >
            Copier le lien
          </button>
          {publiee && lien ? (
            <a
              className="primary-button vitrine-lien-bouton"
              href={lien}
              target="_blank"
              rel="noreferrer"
            >
              Voir la vitrine
            </a>
          ) : (
            <span className="secondary-button vitrine-lien-bouton desactive">
              Voir la vitrine
            </span>
          )}
        </div>
      </header>

      {erreur && (
        <div className="notice error" role="alert">
          {erreur}
        </div>
      )}
      {message && (
        <div className="notice success" role="status">
          {message}
        </div>
      )}

      {tableAbsente && (
        <div className="notice error" role="alert">
          <strong>La vitrine n'est pas encore activée en base.</strong> Exécute
          le script <code>SUPABASE_VITRINE_PROPOSED.sql</code> dans l'éditeur SQL
          Supabase, puis recharge cette page. Le Studio reste utilisable en
          aperçu, mais l'enregistrement échouera tant que la table
          <code>vitrines</code> n'existe pas.
        </div>
      )}

      <section className="vitrine-bandeau" aria-label="Lien public de la vitrine">
        <div className="vitrine-lien-champ">
          <small>Lien public</small>
          <input
            readOnly
            value={lien || "Identifiant de boutique manquant"}
            onFocus={(event) => event.target.select()}
          />
        </div>
        <p>
          {produits.length} produit{produits.length > 1 ? "s" : ""} publié
          {produits.length > 1 ? "s" : ""} · les brouillons sont masqués.
        </p>
      </section>

      {chargement ? (
        <div className="bo-empty" role="status">
          Chargement de la vitrine…
        </div>
      ) : (
        <StudioVitrine
          key={boutique.id}
          boutique={boutique}
          configInitiale={config}
          publiee={publiee}
          produits={produits}
          categories={categories}
          onSauvegarder={sauvegarder}
          enregistrement={enregistrement}
          message={message}
        />
      )}
    </div>
  )
}
