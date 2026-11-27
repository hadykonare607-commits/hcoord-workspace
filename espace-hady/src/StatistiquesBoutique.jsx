import { useCallback, useEffect, useMemo, useState } from "react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { supabase } from "./supabase"
import {
  STATUTS_COMMANDE,
  infoStatut,
  formatMontant,
  formatDate,
  initiales,
  estDansPeriode,
  nombre,
} from "./backoffice"
import "./Backoffice.css"

const PERIODES = [
  { valeur: "7", libelle: "7 jours" },
  { valeur: "30", libelle: "30 jours" },
  { valeur: "90", libelle: "90 jours" },
  { valeur: "365", libelle: "12 mois" },
  { valeur: "tous", libelle: "Tout" },
]

const COULEURS_STATUT = {
  attente: "#f2c67e",
  info: "#9ec6f2",
  envoi: "#c3aaf2",
  succes: "#8ce0b3",
  danger: "#ff9dac",
  neutre: "#b3acba",
}

const JOUR = 86400000

const formatCourt = new Intl.NumberFormat("fr-FR", {
  notation: "compact",
  maximumFractionDigits: 1,
})

const formatJour = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "2-digit",
})

const formatMois = new Intl.DateTimeFormat("fr-FR", {
  month: "short",
  year: "2-digit",
})

const styleTooltip = {
  background: "#17151c",
  border: "1px solid #39313c",
  borderRadius: 10,
  color: "#f6f3f7",
  fontSize: 11,
}

function debutDeJour(valeur) {
  const date = new Date(valeur)
  date.setHours(0, 0, 0, 0)
  return date
}

function debutDeSemaine(valeur) {
  const date = debutDeJour(valeur)
  const decalage = (date.getDay() + 6) % 7
  date.setDate(date.getDate() - decalage)
  return date
}

function debutDeMois(valeur) {
  const date = debutDeJour(valeur)
  date.setDate(1)
  return date
}

function cleSeau(valeur, granularite) {
  if (granularite === "jour") return debutDeJour(valeur).getTime()
  if (granularite === "semaine") return debutDeSemaine(valeur).getTime()
  return debutDeMois(valeur).getTime()
}

function construireSerie(commandes, periode, maintenant) {
  const valides = commandes.filter((commande) => commande.statut !== "annulee")

  let debut
  if (periode === "tous") {
    debut = valides.length
      ? debutDeJour(
          Math.min(...valides.map((commande) => new Date(commande.created_at).getTime()))
        )
      : debutDeJour(maintenant)
  } else {
    debut = debutDeJour(maintenant - Number(periode) * JOUR)
  }

  const fin = debutDeJour(maintenant)
  const jours = Math.max(1, Math.round((fin.getTime() - debut.getTime()) / JOUR))
  const granularite = jours <= 31 ? "jour" : jours <= 120 ? "semaine" : "mois"

  const seaux = new Map()
  const curseur =
    granularite === "jour"
      ? new Date(debut)
      : granularite === "semaine"
        ? debutDeSemaine(debut)
        : debutDeMois(debut)

  while (curseur.getTime() <= fin.getTime()) {
    seaux.set(curseur.getTime(), {
      date: new Date(curseur),
      ca: 0,
      commandes: 0,
    })

    if (granularite === "jour") curseur.setDate(curseur.getDate() + 1)
    else if (granularite === "semaine") curseur.setDate(curseur.getDate() + 7)
    else curseur.setMonth(curseur.getMonth() + 1)
  }

  for (const commande of valides) {
    const temps = new Date(commande.created_at).getTime()
    if (temps < debut.getTime() || temps > maintenant) continue

    const seau = seaux.get(cleSeau(temps, granularite))
    if (!seau) continue

    seau.ca += nombre(commande.total)
    seau.commandes += 1
  }

  const points = [...seaux.values()].map((seau) => ({
    ...seau,
    libelle:
      granularite === "mois"
        ? formatMois.format(seau.date)
        : granularite === "semaine"
          ? `sem. ${formatJour.format(seau.date)}`
          : formatJour.format(seau.date),
  }))

  return { granularite, points }
}

