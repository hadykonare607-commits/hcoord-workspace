import { useEffect, useMemo, useRef, useState } from "react"
import { supabase } from "./supabase"
import "./ParametresBoutique.css"

const BUCKET = "produits"
const MARQUEUR_PUBLIC = `/storage/v1/object/public/${BUCKET}/`

const CHAMPS_TEXTE = [
  ["nom", "Nom de la boutique", true],
  ["domaine", "Domaine", false],
  ["description", "Description", false],
  ["telephone", "Téléphone", false],
  ["whatsapp", "WhatsApp", false],
  ["email", "E-mail", false],
  ["adresse", "Adresse", false],
  ["ville", "Ville", false],
  ["pays", "Pays", false],
  ["livraison_texte", "Zones et délais de livraison", false],
  ["instagram", "Instagram", false],
  ["tiktok", "TikTok", false],
  ["facebook", "Facebook", false],
  ["notes_internes", "Notes internes (agence)", false],
]

function creerSlug(nom) {
  return nom
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function cheminDepuisUrl(url) {
  if (!url) return null
  const index = url.indexOf(MARQUEUR_PUBLIC)
  if (index === -1) return null
  return decodeURIComponent(url.slice(index + MARQUEUR_PUBLIC.length))
}

function construireFormulaire(boutique) {
  const base = {}
  for (const [champ] of CHAMPS_TEXTE) {
    base[champ] = boutique?.[champ] ?? ""
  }
  base.devise = boutique?.devise ?? "XOF"
  base.langue = boutique?.langue ?? "fr"
  base.logo_url = boutique?.logo_url ?? ""
  base.livraison_frais =
    boutique?.livraison_frais === null || boutique?.livraison_frais === undefined
      ? "0"
      : String(boutique.livraison_frais)
  return base
}

function estErreurDeSchema(error) {
  if (!error) return false
  return (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    /column .* does not exist/i.test(error.message || "") ||
    /Could not find the '.*' column/i.test(error.message || "")
  )
}

async function envoyerLogo(boutiqueId, fichier) {
  const extension = (fichier.name.split(".").pop() || "png").toLowerCase()
  const chemin = `boutiques/${boutiqueId}/logo-${Date.now()}.${extension}`
  const { error } = await supabase.storage.from(BUCKET).upload(chemin, fichier, {
    cacheControl: "3600",
    upsert: false,
    contentType: fichier.type || undefined,
  })
  if (error) throw error
  return {
    chemin,
    url: supabase.storage.from(BUCKET).getPublicUrl(chemin).data.publicUrl,
  }
}

export default function ParametresBoutique({ boutique, onSaved, onDeleted }) {
  const [form, setForm] = useState(() => construireFormulaire(boutique))
  const [chargement, setChargement] = useState(true)
  const [enregistrement, setEnregistrement] = useState(false)
  const [suppression, setSuppression] = useState(false)
  const [schemaManquant, setSchemaManquant] = useState(false)
  const [erreur, setErreur] = useState("")
  const [message, setMessage] = useState("")
  const [logoFichier, setLogoFichier] = useState(null)
  const [apercuLogo, setApercuLogo] = useState(boutique?.logo_url ?? "")
  const [retirerLogo, setRetirerLogo] = useState(false)
  const [confirmationSuppression, setConfirmationSuppression] = useState("")
  const [erreurSuppression, setErreurSuppression] = useState("")

  const urlApercu = useRef("")
  const boutiqueId = boutique?.id

  useEffect(() => {
    let actif = true

    async function charger() {
      const { data, error } = await supabase
        .from("boutiques")
        .select("*")
        .eq("id", boutiqueId)
        .single()

      if (!actif) return

      if (error) {
        setErreur(`Chargement impossible : ${error.message}`)
      } else {
        setForm(construireFormulaire(data))
        setApercuLogo(data.logo_url ?? "")
      }
      setChargement(false)
    }

    async function sonderSchema() {
      const { error } = await supabase
        .from("boutiques")
        .select("description, telephone, whatsapp, livraison_frais, notes_internes")
        .limit(1)

      if (!actif) return
      if (estErreurDeSchema(error)) setSchemaManquant(true)
    }

    charger()
    sonderSchema()

    return () => {
      actif = false
    }
  }, [boutiqueId])

  useEffect(() => {
    return () => {
      if (urlApercu.current) URL.revokeObjectURL(urlApercu.current)
    }
  }, [])

  const modifie = useMemo(() => {
    const initial = construireFormulaire(boutique)
    return (
      Object.keys(initial).some((cle) => String(initial[cle]) !== String(form[cle])) ||
      Boolean(logoFichier) ||
      retirerLogo
    )
  }, [boutique, form, logoFichier, retirerLogo])

  function modifier(champ, valeur) {
    setForm((actuel) => ({ ...actuel, [champ]: valeur }))
  }

  function choisirLogo(fichier) {
    if (urlApercu.current) {
      URL.revokeObjectURL(urlApercu.current)
      urlApercu.current = ""
    }

    if (!fichier) {
      setLogoFichier(null)
      setApercuLogo(retirerLogo ? "" : boutique?.logo_url ?? "")
      return
    }

    setLogoFichier(fichier)
    setRetirerLogo(false)
    urlApercu.current = URL.createObjectURL(fichier)
    setApercuLogo(urlApercu.current)
  }

  function demanderRetraitLogo() {
    if (urlApercu.current) {
      URL.revokeObjectURL(urlApercu.current)
      urlApercu.current = ""
    }
    setLogoFichier(null)
    setRetirerLogo(true)
    setApercuLogo("")
  }

  function annulerModifications() {
    if (urlApercu.current) {
      URL.revokeObjectURL(urlApercu.current)
      urlApercu.current = ""
    }
    setForm(construireFormulaire(boutique))
    setLogoFichier(null)
    setRetirerLogo(false)
    setApercuLogo(boutique?.logo_url ?? "")
    setErreur("")
    setMessage("")
  }

  async function enregistrer(event) {
    event.preventDefault()
    setErreur("")
    setMessage("")

    const nom = form.nom.trim()
    if (!nom) {
      setErreur("Le nom de la boutique est obligatoire.")
      return
    }

    const frais = Number(String(form.livraison_frais).replace(",", "."))
    if (!Number.isFinite(frais) || frais < 0) {
      setErreur("Les frais de livraison doivent être un nombre positif ou zéro.")
      return
    }

    setEnregistrement(true)
    let logoEnvoye = null

    try {
      if (logoFichier) {
        logoEnvoye = await envoyerLogo(boutiqueId, logoFichier)
      }

      const payload = {
        nom,
        slug: creerSlug(nom),
        domaine: form.domaine.trim() || null,
        devise: form.devise.trim().toUpperCase() || "XOF",
        langue: form.langue.trim().toLowerCase() || "fr",
        description: form.description.trim() || null,
        telephone: form.telephone.trim() || null,
        whatsapp: form.whatsapp.trim() || null,
        email: form.email.trim() || null,
        adresse: form.adresse.trim() || null,
        ville: form.ville.trim() || null,
        pays: form.pays.trim() || null,
        livraison_frais: frais,
        livraison_texte: form.livraison_texte.trim() || null,
        instagram: form.instagram.trim() || null,
        tiktok: form.tiktok.trim() || null,
        facebook: form.facebook.trim() || null,
        notes_internes: form.notes_internes.trim() || null,
      }

      if (logoEnvoye) payload.logo_url = logoEnvoye.url
      else if (retirerLogo) payload.logo_url = null

      const { data, error } = await supabase
        .from("boutiques")
        .update(payload)
        .eq("id", boutiqueId)
        .select()
        .single()

      if (error) throw error

      // Nettoyage de l'ancien logo seulement après une mise à jour réussie.
      const ancienLogo = cheminDepuisUrl(boutique?.logo_url)
      if (ancienLogo && (logoEnvoye || retirerLogo)) {
        const { error: erreurNettoyage } = await supabase.storage
          .from(BUCKET)
          .remove([ancienLogo])

        if (erreurNettoyage) {
          console.error("Ancien logo non supprimé :", erreurNettoyage)
        }
      }

      setForm(construireFormulaire(data))
      setApercuLogo(data.logo_url ?? "")
      setLogoFichier(null)
      setRetirerLogo(false)
      if (urlApercu.current) {
        URL.revokeObjectURL(urlApercu.current)
        urlApercu.current = ""
      }
      setMessage("Paramètres enregistrés.")
      onSaved?.(data)
    } catch (error) {
      console.error(error)

      if (logoEnvoye && !estErreurDeSchema(error)) {
        // Le logo a été envoyé mais la boutique n'a pas été mise à jour.
        const { error: erreurNettoyage } = await supabase.storage
          .from(BUCKET)
          .remove([logoEnvoye.chemin])

        if (erreurNettoyage) {
          console.error("Logo non nettoyé :", erreurNettoyage)
        }
      }

      if (error?.code === "23505") {
        setErreur("Ce nom génère une adresse déjà utilisée. Choisis un autre nom.")
      } else if (estErreurDeSchema(error)) {
        setSchemaManquant(true)
        setErreur(
          "Le schéma n'est pas encore à jour : les nouvelles colonnes sont absentes de la table boutiques."
        )
      } else {
        setErreur(error?.message || "Enregistrement impossible.")
      }
    } finally {
      setEnregistrement(false)
    }
  }

  async function supprimerBoutique() {
    setErreurSuppression("")

    if (confirmationSuppression.trim() !== (boutique?.nom || "").trim()) {
      setErreurSuppression("Saisis exactement le nom de la boutique pour confirmer.")
      return
    }

    setSuppression(true)

    try {
      // 1. Récupérer les images produits pour ne pas laisser de fichiers orphelins.
      const { data: produits, error: erreurProduits } = await supabase
        .from("produits")
        .select("image_url")
        .eq("boutique_id", boutiqueId)

      if (erreurProduits) throw erreurProduits

      const chemins = new Set()
      for (const produit of produits ?? []) {
        const chemin = cheminDepuisUrl(produit.image_url)
        if (chemin) chemins.add(chemin)
      }

      const cheminLogo = cheminDepuisUrl(boutique?.logo_url)
      if (cheminLogo) chemins.add(cheminLogo)

      if (chemins.size > 0) {
        const { error: erreurFichiers } = await supabase.storage
          .from(BUCKET)
          .remove([...chemins])

        if (erreurFichiers) {
          console.error("Fichiers non supprimés :", erreurFichiers)
        }
      }

      // 2. Supprimer la boutique (cascade sur produits, catégories, commandes, clients).
      const { error } = await supabase
        .from("boutiques")
        .delete()
        .eq("id", boutiqueId)

      if (error) throw error

      onDeleted?.()
    } catch (error) {
      console.error(error)
      setErreurSuppression(error?.message || "La suppression a échoué.")
    } finally {
      setSuppression(false)
    }
  }

  return (
    <div className="params-page">
      <header className="params-header">
        <div>
          <p className="eyebrow">CONFIGURATION</p>
          <h1>Paramètres</h1>
          <p className="boutique-description">
            Coordonnées, livraison et informations de la boutique. Ces données
            serviront à la vitrine et aux documents clients.
          </p>
        </div>
        <span className={`params-status params-status-${boutique?.statut || "brouillon"}`}>
          {boutique?.statut || "brouillon"}
        </span>
      </header>

      {schemaManquant && (
        <div className="notice error" role="alert">
          Les nouvelles colonnes ne sont pas encore en base. Exécute d'abord{" "}
          <code>SUPABASE_BACKOFFICE_PROPOSED.sql</code> dans le SQL Editor
          Supabase, puis recharge cette page.
        </div>
      )}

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

      <form className="params-form" onSubmit={enregistrer}>
        <section className="params-section">
          <header className="params-section-head">
            <h2>Identité</h2>
            <p>Nom, adresse de la boutique et logo.</p>
          </header>

          <div className="params-logo-row">
            <div className="params-logo-preview">
              {apercuLogo ? (
                <img src={apercuLogo} alt="Logo de la boutique" />
              ) : (
                <span>{(form.nom || "B").trim().slice(0, 1).toUpperCase()}</span>
              )}
            </div>
            <div className="params-logo-actions">
              <label className="params-file">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={(event) => choisirLogo(event.target.files?.[0] ?? null)}
                />
                Choisir un logo
              </label>
              {apercuLogo && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={demanderRetraitLogo}
                >
                  Retirer
                </button>
              )}
              <small>PNG, JPG, WEBP ou SVG. 2 Mo maximum recommandé.</small>
            </div>
          </div>

          <div className="params-grid">
            <label className="params-field">
              Nom de la boutique *
              <input
                value={form.nom}
                onChange={(event) => modifier("nom", event.target.value)}
                maxLength={100}
                required
              />
            </label>

            <label className="params-field">
              Domaine
              <input
                value={form.domaine}
                onChange={(event) => modifier("domaine", event.target.value)}
                placeholder="boutique.example.com"
              />
            </label>

            <label className="params-field params-field-full">
              Description
              <textarea
                value={form.description}
                onChange={(event) => modifier("description", event.target.value)}
                rows={3}
                maxLength={600}
                placeholder="Quelques lignes sur l'univers de la boutique."
              />
            </label>

            <label className="params-field">
              Devise
              <input
                value={form.devise}
                onChange={(event) => modifier("devise", event.target.value.toUpperCase())}
                maxLength={3}
                required
              />
            </label>

            <label className="params-field">
              Langue
              <input
                value={form.langue}
                onChange={(event) => modifier("langue", event.target.value.toLowerCase())}
                maxLength={10}
                required
              />
            </label>
          </div>
        </section>

        <section className="params-section">
          <header className="params-section-head">
            <h2>Contact</h2>
            <p>Informations visibles par les clients.</p>
          </header>

          <div className="params-grid">
            <label className="params-field">
              Téléphone
              <input
                type="tel"
                value={form.telephone}
                onChange={(event) => modifier("telephone", event.target.value)}
                placeholder="+221 77 000 00 00"
              />
            </label>

            <label className="params-field">
              WhatsApp
              <input
                value={form.whatsapp}
                onChange={(event) => modifier("whatsapp", event.target.value)}
                placeholder="+221 77 000 00 00"
              />
            </label>

            <label className="params-field">
              E-mail
              <input
                type="email"
                value={form.email}
                onChange={(event) => modifier("email", event.target.value)}
                placeholder="contact@boutique.com"
              />
            </label>

            <label className="params-field">
              Ville
              <input
                value={form.ville}
                onChange={(event) => modifier("ville", event.target.value)}
                placeholder="Dakar"
              />
            </label>

            <label className="params-field params-field-full">
              Adresse
              <input
                value={form.adresse}
                onChange={(event) => modifier("adresse", event.target.value)}
                placeholder="Quartier, rue, point de repère"
              />
            </label>

            <label className="params-field">
              Pays
              <input
                value={form.pays}
                onChange={(event) => modifier("pays", event.target.value)}
                placeholder="Sénégal"
              />
            </label>
          </div>
        </section>

        <section className="params-section">
          <header className="params-section-head">
            <h2>Livraison</h2>
            <p>Frais par défaut et conditions appliquées aux commandes.</p>
          </header>

          <div className="params-grid">
            <label className="params-field">
              Frais de livraison par défaut
              <input
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={form.livraison_frais}
                onChange={(event) => modifier("livraison_frais", event.target.value)}
              />
            </label>

            <label className="params-field params-field-full">
              Zones et délais
              <textarea
                value={form.livraison_texte}
                onChange={(event) => modifier("livraison_texte", event.target.value)}
                rows={3}
                placeholder="Dakar : 24 h — 2 000 F. Régions : 48 à 72 h — 3 500 F."
              />
            </label>
          </div>
        </section>

        <section className="params-section">
          <header className="params-section-head">
            <h2>Réseaux et notes</h2>
            <p>Liens publics et mémo interne réservé à l'agence.</p>
          </header>

          <div className="params-grid">
            <label className="params-field">
              Instagram
              <input
                value={form.instagram}
                onChange={(event) => modifier("instagram", event.target.value)}
                placeholder="https://instagram.com/..."
              />
            </label>

            <label className="params-field">
              TikTok
              <input
                value={form.tiktok}
                onChange={(event) => modifier("tiktok", event.target.value)}
                placeholder="https://tiktok.com/@..."
              />
            </label>

            <label className="params-field">
              Facebook
              <input
                value={form.facebook}
                onChange={(event) => modifier("facebook", event.target.value)}
                placeholder="https://facebook.com/..."
              />
            </label>

            <label className="params-field params-field-full">
              Notes internes
              <textarea
                value={form.notes_internes}
                onChange={(event) => modifier("notes_internes", event.target.value)}
                rows={3}
                placeholder="Accès, contacts, historique de la relation client…"
              />
            </label>
          </div>
        </section>

        <div className="params-actions">
          <span className="params-actions-hint">
            {modifie ? "Modifications non enregistrées." : "À jour."}
          </span>
          <div>
            <button
              type="button"
              className="secondary-button"
              onClick={annulerModifications}
              disabled={!modifie || enregistrement}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="primary-button"
              disabled={enregistrement || chargement || schemaManquant}
            >
              {enregistrement ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </div>
      </form>

      <section className="params-danger">
        <header className="params-section-head">
          <h2>Zone dangereuse</h2>
          <p>
            Supprime définitivement la boutique, ses produits, catégories,
            clients, commandes et images.
          </p>
        </header>

        {erreurSuppression && (
          <div className="notice error" role="alert">
            {erreurSuppression}
          </div>
        )}

        <div className="params-danger-row">
          <label className="params-field">
            Saisis « {boutique?.nom} » pour confirmer
            <input
              value={confirmationSuppression}
              onChange={(event) => setConfirmationSuppression(event.target.value)}
              placeholder={boutique?.nom || ""}
            />
          </label>
          <button
            type="button"
            className="params-danger-button"
            onClick={supprimerBoutique}
            disabled={
              suppression ||
              confirmationSuppression.trim() !== (boutique?.nom || "").trim()
            }
          >
            {suppression ? "Suppression…" : "Supprimer la boutique"}
          </button>
        </div>
      </section>
    </div>
  )
}
