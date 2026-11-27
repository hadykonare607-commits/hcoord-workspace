import { useCallback, useEffect, useMemo, useState } from "react"
import { supabase } from "./supabase"
import {
  formatMontant,
  formatDate,
  initiales,
  infoStatut,
  nombre,
} from "./backoffice"
import "./Backoffice.css"

const TRIS = [
  { valeur: "recent", libelle: "Dernière commande" },
  { valeur: "nom", libelle: "Nom (A → Z)" },
  { valeur: "total", libelle: "Total dépensé" },
]

async function chargerClientsEtCommandes(boutiqueId) {
  const [clientsRes, commandesRes] = await Promise.all([
    supabase
      .from("clients")
      .select("*")
      .eq("boutique_id", boutiqueId)
      .order("created_at", { ascending: false }),
    supabase
      .from("commandes")
      .select("id, numero, client_id, total, statut, created_at")
      .eq("boutique_id", boutiqueId)
      .order("created_at", { ascending: false })
      .limit(500),
  ])

  if (clientsRes.error) throw clientsRes.error
  if (commandesRes.error) throw commandesRes.error

  return {
    clients: clientsRes.data ?? [],
    commandes: commandesRes.data ?? [],
  }
}

export default function ClientsBoutique({ boutique }) {
  const boutiqueId = boutique.id
  const devise = boutique.devise || "XOF"

  const [clients, setClients] = useState([])
  const [commandes, setCommandes] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState("")
  const [message, setMessage] = useState("")
  const [recherche, setRecherche] = useState("")
  const [tri, setTri] = useState("recent")

  const [creationOuverte, setCreationOuverte] = useState(false)
  const [detail, setDetail] = useState(null)
  const [form, setForm] = useState(null)
  const [erreurDetail, setErreurDetail] = useState("")
  const [mutation, setMutation] = useState(false)
  const [confirmationSuppression, setConfirmationSuppression] = useState(false)
  const [maintenant] = useState(() => Date.now())

  const rafraichir = useCallback(async () => {
    try {
      const donnees = await chargerClientsEtCommandes(boutiqueId)
      setClients(donnees.clients)
      setCommandes(donnees.commandes)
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
        const donnees = await chargerClientsEtCommandes(boutiqueId)
        if (!actif) return
        setClients(donnees.clients)
        setCommandes(donnees.commandes)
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

  const agregats = useMemo(() => {
    const map = new Map()
    for (const client of clients) {
      map.set(client.id, { nb: 0, total: 0, derniere: null })
    }

    for (const commande of commandes) {
      if (!commande.client_id) continue
      const agregat = map.get(commande.client_id)
      if (!agregat) continue

      if (commande.statut !== "annulee") {
        agregat.nb += 1
        agregat.total += nombre(commande.total)
      }

      if (
        !agregat.derniere ||
        new Date(commande.created_at) > new Date(agregat.derniere)
      ) {
        agregat.derniere = commande.created_at
      }
    }

    return map
  }, [clients, commandes])

  const liste = useMemo(() => {
    const terme = recherche.trim().toLocaleLowerCase("fr")
    const resultat = clients.filter((client) => {
      if (!terme) return true
      return [client.nom, client.telephone, client.email, client.adresse]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("fr")
        .includes(terme)
    })

    const valeur = (client) =>
      agregats.get(client.id) ?? { nb: 0, total: 0, derniere: null }

    resultat.sort((a, b) => {
      if (tri === "nom") return String(a.nom || "").localeCompare(String(b.nom || ""), "fr")
      if (tri === "total") return valeur(b).total - valeur(a).total
      const dateA = valeur(a).derniere || a.created_at
      const dateB = valeur(b).derniere || b.created_at
      return new Date(dateB).getTime() - new Date(dateA).getTime()
    })

    return resultat
  }, [clients, agregats, recherche, tri])

  const stats = useMemo(() => {
    const avecCommande = clients.filter((client) => (agregats.get(client.id)?.nb ?? 0) > 0)
    const nouveaux = clients.filter(
      (client) =>
        client.created_at &&
        new Date(client.created_at).getTime() >= maintenant - 30 * 86400000
    )
    const chiffre = commandes
      .filter((commande) => commande.client_id && commande.statut !== "annulee")
      .reduce((somme, commande) => somme + nombre(commande.total), 0)

    return {
      total: clients.length,
      nouveaux: nouveaux.length,
      actifs: avecCommande.length,
      chiffre,
    }
  }, [clients, commandes, agregats, maintenant])

  function ouvrirDetail(client) {
    setDetail(client)
    setForm({
      nom: client.nom ?? "",
      telephone: client.telephone ?? "",
      email: client.email ?? "",
      adresse: client.adresse ?? "",
      note: client.note ?? "",
    })
    setErreurDetail("")
    setConfirmationSuppression(false)
  }

  async function enregistrer(event) {
    event.preventDefault()
    if (!detail) return
    setErreurDetail("")

    const nom = form.nom.trim()
    if (!nom) {
      setErreurDetail("Le nom du client est obligatoire.")
      return
    }

    setMutation(true)

    try {
      const { data, error } = await supabase
        .from("clients")
        .update({
          nom,
          telephone: form.telephone.trim() || null,
          email: form.email.trim() || null,
          adresse: form.adresse.trim() || null,
          note: form.note.trim() || null,
        })
        .eq("id", detail.id)
        .select()
        .single()

      if (error) throw error

      setDetail(data)
      setForm({
        nom: data.nom ?? "",
        telephone: data.telephone ?? "",
        email: data.email ?? "",
        adresse: data.adresse ?? "",
        note: data.note ?? "",
      })
      setClients((listeClients) =>
        listeClients.map((client) => (client.id === data.id ? data : client))
      )
      setMessage("Client mis à jour.")
    } catch (error) {
      console.error(error)
      setErreurDetail(
        error.code === "23505"
          ? "Ce numéro de téléphone est déjà utilisé pour un autre client."
          : error.message || "La mise à jour du client a échoué."
      )
    } finally {
      setMutation(false)
    }
  }

  async function supprimerClient() {
    if (!detail) return

    if (!confirmationSuppression) {
      setConfirmationSuppression(true)
      return
    }

    setMutation(true)
    setErreurDetail("")

    try {
      const { error } = await supabase.from("clients").delete().eq("id", detail.id)
      if (error) throw error

      setDetail(null)
      setMessage("Client supprimé. Ses commandes sont conservées.")
      rafraichir()
    } catch (error) {
      console.error(error)
      setErreurDetail(error.message || "La suppression du client a échoué.")
      setConfirmationSuppression(false)
    } finally {
      setMutation(false)
    }
  }

  function apresCreation(client) {
    setCreationOuverte(false)
    setMessage(`Client « ${client.nom} » créé.`)
    rafraichir()
  }

  const commandesDuClient = detail
    ? commandes.filter((commande) => commande.client_id === detail.id)
    : []

  return (
    <div className="bo-page">
      <header className="bo-head">
        <div>
          <p className="eyebrow">RELATION CLIENT</p>
          <h1>Clients</h1>
          <p className="boutique-description">
            Les clients sont créés depuis une commande ou manuellement. Chaque
            fiche rassemble les coordonnées et l'historique d'achat.
          </p>
        </div>
        <button className="primary-button" onClick={() => setCreationOuverte(true)}>
          + Nouveau client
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

      <section className="bo-kpis" aria-label="Indicateurs clients">
        <article className="bo-kpi">
          <span>Clients</span>
          <strong>{stats.total}</strong>
          <small>Fiches enregistrées</small>
        </article>
        <article className="bo-kpi">
          <span>Nouveaux</span>
          <strong>{stats.nouveaux}</strong>
          <small>Sur les 30 derniers jours</small>
        </article>
        <article className="bo-kpi">
          <span>Clients acheteurs</span>
          <strong>{stats.actifs}</strong>
          <small>Au moins une commande</small>
        </article>
        <article className="bo-kpi">
          <span>Total dépensé</span>
          <strong>{formatMontant(stats.chiffre, devise)}</strong>
          <small>Commandes non annulées</small>
        </article>
      </section>

      <div className="bo-toolbar">
        <label className="bo-search">
          Rechercher
          <input
            type="search"
            value={recherche}
            onChange={(event) => setRecherche(event.target.value)}
            placeholder="Nom, téléphone, e-mail…"
          />
        </label>
        <label className="bo-select">
          Trier par
          <select value={tri} onChange={(event) => setTri(event.target.value)}>
            {TRIS.map((element) => (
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

      {chargement && clients.length === 0 ? (
        <div className="bo-empty" role="status">
          Chargement des clients…
        </div>
      ) : liste.length === 0 ? (
        <div className="bo-empty">
          <h3>{clients.length ? "Aucun résultat" : "Aucun client pour le moment"}</h3>
          <p>
            {clients.length
              ? "Modifie la recherche."
              : "Crée un client ici, ou directement depuis une nouvelle commande."}
          </p>
          {!clients.length && (
            <button className="primary-button" onClick={() => setCreationOuverte(true)}>
              Créer un client
            </button>
          )}
        </div>
      ) : (
        <div className="bo-list">
          <div className="bo-list-head bo-list-head-client" aria-hidden="true">
            <span>Client</span>
            <span>Commandes</span>
            <span>Total dépensé</span>
            <span>Dernière commande</span>
            <span />
          </div>

          {liste.map((client) => {
            const agregat = agregats.get(client.id) ?? {
              nb: 0,
              total: 0,
              derniere: null,
            }

            return (
              <button
                type="button"
                key={client.id}
                className="bo-row bo-row-client"
                onClick={() => ouvrirDetail(client)}
              >
                <span className="bo-client-identite">
                  <span className="bo-avatar">{initiales(client.nom)}</span>
                  <span className="bo-client-nom">
                    <strong>{client.nom}</strong>
                    <small>{client.telephone || client.email || "—"}</small>
                  </span>
                </span>
                <span className="bo-row-client-meta">
                  <strong>{agregat.nb}</strong>
                  <small>commande{agregat.nb > 1 ? "s" : ""}</small>
                </span>
                <span className="bo-row-client-meta">
                  <strong>{formatMontant(agregat.total, devise)}</strong>
                  <small>cumulé</small>
                </span>
                <span className="bo-row-client-meta">
                  <strong>{agregat.derniere ? formatDate(agregat.derniere) : "—"}</strong>
                  <small>dernière</small>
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
        <NouveauClient
          boutique={boutique}
          onFermer={() => setCreationOuverte(false)}
          onCree={apresCreation}
        />
      )}

      {detail && form && (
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
            aria-labelledby="client-detail-titre"
          >
            <header className="bo-dialog-head">
              <div className="bo-client-dialog-title">
                <span className="bo-avatar bo-avatar-large">{initiales(detail.nom)}</span>
                <div>
                  <p className="eyebrow">FICHE CLIENT</p>
                  <h2 id="client-detail-titre">{detail.nom}</h2>
                  <small>Créé le {formatDate(detail.created_at)}</small>
                </div>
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
                <h3>Historique des commandes</h3>

                {commandesDuClient.length === 0 ? (
                  <p className="bo-hint">Aucune commande pour ce client.</p>
                ) : (
                  <table className="bo-table">
                    <thead>
                      <tr>
                        <th>Commande</th>
                        <th>Date</th>
                        <th>Statut</th>
                        <th className="bo-num">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {commandesDuClient.map((commande) => {
                        const statut = infoStatut(commande.statut)
                        return (
                          <tr key={commande.id}>
                            <td>{commande.numero}</td>
                            <td>{formatDate(commande.created_at)}</td>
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

                <dl className="bo-totaux">
                  <div>
                    <dt>Commandes</dt>
                    <dd>{commandesDuClient.filter((c) => c.statut !== "annulee").length}</dd>
                  </div>
                  <div className="bo-total-final">
                    <dt>Total dépensé</dt>
                    <dd>
                      {formatMontant(
                        commandesDuClient
                          .filter((commande) => commande.statut !== "annulee")
                          .reduce((somme, commande) => somme + nombre(commande.total), 0),
                        devise
                      )}
                    </dd>
                  </div>
                </dl>
              </div>

              <aside className="bo-detail-side">
                <form className="bo-client-form" onSubmit={enregistrer}>
                  <label className="bo-field">
                    Nom *
                    <input
                      value={form.nom}
                      onChange={(event) =>
                        setForm((actuel) => ({ ...actuel, nom: event.target.value }))
                      }
                      maxLength={100}
                      required
                    />
                  </label>

                  <label className="bo-field">
                    Téléphone
                    <input
                      value={form.telephone}
                      onChange={(event) =>
                        setForm((actuel) => ({
                          ...actuel,
                          telephone: event.target.value,
                        }))
                      }
                      placeholder="+221 77 000 00 00"
                    />
                  </label>

                  <label className="bo-field">
                    E-mail
                    <input
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        setForm((actuel) => ({ ...actuel, email: event.target.value }))
                      }
                      placeholder="client@email.com"
                    />
                  </label>

                  <label className="bo-field">
                    Adresse
                    <input
                      value={form.adresse}
                      onChange={(event) =>
                        setForm((actuel) => ({ ...actuel, adresse: event.target.value }))
                      }
                      placeholder="Quartier, ville"
                    />
                  </label>

                  <label className="bo-field">
                    Note
                    <textarea
                      rows={3}
                      value={form.note}
                      onChange={(event) =>
                        setForm((actuel) => ({ ...actuel, note: event.target.value }))
                      }
                      placeholder="Préférences, historique de la relation…"
                    />
                  </label>

                  <button type="submit" className="primary-button" disabled={mutation}>
                    {mutation ? "Enregistrement…" : "Enregistrer"}
                  </button>
                </form>

                <div className="bo-danger-zone">
                  {confirmationSuppression ? (
                    <div className="bo-confirm">
                      <p>
                        Supprimer ce client ? Ses commandes sont conservées mais ne
                        seront plus rattachées à une fiche client.
                      </p>
                      <div>
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => setConfirmationSuppression(false)}
                          disabled={mutation}
                        >
                          Non
                        </button>
                        <button
                          type="button"
                          className="bo-danger-button"
                          onClick={supprimerClient}
                          disabled={mutation}
                        >
                          Oui, supprimer
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="bo-danger-button"
                      onClick={() => setConfirmationSuppression(true)}
                      disabled={mutation}
                    >
                      Supprimer le client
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

function NouveauClient({ boutique, onFermer, onCree }) {
  const [nom, setNom] = useState("")
  const [telephone, setTelephone] = useState("")
  const [email, setEmail] = useState("")
  const [adresse, setAdresse] = useState("")
  const [note, setNote] = useState("")
  const [erreur, setErreur] = useState("")
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    function surTouche(event) {
      if (event.key === "Escape" && !envoi) onFermer()
    }

    document.addEventListener("keydown", surTouche)
    return () => document.removeEventListener("keydown", surTouche)
  }, [envoi, onFermer])

  async function enregistrer(event) {
    event.preventDefault()
    setErreur("")

    if (!nom.trim()) {
      setErreur("Le nom du client est obligatoire.")
      return
    }

    setEnvoi(true)

    try {
      const { data, error } = await supabase
        .from("clients")
        .insert({
          boutique_id: boutique.id,
          nom: nom.trim(),
          telephone: telephone.trim() || null,
          email: email.trim() || null,
          adresse: adresse.trim() || null,
          note: note.trim() || null,
        })
        .select()
        .single()

      if (error) throw error
      onCree(data)
    } catch (error) {
      console.error(error)
      setErreur(
        error.code === "23505"
          ? "Ce numéro de téléphone est déjà utilisé pour un autre client."
          : error.message || "La création du client a échoué."
      )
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
        className="bo-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="nouveau-client-titre"
      >
        <header className="bo-dialog-head">
          <div>
            <p className="eyebrow">NOUVELLE FICHE</p>
            <h2 id="nouveau-client-titre">Nouveau client</h2>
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

        {erreur && (
          <div className="notice error" role="alert">
            {erreur}
          </div>
        )}

        <form className="bo-form" onSubmit={enregistrer}>
          <label className="bo-field">
            Nom *
            <input
              value={nom}
              onChange={(event) => setNom(event.target.value)}
              maxLength={100}
              required
            />
          </label>

          <label className="bo-field">
            Téléphone
            <input
              value={telephone}
              onChange={(event) => setTelephone(event.target.value)}
              placeholder="+221 77 000 00 00"
            />
          </label>

          <label className="bo-field">
            E-mail
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="client@email.com"
            />
          </label>

          <label className="bo-field">
            Adresse
            <input
              value={adresse}
              onChange={(event) => setAdresse(event.target.value)}
              placeholder="Quartier, ville"
            />
          </label>

          <label className="bo-field">
            Note
            <textarea
              rows={3}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Préférences, contexte…"
            />
          </label>

          <footer className="bo-form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onFermer}
              disabled={envoi}
            >
              Annuler
            </button>
            <button type="submit" className="primary-button" disabled={envoi}>
              {envoi ? "Création…" : "Créer le client"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}
