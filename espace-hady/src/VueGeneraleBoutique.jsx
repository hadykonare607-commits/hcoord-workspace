import { useCallback, useEffect, useMemo, useState } from "react"
import { supabase } from "./supabase"
import {
  infoStatut,
  formatMontant,
  formatDate,
  nombre,
} from "./backoffice"
import "./Backoffice.css"

async function chargerVueGenerale(boutiqueId) {
  const [produitsRes, commandesRes, clientsRes] = await Promise.all([
    supabase
      .from("produits")
      .select("id, nom, stock, statut")
      .eq("boutique_id", boutiqueId),
    supabase
      .from("commandes")
      .select("id, numero, statut, total, created_at, clients(nom)")
      .eq("boutique_id", boutiqueId)
      .order("created_at", { ascending: false })
      .limit(1000),
    supabase
      .from("clients")
      .select("id", { count: "exact", head: true })
      .eq("boutique_id", boutiqueId),
  ])

  if (produitsRes.error) throw produitsRes.error
  if (commandesRes.error) throw commandesRes.error
  if (clientsRes.error) throw clientsRes.error

  return {
    produits: produitsRes.data ?? [],
    commandes: commandesRes.data ?? [],
    nombreClients: clientsRes.count ?? 0,
  }
}

export default function VueGeneraleBoutique({ boutique, onOuvrirPage }) {
  const boutiqueId = boutique.id
  const devise = boutique.devise || "XOF"

  const [produits, setProduits] = useState([])
  const [commandes, setCommandes] = useState([])
  const [nombreClients, setNombreClients] = useState(0)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState("")

  const rafraichir = useCallback(async () => {
    try {
      const donnees = await chargerVueGenerale(boutiqueId)
      setProduits(donnees.produits)
      setCommandes(donnees.commandes)
      setNombreClients(donnees.nombreClients)
      setErreur("")
    } catch (error) {
      setErreur(`Chargement impossible : ${error.message}`)
    } finally {
      setChargement(false)
    }
  }, [boutiqueId])

  useEffect(() => {
    let actif = true

    async function demarrer() {
      try {
        const donnees = await chargerVueGenerale(boutiqueId)
        if (!actif) return
        setProduits(donnees.produits)
        setCommandes(donnees.commandes)
        setNombreClients(donnees.nombreClients)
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
  }, [boutiqueId])

  const donnees = useMemo(() => {
    const valides = commandes.filter((commande) => commande.statut !== "annulee")
    const chiffre = valides.reduce(
      (somme, commande) => somme + nombre(commande.total),
      0
    )

    const publies = produits.filter((produit) => produit.statut === "publie")
    const brouillons = produits.filter((produit) => produit.statut !== "publie")
    const ruptures = produits.filter((produit) => nombre(produit.stock) <= 0)
    const stocksFaibles = produits.filter((produit) => {
      const stock = nombre(produit.stock)
      return stock > 0 && stock <= 3
    })
    const aTraiter = commandes.filter(
      (commande) => commande.statut === "en_attente"
    ).length

    return {
      chiffre,
      nombreCommandes: valides.length,
      publies: publies.length,
      brouillons: brouillons.length,
      ruptures: ruptures.length,
      stocksFaibles: stocksFaibles.length,
      aTraiter,
    }
  }, [produits, commandes])

  const alertes = [
    donnees.aTraiter > 0 && {
      ton: "attente",
      texte: `${donnees.aTraiter} commande${donnees.aTraiter > 1 ? "s" : ""} en attente de traitement`,
    },
    donnees.ruptures > 0 && {
      ton: "danger",
      texte: `${donnees.ruptures} produit${donnees.ruptures > 1 ? "s" : ""} en rupture de stock`,
    },
    donnees.stocksFaibles > 0 && {
      ton: "attente",
      texte: `${donnees.stocksFaibles} produit${donnees.stocksFaibles > 1 ? "s" : ""} à stock faible (3 ou moins)`,
    },
    donnees.brouillons > 0 && {
      ton: "neutre",
      texte: `${donnees.brouillons} produit${donnees.brouillons > 1 ? "s" : ""} en brouillon, non visible${donnees.brouillons > 1 ? "s" : ""}`,
    },
  ].filter(Boolean)

  return (
    <div className="bo-page vg-page">
      <header className="bo-head">
        <div>
          <p className="eyebrow">TABLEAU DE BORD</p>
          <h1>Vue générale</h1>
          <p className="boutique-description">
            L'essentiel de {boutique.nom} en un coup d'œil : activité, alertes et
            raccourcis.
          </p>
        </div>
        <button
          className="secondary-button"
          onClick={rafraichir}
          disabled={chargement}
        >
          {chargement ? "Actualisation…" : "Actualiser"}
        </button>
      </header>

      {erreur && (
        <div className="notice error" role="alert">
          {erreur}
        </div>
      )}

      <section className="bo-kpis" aria-label="Indicateurs de la boutique">
        <article className="bo-kpi">
          <span>Chiffre d'affaires</span>
          <strong>{formatMontant(donnees.chiffre, devise)}</strong>
          <small>Commandes non annulées</small>
        </article>
        <article className="bo-kpi">
          <span>Commandes</span>
          <strong>{donnees.nombreCommandes}</strong>
          <small>
            {donnees.aTraiter > 0
              ? `${donnees.aTraiter} à traiter`
              : "Aucune en attente"}
          </small>
        </article>
        <article className="bo-kpi">
          <span>Clients</span>
          <strong>{nombreClients}</strong>
          <small>Fiches enregistrées</small>
        </article>
        <article className="bo-kpi">
          <span>Produits</span>
          <strong>{produits.length}</strong>
          <small>
            {donnees.publies} publié{donnees.publies > 1 ? "s" : ""} ·{" "}
            {donnees.brouillons} brouillon{donnees.brouillons > 1 ? "s" : ""}
          </small>
        </article>
      </section>

      {chargement && commandes.length === 0 && produits.length === 0 ? (
        <div className="bo-empty" role="status">
          Chargement de la boutique…
        </div>
      ) : (
        <div className="vg-grid">
          <article className="stats-card">
            <div className="stats-card-head">
              <div>
                <h2>Activité récente</h2>
                <p>Les 5 dernières commandes</p>
              </div>
              <button
                type="button"
                className="secondary-button"
                onClick={() => onOuvrirPage("commandes")}
              >
                Tout voir
              </button>
            </div>

            {commandes.length === 0 ? (
              <div className="vg-empty">
                <p>
                  Aucune commande pour le moment. Enregistre la première vente
                  depuis l'onglet Commandes.
                </p>
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => onOuvrirPage("commandes")}
                >
                  Créer une commande
                </button>
              </div>
            ) : (
              <table className="bo-table">
                <thead>
                  <tr>
                    <th>Commande</th>
                    <th>Date</th>
                    <th>Client</th>
                    <th>Statut</th>
                    <th className="bo-num">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {commandes.slice(0, 5).map((commande) => {
                    const statut = infoStatut(commande.statut)
                    return (
                      <tr key={commande.id}>
                        <td>{commande.numero}</td>
                        <td>{formatDate(commande.created_at)}</td>
                        <td>{commande.clients?.nom || "Client de passage"}</td>
                        <td>
                          <span className={`bo-badge bo-badge-${statut.ton}`}>
                            {statut.libelle}
                          </span>
                        </td>
                        <td className="bo-num">
                          {formatMontant(commande.total, devise)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </article>

          <div className="vg-side">
            <article className="stats-card">
              <div className="stats-card-head">
                <div>
                  <h2>À surveiller</h2>
                  <p>Alertes de la boutique</p>
                </div>
              </div>

              {alertes.length === 0 ? (
                <p className="vg-ok">Tout est à jour, aucune alerte.</p>
              ) : (
                <ul className="vg-alerts">
                  {alertes.map((alerte) => (
                    <li key={alerte.texte}>
                      <span className={`bo-badge bo-badge-${alerte.ton}`}>
                        {alerte.ton === "danger" ? "Rupture" : "Info"}
                      </span>
                      <span>{alerte.texte}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="stats-card">
              <div className="stats-card-head">
                <div>
                  <h2>Raccourcis</h2>
                  <p>Aller directement à l'action</p>
                </div>
              </div>

              <div className="vg-shortcuts">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => onOuvrirPage("commandes")}
                >
                  Commandes
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => onOuvrirPage("clients")}
                >
                  Clients
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => onOuvrirPage("produits")}
                >
                  Produits
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => onOuvrirPage("statistiques")}
                >
                  Statistiques
                </button>
              </div>
            </article>
          </div>
        </div>
      )}
    </div>
  )
}