async function chargerStatistiques(boutiqueId) {
  const [commandesRes, produitsRes, categoriesRes] = await Promise.all([
    supabase
      .from("commandes")
      .select(
        "id, numero, client_id, statut, total, created_at, clients(id, nom), commande_lignes(produit_id, nom_produit, quantite, total_ligne)"
      )
      .eq("boutique_id", boutiqueId)
      .order("created_at", { ascending: false })
      .limit(2000),
    supabase
      .from("produits")
      .select("id, nom, categorie_id, stock, statut")
      .eq("boutique_id", boutiqueId),
    supabase.from("categories").select("id, nom").eq("boutique_id", boutiqueId),
  ])

  if (commandesRes.error) throw commandesRes.error
  if (produitsRes.error) throw produitsRes.error
  if (categoriesRes.error) throw categoriesRes.error

  return {
    commandes: commandesRes.data ?? [],
    produits: produitsRes.data ?? [],
    categories: categoriesRes.data ?? [],
  }
}

export default function StatistiquesBoutique({ boutique }) {
  const boutiqueId = boutique.id
  const devise = boutique.devise || "XOF"

  const [commandes, setCommandes] = useState([])
  const [produits, setProduits] = useState([])
  const [categories, setCategories] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState("")
  const [periode, setPeriode] = useState("30")
  const [maintenant, setMaintenant] = useState(() => Date.now())

  const rafraichir = useCallback(async () => {
    try {
      const donnees = await chargerStatistiques(boutiqueId)
      setCommandes(donnees.commandes)
      setProduits(donnees.produits)
      setCategories(donnees.categories)
      setMaintenant(Date.now())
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
        const donnees = await chargerStatistiques(boutiqueId)
        if (!actif) return
        setCommandes(donnees.commandes)
        setProduits(donnees.produits)
        setCategories(donnees.categories)
        setMaintenant(Date.now())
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
    const dansPeriode = commandes.filter((commande) =>
      estDansPeriode(commande.created_at, periode)
    )
    const valides = dansPeriode.filter((commande) => commande.statut !== "annulee")
    const annulees = dansPeriode.length - valides.length

    const chiffre = valides.reduce(
      (somme, commande) => somme + nombre(commande.total),
      0
    )

    const statuts = STATUTS_COMMANDE.map((statut) => {
      const info = infoStatut(statut.valeur)
      return {
        ...info,
        nombre: dansPeriode.filter((commande) => commande.statut === statut.valeur)
          .length,
        couleur: COULEURS_STATUT[info.ton] ?? COULEURS_STATUT.neutre,
      }
    }).filter((statut) => statut.nombre > 0)

    const mapProduits = new Map()
    let articlesVendus = 0

    for (const commande of valides) {
      for (const ligne of commande.commande_lignes ?? []) {
        const cle = ligne.produit_id || `nom:${ligne.nom_produit}`
        const existant = mapProduits.get(cle) ?? {
          cle,
          nom: ligne.nom_produit,
          quantite: 0,
          ca: 0,
        }

        existant.quantite += nombre(ligne.quantite)
        existant.ca += nombre(ligne.total_ligne)
        mapProduits.set(cle, existant)
        articlesVendus += nombre(ligne.quantite)
      }
    }

    const topProduits = [...mapProduits.values()]
      .sort((a, b) => b.ca - a.ca)
      .slice(0, 5)

    const mapClients = new Map()
    for (const commande of valides) {
      if (!commande.client_id) continue

      const existant = mapClients.get(commande.client_id) ?? {
        id: commande.client_id,
        nom: commande.clients?.nom || "Client",
        commandes: 0,
        ca: 0,
      }

      existant.commandes += 1
      existant.ca += nombre(commande.total)
      mapClients.set(commande.client_id, existant)
    }

    const topClients = [...mapClients.values()]
      .sort((a, b) => b.ca - a.ca)
      .slice(0, 5)

    const nomCategorie = new Map(
      categories.map((categorie) => [categorie.id, categorie.nom])
    )
    const categorieDuProduit = new Map(
      produits.map((produit) => [produit.id, produit.categorie_id])
    )

    const mapCategories = new Map()
    for (const commande of valides) {
      for (const ligne of commande.commande_lignes ?? []) {
        const categorieId = ligne.produit_id
          ? categorieDuProduit.get(ligne.produit_id)
          : null
        const nom = categorieId
          ? nomCategorie.get(categorieId) || "Sans catégorie"
          : "Sans catégorie"

        mapCategories.set(nom, (mapCategories.get(nom) ?? 0) + nombre(ligne.total_ligne))
      }
    }

    const ventesCategories = [...mapCategories.entries()]
      .map(([nom, ca]) => ({ nom, ca }))
      .sort((a, b) => b.ca - a.ca)
      .slice(0, 8)

    return {
      chiffre,
      nombreCommandes: valides.length,
      panierMoyen: valides.length ? chiffre / valides.length : 0,
      tauxAnnulation: dansPeriode.length
        ? (annulees / dansPeriode.length) * 100
        : 0,
      annulees,
      articlesVendus,
      statuts,
      topProduits,
      topClients,
      ventesCategories,
    }
  }, [commandes, produits, categories, periode])

  const serie = useMemo(
    () => construireSerie(commandes, periode, maintenant),
    [commandes, periode, maintenant]
  )

  const aDesCommandes = donnees.nombreCommandes > 0 || donnees.annulees > 0
  const plusGrandProduit = donnees.topProduits[0]?.ca || 1
  const plusGrandClient = donnees.topClients[0]?.ca || 1
  const plusGrandeCategorie = donnees.ventesCategories[0]?.ca || 1

  return (
    <div className="bo-page stats-page">
      <header className="bo-head">
        <div>
          <p className="eyebrow">PILOTAGE</p>
          <h1>Statistiques</h1>
          <p className="boutique-description">
            Suis l'activité de {boutique.nom} : chiffre d'affaires, produits et
            clients qui comptent, commandes à traiter.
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

      <div className="stats-periodes" role="group" aria-label="Période analysée">
        {PERIODES.map((element) => (
          <button
            key={element.valeur}
            type="button"
            className={periode === element.valeur ? "active" : ""}
            onClick={() => setPeriode(element.valeur)}
          >
            {element.libelle}
          </button>
        ))}
      </div>

      <section className="bo-kpis" aria-label="Indicateurs de la période">
        <article className="bo-kpi">
          <span>Chiffre d'affaires</span>
          <strong>{formatMontant(donnees.chiffre, devise)}</strong>
          <small>Commandes non annulées</small>
        </article>
        <article className="bo-kpi">
          <span>Commandes</span>
          <strong>{donnees.nombreCommandes}</strong>
          <small>
            {donnees.articlesVendus} article
            {donnees.articlesVendus > 1 ? "s" : ""} vendu
            {donnees.articlesVendus > 1 ? "s" : ""}
          </small>
        </article>
        <article className="bo-kpi">
          <span>Panier moyen</span>
          <strong>{formatMontant(donnees.panierMoyen, devise)}</strong>
          <small>Par commande validée</small>
        </article>
        <article className="bo-kpi">
          <span>Taux d'annulation</span>
          <strong>{donnees.tauxAnnulation.toFixed(1)} %</strong>
          <small>
            {donnees.annulees} commande{donnees.annulees > 1 ? "s" : ""} annulée
            {donnees.annulees > 1 ? "s" : ""}
          </small>
        </article>
      </section>

      {chargement && commandes.length === 0 ? (
        <div className="bo-empty" role="status">
          Chargement des statistiques…
        </div>
      ) : !aDesCommandes ? (
        <div className="bo-empty">
          <h3>Aucune commande sur cette période</h3>
          <p>
            Enregistre une commande dans l'onglet Commandes : les indicateurs et
            les graphiques se rempliront automatiquement.
          </p>
        </div>
      ) : (
        <div className="stats-grid">
          <article className="stats-card stats-card-wide">
            <div className="stats-card-head">
              <div>
                <h2>Chiffre d'affaires</h2>
                <p>
                  {serie.granularite === "jour"
                    ? "Par jour"
                    : serie.granularite === "semaine"
                      ? "Par semaine"
                      : "Par mois"}
                </p>
              </div>
              <span className="stats-total">
                {formatMontant(donnees.chiffre, devise)}
              </span>
            </div>

            <div className="stats-chart">
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart
                  data={serie.points}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="statsCa" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D81B60" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="#D81B60" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2c2834" />
                  <XAxis
                    dataKey="libelle"
                    stroke="#7f7886"
                    tick={{ fontSize: 10 }}
                    tickLine={false}
                    interval="preserveStartEnd"
                    minTickGap={24}
                  />
                  <YAxis
                    stroke="#7f7886"
                    tick={{ fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    width={54}
                    tickFormatter={(valeur) => formatCourt.format(valeur)}
                  />
                  <Tooltip
                    contentStyle={styleTooltip}
                    labelStyle={{ color: "#a49caa" }}
                    formatter={(valeur, nom) =>
                      nom === "Chiffre d'affaires"
                        ? formatMontant(valeur, devise)
                        : valeur
                    }
                  />
                  <Area
                    type="monotone"
                    dataKey="ca"
                    name="Chiffre d'affaires"
                    stroke="#ff5c93"
                    strokeWidth={2}
                    fill="url(#statsCa)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="stats-card">
            <div className="stats-card-head">
              <div>
                <h2>Statuts</h2>
                <p>Répartition des commandes</p>
              </div>
            </div>

            <div className="stats-pie">
              <ResponsiveContainer width="100%" height={190}>
                <PieChart>
                  <Pie
                    data={donnees.statuts}
                    dataKey="nombre"
                    nameKey="libelle"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {donnees.statuts.map((statut) => (
                      <Cell key={statut.valeur} fill={statut.couleur} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={styleTooltip}
                    formatter={(valeur, nom) => [`${valeur} commande(s)`, nom]}
                  />
                </PieChart>
              </ResponsiveContainer>

              <ul className="stats-legend">
                {donnees.statuts.map((statut) => (
                  <li key={statut.valeur}>
                    <span
                      className="stats-dot"
                      style={{ background: statut.couleur }}
                    />
                    <span>{statut.libelle}</span>
                    <strong>{statut.nombre}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className="stats-card">
            <div className="stats-card-head">
              <div>
                <h2>Top produits</h2>
                <p>Les 5 meilleures ventes</p>
              </div>
            </div>

            {donnees.topProduits.length === 0 ? (
              <p className="bo-hint">Aucun produit vendu sur la période.</p>
            ) : (
              <ol className="stats-ranks">
                {donnees.topProduits.map((produit, index) => (
                  <li key={produit.cle}>
                    <span className="stats-rank">{index + 1}</span>
                    <div className="stats-rank-body">
                      <div className="stats-rank-line">
                        <strong>{produit.nom}</strong>
                        <span>{formatMontant(produit.ca, devise)}</span>
                      </div>
                      <div className="stats-bar">
                        <span
                          style={{
                            width: `${Math.max(
                              4,
                              (produit.ca / plusGrandProduit) * 100
                            )}%`,
                          }}
                        />
                      </div>
                      <small>
                        {produit.quantite} vendu{produit.quantite > 1 ? "s" : ""}
                      </small>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </article>

          <article className="stats-card">
            <div className="stats-card-head">
              <div>
                <h2>Top clients</h2>
                <p>Les 5 plus gros acheteurs</p>
              </div>
            </div>

            {donnees.topClients.length === 0 ? (
              <p className="bo-hint">
                Aucune commande rattachée à un client sur la période.
              </p>
            ) : (
              <ol className="stats-ranks">
                {donnees.topClients.map((client, index) => (
                  <li key={client.id}>
                    <span className="bo-avatar stats-avatar">
                      {initiales(client.nom)}
                    </span>
                    <div className="stats-rank-body">
                      <div className="stats-rank-line">
                        <strong>{client.nom}</strong>
                        <span>{formatMontant(client.ca, devise)}</span>
                      </div>
                      <div className="stats-bar">
                        <span
                          style={{
                            width: `${Math.max(
                              4,
                              (client.ca / plusGrandClient) * 100
                            )}%`,
                          }}
                        />
                      </div>
                      <small>
                        {client.commandes} commande
                        {client.commandes > 1 ? "s" : ""}
                        {index === 0 ? " · meilleur client" : ""}
                      </small>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </article>

          <article className="stats-card stats-card-wide">
            <div className="stats-card-head">
              <div>
                <h2>Ventes par catégorie</h2>
                <p>Répartition du chiffre d'affaires</p>
              </div>
              <span className="stats-total">
                {formatMontant(
                  donnees.ventesCategories.reduce(
                    (somme, categorie) => somme + categorie.ca,
                    0
                  ),
                  devise
                )}
              </span>
            </div>

            {donnees.ventesCategories.length === 0 ? (
              <p className="bo-hint">
                Ajoute des catégories à tes produits pour analyser les ventes.
              </p>
            ) : (
              <div className="stats-chart">
                <ResponsiveContainer
                  width="100%"
                  height={Math.max(
                    200,
                    donnees.ventesCategories.length * 38 + 20
                  )}
                >
                  <BarChart
                    data={donnees.ventesCategories}
                    layout="vertical"
                    margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#2c2834" horizontal={false} />
                    <XAxis
                      type="number"
                      stroke="#7f7886"
                      tick={{ fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(valeur) => formatCourt.format(valeur)}
                    />
                    <YAxis
                      type="category"
                      dataKey="nom"
                      stroke="#a49caa"
                      tick={{ fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      width={130}
                    />
                    <Tooltip
                      contentStyle={styleTooltip}
                      cursor={{ fill: "rgba(216, 27, 96, 0.08)" }}
                      formatter={(valeur) => [formatMontant(valeur, devise), "CA"]}
                    />
                    <Bar dataKey="ca" name="CA" radius={[0, 6, 6, 0]}>
                      {donnees.ventesCategories.map((categorie) => (
                        <Cell
                          key={categorie.nom}
                          fill={
                            categorie.ca === plusGrandeCategorie
                              ? "#ff5c93"
                              : "#a8345b"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </article>

          <article className="stats-card stats-card-wide">
            <div className="stats-card-head">
              <div>
                <h2>Commandes récentes</h2>
                <p>Les 5 dernières de la période</p>
              </div>
            </div>

            {commandes.length === 0 ? (
              <p className="bo-hint">Aucune commande enregistrée.</p>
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
                  {commandes
                    .filter((commande) =>
                      estDansPeriode(commande.created_at, periode)
                    )
                    .slice(0, 5)
                    .map((commande) => {
                      const statut = infoStatut(commande.statut)
                      return (
                        <tr key={commande.id}>
                          <td>{commande.numero}</td>
                          <td>{formatDate(commande.created_at)}</td>
                          <td>{commande.clients?.nom || "Client de passage"}</td>
                          <td>
                            <span
                              className={`bo-badge bo-badge-${statut.ton}`}
                            >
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
        </div>
      )}
    </div>
  )
}
