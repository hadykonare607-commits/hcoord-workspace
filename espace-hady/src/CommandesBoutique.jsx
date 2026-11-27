import { useCallback, useEffect, useMemo, useState } from "react"
import { supabase } from "./supabase"
import {
  STATUTS_COMMANDE,
  STATUTS_PAIEMENT,
  METHODES_PAIEMENT,
  infoStatut,
  infoPaiement,
  libelleMethode,
  formatMontant,
  formatDateHeure,
  estDansPeriode,
  nombre,
} from "./backoffice"
import "./Backoffice.css"

const PERIODES = [
  { valeur: "7", libelle: "7 derniers jours" },
  { valeur: "30", libelle: "30 derniers jours" },
  { valeur: "90", libelle: "90 derniers jours" },
  { valeur: "tous", libelle: "Tout l'historique" },
]

const STATUTS_ACTIFS = STATUTS_COMMANDE.filter(
  (statut) => statut.valeur !== "annulee"
)

function prixProduit(produit) {
  return nombre(produit?.prix_promotionnel ?? produit?.prix)
}

function trierLignes(lignes) {
  return [...(lignes ?? [])].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  )
}

async function chargerCommandes(boutiqueId) {
  const { data, error } = await supabase
    .from("commandes")
    .select("*, clients(id, nom, telephone), commande_lignes(*)")
    .eq("boutique_id", boutiqueId)
    .order("created_at", { ascending: false })
    .limit(300)

  if (error) throw error
  return data ?? []
}

