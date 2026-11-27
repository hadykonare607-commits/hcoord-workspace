// Utilitaires partagés du back-office (commandes, clients, statistiques).

export const STATUTS_COMMANDE = [
  { valeur: "en_attente", libelle: "En attente", ton: "attente" },
  { valeur: "confirmee", libelle: "Confirmée", ton: "info" },
  { valeur: "preparee", libelle: "Préparée", ton: "info" },
  { valeur: "expediee", libelle: "Expédiée", ton: "envoi" },
  { valeur: "livree", libelle: "Livrée", ton: "succes" },
  { valeur: "annulee", libelle: "Annulée", ton: "danger" },
]

export const STATUTS_PAIEMENT = [
  { valeur: "impaye", libelle: "Impayé", ton: "neutre" },
  { valeur: "partiel", libelle: "Partiel", ton: "attente" },
  { valeur: "paye", libelle: "Payé", ton: "succes" },
  { valeur: "rembourse", libelle: "Remboursé", ton: "danger" },
]

export const METHODES_PAIEMENT = [
  { valeur: "especes_livraison", libelle: "Espèces à la livraison" },
  { valeur: "mobile_money", libelle: "Mobile money" },
  { valeur: "virement", libelle: "Virement" },
  { valeur: "autre", libelle: "Autre" },
]

function chercher(liste, valeur) {
  return liste.find((element) => element.valeur === valeur)
}

export function infoStatut(valeur) {
  return chercher(STATUTS_COMMANDE, valeur) ?? { valeur, libelle: valeur || "—", ton: "neutre" }
}

export function infoPaiement(valeur) {
  return chercher(STATUTS_PAIEMENT, valeur) ?? { valeur, libelle: valeur || "—", ton: "neutre" }
}

export function libelleMethode(valeur) {
  return chercher(METHODES_PAIEMENT, valeur)?.libelle ?? (valeur || "—")
}

export function formatMontant(valeur, devise = "XOF") {
  const nombre = Number(valeur)
  if (!Number.isFinite(nombre)) return "—"
  try {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: devise || "XOF",
      maximumFractionDigits: 0,
    }).format(nombre)
  } catch {
    return `${new Intl.NumberFormat("fr-FR").format(nombre)} ${devise || ""}`.trim()
  }
}

const formateurDate = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
})

const formateurDateHeure = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})

function versDate(valeur) {
  if (!valeur) return null
  const date = new Date(valeur)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(valeur) {
  const date = versDate(valeur)
  return date ? formateurDate.format(date) : "—"
}

export function formatDateHeure(valeur) {
  const date = versDate(valeur)
  return date ? formateurDateHeure.format(date) : "—"
}

export function initiales(nom) {
  const propre = String(nom || "").trim()
  if (!propre) return "?"
  const morceaux = propre.split(/\s+/).filter(Boolean)
  if (morceaux.length === 1) return morceaux[0].slice(0, 2).toUpperCase()
  return `${morceaux[0][0]}${morceaux[morceaux.length - 1][0]}`.toUpperCase()
}

export function nombre(valeur) {
  const resultat = Number(String(valeur ?? "").replace(",", "."))
  return Number.isFinite(resultat) ? resultat : 0
}

export function estDansPeriode(valeur, periode) {
  if (periode === "tous") return true
  const date = versDate(valeur)
  if (!date) return false
  return date.getTime() >= Date.now() - Number(periode) * 86400000
}