export default function CommandesBoutique({ boutique }) {
  const boutiqueId = boutique.id
  const devise = boutique.devise || "XOF"

  const [commandes, setCommandes] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState("")
  const [message, setMessage] = useState("")
  const [recherche, setRecherche] = useState("")
  const [filtreStatut, setFiltreStatut] = useState("tous")
  const [periode, setPeriode] = useState("30")

  const [creationOuverte, setCreationOuverte] = useState(false)
  const [detail, setDetail] = useState(null)
  const [noteEdition, setNoteEdition] = useState("")
  const [erreurDetail, setErreurDetail] = useState("")
  const [mutation, setMutation] = useState(false)
  const [confirmationAnnulation, setConfirmationAnnulation] = useState(false)

  const rafraichir = useCallback(async () => {
    try {
      const data = await chargerCommandes(boutiqueId)
      setCommandes(data)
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
        const data = await chargerCommandes(boutiqueId)
        if (!actif) return
        setCommandes(data)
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

  useEffect(() => {
    if (!detail) return undefined

    function surTouche(event) {
      if (event.key === "Escape" && !mutation) setDetail(null)
    }

    document.addEventListener("keydown", surTouche)
    return () => document.removeEventListener("keydown", surTouche)
  }, [detail, mutation])

  const commandesFiltrees = useMemo(() => {
    const terme = recherche.trim().toLocaleLowerCase("fr")

    return commandes.filter((commande) => {
      if (filtreStatut !== "tous" && commande.statut !== filtreStatut) return false
      if (!estDansPeriode(commande.created_at, periode)) return false

      if (terme) {
        const contenu = [
          commande.numero,
          commande.clients?.nom,
          commande.clients?.telephone,
          commande.note,
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase("fr")

        if (!contenu.includes(terme)) return false
      }

      return true
    })
  }, [commandes, filtreStatut, periode, recherche])

  const stats = useMemo(() => {
    const dansPeriode = commandes.filter((commande) =>
      estDansPeriode(commande.created_at, periode)
    )
    const valides = dansPeriode.filter((commande) => commande.statut !== "annulee")
    const chiffre = valides.reduce((somme, commande) => somme + nombre(commande.total), 0)

    return {
      chiffre,
      nombreCommandes: valides.length,
      enAttente: dansPeriode.filter((commande) => commande.statut === "en_attente").length,
      panierMoyen: valides.length ? chiffre / valides.length : 0,
    }
  }, [commandes, periode])

  function ouvrirDetail(commande) {
    setDetail(commande)
    setNoteEdition(commande.note ?? "")
    setErreurDetail("")
    setConfirmationAnnulation(false)
  }

  async function mettreAJourCommande(patch, options = {}) {
    if (!detail) return
    setMutation(true)
    setErreurDetail("")

    try {
      const { data, error } = await supabase
        .from("commandes")
        .update(patch)
        .eq("id", detail.id)
        .select("*, clients(id, nom, telephone), commande_lignes(*)")
        .single()

      if (error) throw error

      setDetail(data)
      setCommandes((liste) =>
        liste.map((commande) => (commande.id === data.id ? data : commande))
      )
      setConfirmationAnnulation(false)
      setMessage(options.message || "Commande mise à jour.")
    } catch (error) {
      console.error(error)
      setErreurDetail(error.message || "La mise à jour de la commande a échoué.")
    } finally {
      setMutation(false)
    }
  }

  async function enregistrerNote() {
    await mettreAJourCommande(
      { note: noteEdition.trim() || null },
      { message: "Note enregistrée." }
    )
  }

  function apresCreation(numero) {
    setCreationOuverte(false)
    setMessage(numero ? `Commande ${numero} créée.` : "Commande créée.")
    rafraichir()
  }

  return (
    <div className="bo-page">
      <header className="bo-head">
        <div>
          <p className="eyebrow">EXPLOITATION</p>
          <h1>Commandes</h1>
          <p className="boutique-description">
            Saisis les commandes reçues par WhatsApp, téléphone ou en boutique.
            Le stock est ajusté automatiquement à l'enregistrement.
          </p>
        </div>
        <button className="primary-button" onClick={() => setCreationOuverte(true)}>
          + Nouvelle commande
        </button>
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

      <section className="bo-kpis" aria-label="Indicateurs de la période">
        <article className="bo-kpi">
          <span>Chiffre d'affaires</span>
          <strong>{formatMontant(stats.chiffre, devise)}</strong>
          <small>Commandes non annulées</small>
        </article>
        <article className="bo-kpi">
          <span>Commandes</span>
          <strong>{stats.nombreCommandes}</strong>
          <small>Sur la période sélectionnée</small>
        </article>
        <article className="bo-kpi">
          <span>Panier moyen</span>
          <strong>{formatMontant(stats.panierMoyen, devise)}</strong>
          <small>Par commande validée</small>
        </article>
        <article className="bo-kpi">
          <span>À traiter</span>
          <strong>{stats.enAttente}</strong>
          <small>Commandes en attente</small>
        </article>
      </section>

      <div className="bo-toolbar">
        <label className="bo-search">
          Rechercher
          <input
            type="search"
            value={recherche}
            onChange={(event) => setRecherche(event.target.value)}
            placeholder="Numéro, client, téléphone…"
          />
        </label>
        <label className="bo-select">
          Statut
          <select value={filtreStatut} onChange={(event) => setFiltreStatut(event.target.value)}>
            <option value="tous">Tous les statuts</option>
            {STATUTS_COMMANDE.map((statut) => (
              <option key={statut.valeur} value={statut.valeur}>
                {statut.libelle}
              </option>
            ))}
          </select>
        </label>
        <label className="bo-select">
          Période
          <select value={periode} onChange={(event) => setPeriode(event.target.value)}>
            {PERIODES.map((element) => (
              <option key={element.valeur} value={element.valeur}>
                {element.libelle}
              </option>
            ))}
          </select>
        </label>
        <button className="secondary-button" onClick={rafraichir} disabled={chargement}>
          {chargement ? "Actualisation…" : "Actualiser"}
        </button>
      </div>

      {chargement && commandes.length === 0 ? (
        <div className="bo-empty" role="status">
          Chargement des commandes…
        </div>
      ) : commandesFiltrees.length === 0 ? (
        <div className="bo-empty">
          <h3>{commandes.length ? "Aucun résultat" : "Aucune commande pour le moment"}</h3>
          <p>
            {commandes.length
              ? "Modifie la recherche, le statut ou la période."
              : "Crée la première commande pour commencer à suivre l'activité."}
          </p>
          {!commandes.length && (
            <button className="primary-button" onClick={() => setCreationOuverte(true)}>
              Créer une commande
            </button>
          )}
        </div>
      ) : (
        <div className="bo-list">
          <div className="bo-list-head" aria-hidden="true">
            <span>Commande</span>
            <span>Client</span>
            <span>Total</span>
            <span>Statut</span>
            <span>Paiement</span>
            <span />
          </div>

          {commandesFiltrees.map((commande) => {
            const statut = infoStatut(commande.statut)
            const paiement = infoPaiement(commande.paiement_statut)

            return (
              <button
                type="button"
                key={commande.id}
                className="bo-row"
                onClick={() => ouvrirDetail(commande)}
              >
                <span className="bo-row-main">
                  <strong>{commande.numero}</strong>
                  <small>{formatDateHeure(commande.created_at)}</small>
                </span>
                <span className="bo-row-client">
                  <strong>{commande.clients?.nom || "Client de passage"}</strong>
                  <small>{commande.clients?.telephone || "—"}</small>
                </span>
                <span className="bo-row-total">{formatMontant(commande.total, devise)}</span>
                <span>
                  <span className={`bo-badge bo-badge-${statut.ton}`}>{statut.libelle}</span>
                </span>
                <span>
                  <span className={`bo-badge bo-badge-${paiement.ton}`}>{paiement.libelle}</span>
                </span>
                <span className="bo-row-chevron" aria-hidden="true">
                  ›
                </span>
              </button>
            )
          })}
        </div>
      )}

      {creationOuverte && (
        <NouvelleCommande
          boutique={boutique}
          onFermer={() => setCreationOuverte(false)}
          onCree={apresCreation}
        />
      )}

      {detail && (
        <div
          className="bo-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !mutation) setDetail(null)
          }}
        >
          <section
            className="bo-dialog bo-dialog-large"
            role="dialog"
            aria-modal="true"
            aria-labelledby="commande-detail-titre"
          >
            <header className="bo-dialog-head">
              <div>
                <p className="eyebrow">COMMANDE</p>
                <h2 id="commande-detail-titre">{detail.numero}</h2>
                <small>
                  {formatDateHeure(detail.created_at)} ·{" "}
                  {detail.clients?.nom || "Client de passage"}
                </small>
              </div>
              <button
                type="button"
                className="bo-close"
                onClick={() => setDetail(null)}
                disabled={mutation}
                aria-label="Fermer"
              >
                ×
              </button>
            </header>

            {erreurDetail && (
              <div className="notice error" role="alert">
                {erreurDetail}
              </div>
            )}

            <div className="bo-detail-grid">
              <div className="bo-detail-main">
                <h3>Articles</h3>
                <table className="bo-table">
                  <thead>
                    <tr>
                      <th>Produit</th>
                      <th className="bo-num">Qté</th>
                      <th className="bo-num">Prix unitaire</th>
                      <th className="bo-num">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trierLignes(detail.commande_lignes).map((ligne) => (
                      <tr key={ligne.id}>
                        <td>{ligne.nom_produit}</td>
                        <td className="bo-num">{ligne.quantite}</td>
                        <td className="bo-num">{formatMontant(ligne.prix_unitaire, devise)}</td>
                        <td className="bo-num">{formatMontant(ligne.total_ligne, devise)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <dl className="bo-totaux">
                  <div>
                    <dt>Sous-total</dt>
                    <dd>{formatMontant(detail.sous_total, devise)}</dd>
                  </div>
                  <div>
                    <dt>Remise</dt>
                    <dd>− {formatMontant(detail.remise, devise)}</dd>
                  </div>
                  <div>
                    <dt>Livraison</dt>
                    <dd>{formatMontant(detail.livraison, devise)}</dd>
                  </div>
                  <div className="bo-total-final">
                    <dt>Total</dt>
                    <dd>{formatMontant(detail.total, devise)}</dd>
                  </div>
                </dl>

                {detail.note && (
                  <p className="bo-note-lue">
                    <small>Note de la commande</small>
                    {detail.note}
                  </p>
                )}
              </div>

              <aside className="bo-detail-side">
                <label className="bo-field">
                  Statut
                  <select
                    value={detail.statut}
                    onChange={(event) =>
                      mettreAJourCommande({ statut: event.target.value }, {
                        message: "Statut mis à jour.",
                      })
                    }
                    disabled={mutation || detail.statut === "annulee"}
                  >
                    {STATUTS_ACTIFS.map((statut) => (
                      <option key={statut.valeur} value={statut.valeur}>
                        {statut.libelle}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="bo-field">
                  Paiement
                  <select
                    value={detail.paiement_statut}
                    onChange={(event) =>
                      mettreAJourCommande({ paiement_statut: event.target.value }, {
                        message: "Paiement mis à jour.",
                      })
                    }
                    disabled={mutation}
                  >
                    {STATUTS_PAIEMENT.map((paiement) => (
                      <option key={paiement.valeur} value={paiement.valeur}>
                        {paiement.libelle}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="bo-info">
                  <small>Méthode de paiement</small>
                  <strong>{libelleMethode(detail.paiement_methode)}</strong>
                </div>

                <div className="bo-info">
                  <small>Client</small>
                  <strong>{detail.clients?.nom || "Client de passage"}</strong>
                  <span>{detail.clients?.telephone || "—"}</span>
                </div>

                <div className="bo-info">
                  <small>Stock</small>
                  <strong>{detail.stock_decremente ? "Décrémenté" : "Non ajusté"}</strong>
                </div>

                <label className="bo-field">
                  Note interne
                  <textarea
                    rows={3}
                    value={noteEdition}
                    onChange={(event) => setNoteEdition(event.target.value)}
                    placeholder="Précision sur la livraison, le client…"
                  />
                </label>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={enregistrerNote}
                  disabled={mutation || noteEdition === (detail.note ?? "")}
                >
                  Enregistrer la note
                </button>

                <div className="bo-danger-zone">
                  {detail.statut === "annulee" ? (
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() =>
                        mettreAJourCommande({ statut: "en_attente" }, {
                          message: "Commande réactivée.",
                        })
                      }
                      disabled={mutation}
                    >
                      Réactiver la commande
                    </button>
                  ) : confirmationAnnulation ? (
                    <div className="bo-confirm">
                      <p>Annuler cette commande ? Le stock sera restitué.</p>
                      <div>
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => setConfirmationAnnulation(false)}
                          disabled={mutation}
                        >
                          Non
                        </button>
                        <button
                          type="button"
                          className="bo-danger-button"
                          onClick={() =>
                            mettreAJourCommande({ statut: "annulee" }, {
                              message: "Commande annulée, stock restitué.",
                            })
                          }
                          disabled={mutation}
                        >
                          Oui, annuler
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="bo-danger-button"
                      onClick={() => setConfirmationAnnulation(true)}
                      disabled={mutation}
                    >
                      Annuler la commande
                    </button>
                  )}
                </div>
              </aside>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

function NouvelleCommande({ boutique, onFermer, onCree }) {
  const devise = boutique.devise || "XOF"

  const [clients, setClients] = useState([])
  const [produits, setProduits] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreurChargement, setErreurChargement] = useState("")
  const [erreur, setErreur] = useState("")
  const [envoi, setEnvoi] = useState(false)

  const [modeClient, setModeClient] = useState("existant")
  const [clientId, setClientId] = useState("")
  const [nomClientNouveau, setNomClientNouveau] = useState("")
  const [telephoneNouveau, setTelephoneNouveau] = useState("")

  const [rechercheProduit, setRechercheProduit] = useState("")
  const [panier, setPanier] = useState([])
  const [livraison, setLivraison] = useState(String(boutique.livraison_frais ?? 0))
  const [remise, setRemise] = useState("0")
  const [methode, setMethode] = useState("especes_livraison")
  const [note, setNote] = useState("")

  useEffect(() => {
    let actif = true

    async function demarrer() {
      const [clientsRes, produitsRes] = await Promise.all([
        supabase
          .from("clients")
          .select("id, nom, telephone")
          .eq("boutique_id", boutique.id)
          .order("nom", { ascending: true }),
        supabase
          .from("produits")
          .select("id, nom, prix, prix_promotionnel, stock, image_url")
          .eq("boutique_id", boutique.id)
          .order("nom", { ascending: true }),
      ])

      if (!actif) return

      if (clientsRes.error) setErreurChargement(clientsRes.error.message)
      else setClients(clientsRes.data ?? [])

      if (produitsRes.error) setErreurChargement(produitsRes.error.message)
      else setProduits(produitsRes.data ?? [])

      setChargement(false)
    }

    demarrer()
    return () => {
      actif = false
    }
  }, [boutique.id])

  useEffect(() => {
    function surTouche(event) {
      if (event.key === "Escape" && !envoi) onFermer()
    }

    document.addEventListener("keydown", surTouche)
    return () => document.removeEventListener("keydown", surTouche)
  }, [envoi, onFermer])

  const produitsFiltres = useMemo(() => {
    const terme = rechercheProduit.trim().toLocaleLowerCase("fr")
    if (!terme) return produits
    return produits.filter((produit) =>
      String(produit.nom || "").toLocaleLowerCase("fr").includes(terme)
    )
  }, [produits, rechercheProduit])

  const sousTotal = panier.reduce(
    (somme, ligne) => somme + ligne.prix * ligne.quantite,
    0
  )
  const total = Math.max(0, sousTotal - nombre(remise) + nombre(livraison))

  function ajouterProduit(produit) {
    const stock = nombre(produit.stock)
    if (stock <= 0) return

    setPanier((actuel) => {
      const existante = actuel.find((ligne) => ligne.produit_id === produit.id)

      if (existante) {
        if (existante.quantite >= stock) return actuel
        return actuel.map((ligne) =>
          ligne.produit_id === produit.id
            ? { ...ligne, quantite: ligne.quantite + 1 }
            : ligne
        )
      }

      return [
        ...actuel,
        {
          produit_id: produit.id,
          nom: produit.nom,
          prix: prixProduit(produit),
          quantite: 1,
          stock,
        },
      ]
    })
  }

  function changerQuantite(produitId, valeur) {
    const quantite = Math.max(1, Math.floor(nombre(valeur)))
    setPanier((actuel) =>
      actuel.map((ligne) =>
        ligne.produit_id === produitId
          ? { ...ligne, quantite: Math.min(quantite, ligne.stock) }
          : ligne
      )
    )
  }

  function retirerProduit(produitId) {
    setPanier((actuel) => actuel.filter((ligne) => ligne.produit_id !== produitId))
  }

  async function enregistrer(event) {
    event.preventDefault()
    setErreur("")

    if (panier.length === 0) {
      setErreur("Ajoute au moins un produit à la commande.")
      return
    }

    if (modeClient === "existant" && !clientId) {
      setErreur("Sélectionne un client, ou choisis « Client de passage ».")
      return
    }

    if (modeClient === "nouveau" && !nomClientNouveau.trim()) {
      setErreur("Saisis le nom du nouveau client.")
      return
    }

    setEnvoi(true)

    try {
      let idClient = null

      if (modeClient === "existant") {
        idClient = clientId
      } else if (modeClient === "nouveau") {
        const { data, error } = await supabase
          .from("clients")
          .insert({
            boutique_id: boutique.id,
            nom: nomClientNouveau.trim(),
            telephone: telephoneNouveau.trim() || null,
          })
          .select("id")
          .single()

        if (error) {
          if (error.code === "23505" && telephoneNouveau.trim()) {
            const { data: existant, error: erreurExistant } = await supabase
              .from("clients")
              .select("id")
              .eq("boutique_id", boutique.id)
              .eq("telephone", telephoneNouveau.trim())
              .maybeSingle()

            if (erreurExistant) throw erreurExistant
            if (!existant) throw error
            idClient = existant.id
          } else {
            throw error
          }
        } else {
          idClient = data.id
        }
      }

      const lignes = panier.map((ligne) => ({
        produit_id: ligne.produit_id,
        quantite: ligne.quantite,
        prix_unitaire: ligne.prix,
      }))

      const { data: idCommande, error: erreurCreation } = await supabase.rpc(
        "creer_commande",
        {
          p_boutique_id: boutique.id,
          p_client_id: idClient,
          p_lignes: lignes,
          p_livraison: nombre(livraison),
          p_remise: nombre(remise),
          p_paiement_methode: methode || null,
          p_note: note.trim() || null,
        }
      )

      if (erreurCreation) throw erreurCreation

      const { data: creee } = await supabase
        .from("commandes")
        .select("numero")
        .eq("id", idCommande)
        .single()

      onCree(creee?.numero)
    } catch (error) {
      console.error(error)
      setErreur(error.message || "La création de la commande a échoué.")
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div
      className="bo-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !envoi) onFermer()
      }}
    >
      <section
        className="bo-dialog bo-dialog-large"
        role="dialog"
        aria-modal="true"
        aria-labelledby="nouvelle-commande-titre"
      >
        <header className="bo-dialog-head">
          <div>
            <p className="eyebrow">ENCAISSEMENT</p>
            <h2 id="nouvelle-commande-titre">Nouvelle commande</h2>
            <small>Le stock est décrémenté dès l'enregistrement.</small>
          </div>
          <button
            type="button"
            className="bo-close"
            onClick={onFermer}
            disabled={envoi}
            aria-label="Fermer"
          >
            ×
          </button>
        </header>

        {erreurChargement && (
          <div className="notice error" role="alert">
            Chargement partiel : {erreurChargement}
          </div>
        )}
        {erreur && (
          <div className="notice error" role="alert">
            {erreur}
          </div>
        )}

        <form className="bo-create" onSubmit={enregistrer}>
          <div className="bo-create-main">
            <section className="bo-create-block">
              <h3>Client</h3>
              <div className="bo-segments" role="group" aria-label="Type de client">
                <button
                  type="button"
                  className={modeClient === "existant" ? "active" : ""}
                  onClick={() => setModeClient("existant")}
                >
                  Existant
                </button>
                <button
                  type="button"
                  className={modeClient === "nouveau" ? "active" : ""}
                  onClick={() => setModeClient("nouveau")}
                >
                  Nouveau
                </button>
                <button
                  type="button"
                  className={modeClient === "passage" ? "active" : ""}
                  onClick={() => setModeClient("passage")}
                >
                  Client de passage
                </button>
              </div>

              {modeClient === "existant" &&
                (clients.length === 0 ? (
                  <p className="bo-hint">
                    Aucun client enregistré. Choisis « Nouveau » pour en créer un
                    au passage.
                  </p>
                ) : (
                  <label className="bo-field">
                    Client
                    <select
                      value={clientId}
                      onChange={(event) => setClientId(event.target.value)}
                    >
                      <option value="">Sélectionner…</option>
                      {clients.map((client) => (
                        <option key={client.id} value={client.id}>
                          {client.nom}
                          {client.telephone ? ` · ${client.telephone}` : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}

              {modeClient === "nouveau" && (
                <div className="bo-grid-2">
                  <label className="bo-field">
                    Nom *
                    <input
                      value={nomClientNouveau}
                      onChange={(event) => setNomClientNouveau(event.target.value)}
                      maxLength={100}
                      placeholder="Nom du client"
                    />
                  </label>
                  <label className="bo-field">
                    Téléphone
                    <input
                      value={telephoneNouveau}
                      onChange={(event) => setTelephoneNouveau(event.target.value)}
                      placeholder="+221 77 000 00 00"
                    />
                  </label>
                </div>
              )}

              {modeClient === "passage" && (
                <p className="bo-hint">
                  La commande ne sera rattachée à aucun client. Tu pourras la
                  retrouver par son numéro.
                </p>
              )}
            </section>

            <section className="bo-create-block">
              <h3>Produits</h3>
              <label className="bo-field">
                Rechercher un produit
                <input
                  type="search"
                  value={rechercheProduit}
                  onChange={(event) => setRechercheProduit(event.target.value)}
                  placeholder="Nom du produit"
                />
              </label>

              {chargement ? (
                <p className="bo-hint">Chargement du catalogue…</p>
              ) : produitsFiltres.length === 0 ? (
                <p className="bo-hint">Aucun produit ne correspond.</p>
              ) : (
                <div className="bo-produits">
                  {produitsFiltres.map((produit) => {
                    const stock = nombre(produit.stock)
                    const dansPanier = panier.find(
                      (ligne) => ligne.produit_id === produit.id
                    )

                    return (
                      <button
                        type="button"
                        key={produit.id}
                        className="bo-produit"
                        onClick={() => ajouterProduit(produit)}
                        disabled={stock <= 0 || (dansPanier?.quantite ?? 0) >= stock}
                      >
                        <span className="bo-produit-nom">
                          <strong>{produit.nom}</strong>
                          <small>
                            {stock > 0 ? `Stock : ${stock}` : "Rupture de stock"}
                          </small>
                        </span>
                        <span className="bo-produit-prix">
                          {formatMontant(prixProduit(produit), devise)}
                        </span>
                        <span className="bo-produit-plus" aria-hidden="true">
                          +
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </section>
          </div>

          <aside className="bo-create-side">
            <h3>Panier</h3>

            {panier.length === 0 ? (
              <p className="bo-hint">Ajoute des produits depuis la liste.</p>
            ) : (
              <ul className="bo-panier">
                {panier.map((ligne) => (
                  <li key={ligne.produit_id}>
                    <div className="bo-panier-ligne">
                      <strong>{ligne.nom}</strong>
                      <small>
                        {formatMontant(ligne.prix, devise)} × {ligne.quantite}
                      </small>
                    </div>
                    <div className="bo-panier-actions">
                      <input
                        type="number"
                        min="1"
                        max={ligne.stock}
                        value={ligne.quantite}
                        onChange={(event) =>
                          changerQuantite(ligne.produit_id, event.target.value)
                        }
                        aria-label={`Quantité de ${ligne.nom}`}
                      />
                      <button
                        type="button"
                        onClick={() => retirerProduit(ligne.produit_id)}
                        aria-label={`Retirer ${ligne.nom}`}
                      >
                        ×
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="bo-grid-2">
              <label className="bo-field">
                Livraison
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={livraison}
                  onChange={(event) => setLivraison(event.target.value)}
                />
              </label>
              <label className="bo-field">
                Remise
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={remise}
                  onChange={(event) => setRemise(event.target.value)}
                />
              </label>
            </div>

            <label className="bo-field">
              Méthode de paiement
              <select value={methode} onChange={(event) => setMethode(event.target.value)}>
                {METHODES_PAIEMENT.map((element) => (
                  <option key={element.valeur} value={element.valeur}>
                    {element.libelle}
                  </option>
                ))}
              </select>
            </label>

            <label className="bo-field">
              Note
              <textarea
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Instructions de livraison…"
              />
            </label>

            <dl className="bo-totaux">
              <div>
                <dt>Sous-total</dt>
                <dd>{formatMontant(sousTotal, devise)}</dd>
              </div>
              <div>
                <dt>Remise</dt>
                <dd>− {formatMontant(nombre(remise), devise)}</dd>
              </div>
              <div>
                <dt>Livraison</dt>
                <dd>{formatMontant(nombre(livraison), devise)}</dd>
              </div>
              <div className="bo-total-final">
                <dt>Total</dt>
                <dd>{formatMontant(total, devise)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              className="primary-button"
              disabled={envoi || panier.length === 0}
            >
              {envoi ? "Enregistrement…" : "Enregistrer la commande"}
            </button>
          </aside>
        </form>
      </section>
    </div>
  )
}
