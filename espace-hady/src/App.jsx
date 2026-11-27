
import { useCallback, useEffect, useRef, useState } from "react"
import { supabase } from "./supabase"
import "./index.css"
import BoutiqueManager from "./BoutiqueManager"
import ParametresBoutique from "./ParametresBoutique"
import CommandesBoutique from "./CommandesBoutique"
import ClientsBoutique from "./ClientsBoutique"
import StatistiquesBoutique from "./StatistiquesBoutique"
import VueGeneraleBoutique from "./VueGeneraleBoutique"
import VitrineBoutique from "./VitrineBoutique"
import VitrinePublique from "./VitrinePublique"
import { GraphiqueProduitsBoutiques } from "./BoutiqueCharts"

function creerSlug(nom) {
  return nom
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function extraireCheminImageProduit(imageUrl) {
  if (!imageUrl) return null

  const nomTemoin = "__hcoord_image_path_check__"
  try {
    const urlPubliqueTemoin = supabase.storage
      .from("produits")
      .getPublicUrl(nomTemoin).data.publicUrl
    const urlTemoin = new URL(urlPubliqueTemoin)
    const urlImage = new URL(imageUrl)
    const prefixeBucket = urlTemoin.pathname.slice(0, -nomTemoin.length)

    if (urlImage.origin !== urlTemoin.origin ||
        !urlImage.pathname.startsWith(prefixeBucket)) {
      return null
    }

    const chemin = decodeURIComponent(urlImage.pathname.slice(prefixeBucket.length))
    if (
      chemin.includes("/") ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.[a-z0-9]+$/i.test(chemin)
    ) {
      return null
    }

    return chemin
  } catch {
    return null
  }
}

function ConfirmationSuppressionProduit({
  produit,
  enCours,
  erreur,
  onAnnuler,
  onConfirmer,
}) {
  if (!produit) return null

  return (
    <div
      className="product-delete-overlay"
      onMouseDown={(event) => {
        if (!enCours && event.target === event.currentTarget) onAnnuler()
      }}
    >
      <section
        className="product-delete-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="titre-suppression-produit"
        aria-describedby="description-suppression-produit"
      >
        <p className="eyebrow">ACTION DÉFINITIVE</p>
        <h2 id="titre-suppression-produit">Supprimer ce produit ?</h2>
        <p id="description-suppression-produit">
          Confirme la suppression de <strong>« {produit.nom} »</strong>. Cette
          action supprimera le produit de la boutique.
          {produit.image_url && " Son image associée sera également supprimée si elle lui appartient."}
        </p>
        {erreur && <div className="notice error" role="alert">{erreur}</div>}
        <div className="product-delete-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onAnnuler}
            disabled={enCours}
          >
            Annuler
          </button>
          <button
            type="button"
            className="product-delete-confirm"
            onClick={onConfirmer}
            disabled={enCours}
          >
            {enCours ? "Suppression…" : "Confirmer la suppression"}
          </button>
        </div>
      </section>
    </div>
  )
}

export default function App() {
  const requeteProduits = useRef(0)
  const requeteCategories = useRef(0)
  const [session, setSession] = useState(null)
  const [initialisation, setInitialisation] = useState(true)
  const [identifiantVitrine] = useState(() => {
    if (typeof window === "undefined") return null
    return new URLSearchParams(window.location.search).get("vitrine")
  })
  const [email, setEmail] = useState("")
  const [motDePasse, setMotDePasse] = useState("")
  const [nomBoutique, setNomBoutique] = useState("")
  const [domaine, setDomaine] = useState("")
  const [boutiques, setBoutiques] = useState([])
  const [boutiqueOuverte, setBoutiqueOuverte] = useState(null)
  const [pageBoutique, setPageBoutique] = useState("vue-generale")
  const [chargement, setChargement] = useState(false)
  const [formulaireOuvert, setFormulaireOuvert] = useState(false)
  const [message, setMessage] = useState("")
  const [erreur, setErreur] = useState("")
  const [produits, setProduits] = useState([])
const [boutiqueSelectionnee, setBoutiqueSelectionnee] = useState("")
const [nomProduit, setNomProduit] = useState("")
const [imageProduit, setImageProduit] = useState(null)
const [imageProduitEnEdition, setImageProduitEnEdition] = useState(null)
const [apercuImageEdition, setApercuImageEdition] = useState("")
const [apercuImage, setApercuImage] = useState("")
const [categorieProduit, setCategorieProduit] = useState("")
const [prixProduit, setPrixProduit] = useState("")
const [stockProduit, setStockProduit] = useState("")
const [chargementProduits, setChargementProduits] = useState(false)
const [erreurProduit, setErreurProduit] = useState("")
const [messageProduit, setMessageProduit] = useState("")
const [produitEnEdition, setProduitEnEdition] = useState(null)
const [produitASupprimer, setProduitASupprimer] = useState(null)
const [mutationProduit, setMutationProduit] = useState(false)
const [categories, setCategories] = useState([])
const [chargementCategories, setChargementCategories] = useState(false)
const [mutationCategorie, setMutationCategorie] = useState(false)
const [erreurCategorie, setErreurCategorie] = useState("")
const [messageCategorie, setMessageCategorie] = useState("")
const [nomCategorie, setNomCategorie] = useState("")
const [categorieEnEdition, setCategorieEnEdition] = useState(null)
const [totalProduits, setTotalProduits] = useState(0)
const [produitsPublies, setProduitsPublies] = useState(0)
const [donneesProduitsBoutiques, setDonneesProduitsBoutiques] = useState([])

const chargerStatistiquesGlobales = useCallback(async () => {
  try {
    const { count: total, error: erreurTotal } = await supabase
      .from("produits")
      .select("*", { count: "exact", head: true })

    if (erreurTotal) throw erreurTotal

    const { count: publies, error: erreurPublies } = await supabase
      .from("produits")
      .select("*", { count: "exact", head: true })
      .eq("statut", "publie")

    if (erreurPublies) throw erreurPublies

    const { data: produitsParBoutique, error: erreurRepartition } =
      await supabase
        .from("produits")
        .select("boutique_id")

    if (erreurRepartition) throw erreurRepartition

    const repartition = boutiques.map((boutique) => ({
      nom: boutique.nom,
      total: produitsParBoutique.filter(
        (produit) => produit.boutique_id === boutique.id
      ).length,
    }))

    setTotalProduits(total ?? 0)
    setProduitsPublies(publies ?? 0)
    setDonneesProduitsBoutiques(repartition)
    return true
  } catch (error) {
    console.error("Erreur statistiques globales :", error)
    return false
  }
}, [boutiques])



const chargerBoutiques = useCallback(async () => {
  setChargement(true)
  setErreur("")

  try {
    const { data, error } = await supabase
      .from("boutiques")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Erreur Supabase :", error)
      setErreur(`Chargement impossible : ${error.message}`)
      return
    }

    setBoutiques(data ?? [])
  } catch (error) {
    console.error("Erreur inattendue :", error)
    setErreur("Une erreur inattendue est survenue pendant le chargement.")
  } finally {
    setChargement(false)
  }
}, [])



useEffect(() => {
  let actif = true

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, nouvelleSession) => {
    if (!actif) return

    setSession(nouvelleSession)
    setInitialisation(false)
  })

  return () => {
    actif = false
    subscription.unsubscribe()
  }
}, [])


 useEffect(() => {
  if (session) {
    chargerBoutiques()
  }
}, [session, chargerBoutiques])

useEffect(() => {
  if (session) {
    chargerStatistiquesGlobales()
  }
}, [session, boutiques, chargerStatistiquesGlobales])

useEffect(() => {
  if (boutiqueOuverte && pageBoutique === "produits") {
    chargerProduits(boutiqueOuverte.id)
  }

  if (boutiqueOuverte && pageBoutique === "categories") {
    chargerCategories(boutiqueOuverte.id)
  }
}, [boutiqueOuverte, pageBoutique])

async function seConnecter(event) {
  event.preventDefault()
  setErreur("")
  setMessage("")
  setChargement(true)

  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password: motDePasse,
  })

    if (error) {
      setErreur(
        "Connexion impossible. Vérifie ton adresse e-mail et ton mot de passe."
      )
    }

    setChargement(false)
  }



function appliquerBoutique(boutique) {
  setBoutiques((liste) =>
    liste.map((item) => (item.id === boutique.id ? boutique : item))
  )
  setBoutiqueOuverte((actuelle) =>
    actuelle && actuelle.id === boutique.id ? { ...actuelle, ...boutique } : actuelle
  )
}

async function changerStatut(boutique, nouveauStatut, donneesModifiees) {
  if (donneesModifiees) { setBoutiques((liste) => liste.map((item) => item.id === boutique.id ? donneesModifiees : item)); return }
  setErreur(""); setMessage(""); setChargement(true)
  try {
    const { data, error } = await supabase.from("boutiques").update({ statut: nouveauStatut }).eq("id", boutique.id).select().single()
    if (error) throw error
    setBoutiques((liste) => liste.map((item) => item.id === boutique.id ? data : item))
    setMessage("Statut mis à jour : " + nouveauStatut + ".")
  } catch (error) { console.error("Erreur changement de statut :", error); setErreur(error.message || "La mise à jour du statut a échoué.") }
  finally { setChargement(false) }
}


  async function seDeconnecter() {
    setErreur("")
    setMessage("")

    const { error } = await supabase.auth.signOut()

    if (error) {
      setErreur("La déconnexion a échoué.")
    }
  }

  async function ajouterBoutique(event) {
    event.preventDefault()
    setErreur("")
    setMessage("")

    const nom = nomBoutique.trim()
    const slug = creerSlug(nom)

    if (!nom || !slug) {
      setErreur("Saisis un nom de boutique valide.")
      return
    }

    setChargement(true)

    const nouvelleBoutique = {
      nom,
      slug,
      domaine: domaine.trim() || null,
      statut: "brouillon",
      devise: "XOF",
      langue: "fr",
    }

    const { data, error } = await supabase
      .from("boutiques")
      .insert(nouvelleBoutique)
      .select()
      .single()

    if (error) {
      if (error.code === "23505") {
        setErreur("Ce nom génère une adresse déjà utilisée. Essaie un autre nom.")
      } else {
        setErreur(
          "Création impossible. Vérifie les règles de sécurité et les contraintes de la table."
        )
      }
    } else {
      setBoutiques((liste) => [data, ...liste])
      setNomBoutique("")
      setDomaine("")
      setFormulaireOuvert(false)
      setMessage("Boutique enregistrée dans Supabase.")
    }

    setChargement(false)
  }

async function chargerProduits(boutiqueId) {
  const requete = ++requeteProduits.current
  if (!boutiqueId) {
    setProduits([])
    setChargementProduits(false)
    return
  }

  setProduits([])
  setChargementProduits(true)
  setErreurProduit("")
await chargerCategories(boutiqueId)
  try {
    const { data, error } = await supabase
      .from("produits")
      .select("*")
      .eq("boutique_id", boutiqueId)
      .order("created_at", { ascending: false })

    if (error) throw error
    if (requete !== requeteProduits.current) return
    setProduits(data ?? [])
  } catch (error) {
    if (requete !== requeteProduits.current) return
    console.error("Erreur de chargement des produits :", error)
    setErreurProduit(error.message || "Le chargement des produits a échoué.")
  } finally {
    if (requete === requeteProduits.current) setChargementProduits(false)
  }
}

async function chargerCategories(boutiqueId = boutiqueOuverte?.id) {
  const requete = ++requeteCategories.current
  if (!boutiqueId) {
    setCategories([])
    setChargementCategories(false)
    return
  }

  setCategories([])
  setChargementCategories(true)
  setErreurCategorie("")
  setMessageCategorie("")
  try {
    const { data, error } = await supabase
      .from("categories")
      .select("id, boutique_id, nom, slug, created_at")
      .eq("boutique_id", boutiqueId)
      .order("created_at", { ascending: false })
    if (error) throw error
    if (requete !== requeteCategories.current) return
    setCategories(data ?? [])
  } catch (error) {
    if (requete !== requeteCategories.current) return
    console.error("Erreur de chargement des catégories :", error)
    setErreurCategorie(error.message || "Le chargement des catégories a échoué.")
  } finally {
    if (requete === requeteCategories.current) setChargementCategories(false)
  }
}

function commencerModificationCategorie(categorie) {
  setCategorieEnEdition(categorie)
  setNomCategorie(categorie.nom)
  setErreurCategorie("")
  setMessageCategorie("")
}

function annulerModificationCategorie() {
  setCategorieEnEdition(null)
  setNomCategorie("")
  setErreurCategorie("")
}

async function enregistrerCategorie(event) {
  event.preventDefault()
  const boutiqueId = boutiqueOuverte?.id
  const nom = nomCategorie.trim()
  const nomModifie = categorieEnEdition && nom !== categorieEnEdition.nom
  const slug = categorieEnEdition && !nomModifie
    ? categorieEnEdition.slug
    : creerSlug(nom)

  if (!boutiqueId) {
    setErreurCategorie("Aucune boutique n’est sélectionnée.")
    return
  }
  if (!nom || !slug) {
    setErreurCategorie("Saisis un nom de catégorie valide.")
    return
  }

  setMutationCategorie(true)
  setErreurCategorie("")
  setMessageCategorie("")
  try {
    let query = supabase.from("categories")
    if (categorieEnEdition) {
      query = query
        .update({ nom, slug })
        .eq("id", categorieEnEdition.id)
        .eq("boutique_id", boutiqueId)
    } else {
      query = query.insert({ boutique_id: boutiqueId, nom, slug })
    }

    const { data, error } = await query
      .select("id, boutique_id, nom, slug, created_at")
      .single()
    if (error) throw error

    setCategories((liste) => categorieEnEdition
      ? liste.map((item) => item.id === data.id ? data : item)
      : [data, ...liste])
    setMessageCategorie(categorieEnEdition
      ? "Catégorie modifiée dans Supabase."
      : "Catégorie créée dans Supabase.")
    setCategorieEnEdition(null)
    setNomCategorie("")
  } catch (error) {
    console.error("Erreur d’enregistrement de la catégorie :", error)
    setErreurCategorie(error.code === "23505"
      ? "Une catégorie avec ce nom existe déjà dans cette boutique."
      : error.message || "L’enregistrement de la catégorie a échoué.")
  } finally {
    setMutationCategorie(false)
  }
}

async function supprimerCategorie(categorie) {
  const boutiqueId = boutiqueOuverte?.id
  if (!boutiqueId || !window.confirm(`Supprimer la catégorie « ${categorie.nom} » ? Cette action est définitive.`)) return

  setMutationCategorie(true)
  setErreurCategorie("")
  setMessageCategorie("")
  try {
    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", categorie.id)
      .eq("boutique_id", boutiqueId)
      .select("id")
      .single()
    if (error) throw error
    setCategories((liste) => liste.filter((item) => item.id !== categorie.id))
    setMessageCategorie("Catégorie supprimée de Supabase.")
  } catch (error) {
    console.error("Erreur de suppression de la catégorie :", error)
    setErreurCategorie(error.message || "La suppression a échoué. Vérifie les droits RLS et les relations liées.")
  } finally {
    setMutationCategorie(false)
  }
}

async function envoyerImageProduit(fichier) {
  if (!fichier) return null

  const typesAutorises = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ]

  if (!typesAutorises.includes(fichier.type)) {
    throw new Error("Format accepté : JPG, PNG ou WEBP.")
  }

  if (fichier.size > 5 * 1024 * 1024) {
    throw new Error("L'image ne doit pas dépasser 5 Mo.")
  }

  const extension = fichier.name.split(".").pop().toLowerCase()
  const chemin = `${crypto.randomUUID()}.${extension}`

  const { error } = await supabase.storage
    .from("produits")
    .upload(chemin, fichier, {
      cacheControl: "3600",
      upsert: false,
      contentType: fichier.type,
    })

  if (error) throw error

  const { data } = supabase.storage
    .from("produits")
    .getPublicUrl(chemin)

  return data.publicUrl
}


async function ajouterProduit(event) {
  event.preventDefault()
  setErreurProduit("")
  setMessageProduit("")

  if (!boutiqueSelectionnee) {
    setErreurProduit("Sélectionne une boutique.")
    return
  }

  const nom = nomProduit.trim()
  const prix = Number(prixProduit)
  const stock = Number(stockProduit)

  if (
    !nom ||
    !Number.isFinite(prix) ||
    prix < 0 ||
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    setErreurProduit("Vérifie le nom, le prix et le stock.")
    return
  }

  let imageUrl = null

  try {
    if (imageProduit) {
      imageUrl = await envoyerImageProduit(imageProduit)
    }

    const { data, error } = await supabase
      .from("produits")
      .insert({
        boutique_id: boutiqueSelectionnee,
        categorie_id: categorieProduit || null,
        nom,
        slug: creerSlug(nom),
        prix,
        stock,
        image_url: imageUrl,
        statut: "brouillon",
      })
      .select()
      .single()

    if (error) {
      throw error
    }

    setProduits((liste) => [data, ...liste])
    setNomProduit("")
    setPrixProduit("")
    setStockProduit("")
    setCategorieProduit("")
    setImageProduit(null)
    setApercuImage("")
    setMessageProduit("Produit ajouté avec succès.")
  } catch (error) {
    console.error(error)

    // Nettoyage de l'image si son enregistrement a échoué
    if (imageUrl) {
      const cheminImage = extraireCheminImageProduit(imageUrl)

      if (cheminImage) {
        const { error: erreurSuppression } = await supabase.storage
          .from("produits")
          .remove([cheminImage])

        if (erreurSuppression) {
          console.error(
            "Impossible de supprimer l'image inutilisée :",
            erreurSuppression
          )
        }
      }
    }

    setErreurProduit(
      error.message || "Une erreur est survenue lors de l'ajout."
    )
  }
}


function commencerModificationProduit(produit) {
  if (apercuImageEdition) URL.revokeObjectURL(apercuImageEdition)
  setProduitEnEdition({
    ...produit,
    prix: String(produit.prix ?? ""),
    stock: String(produit.stock ?? ""),
  })
  setImageProduitEnEdition(null)
  setApercuImageEdition("")
  setErreurProduit("")
  setMessageProduit("")
}

function choisirImageProduitEnEdition(fichier) {
  if (apercuImageEdition) URL.revokeObjectURL(apercuImageEdition)
  setImageProduitEnEdition(fichier)
  setApercuImageEdition(fichier ? URL.createObjectURL(fichier) : "")
}

function reinitialiserImageProduitEnEdition() {
  if (apercuImageEdition) URL.revokeObjectURL(apercuImageEdition)
  setImageProduitEnEdition(null)
  setApercuImageEdition("")
}

async function enregistrerModificationProduit(event) {
  event.preventDefault()
  setErreurProduit("")
  setMessageProduit("")

  if (!produitEnEdition) return

  const nom = produitEnEdition.nom.trim()
  const prix = Number(produitEnEdition.prix)
  const stock = Number(produitEnEdition.stock)

  if (
    !nom ||
    !Number.isFinite(prix) ||
    prix < 0 ||
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    setErreurProduit("Vérifie le nom, le prix et le stock.")
    return
  }

  setMutationProduit(true)

  let nouvelleImageUrl = null

  try {
    // 1. Envoyer la nouvelle image si nécessaire
    if (imageProduitEnEdition) {
      nouvelleImageUrl = await envoyerImageProduit(imageProduitEnEdition)
    }

    const ancienneImageUrl = produitEnEdition.image_url

    // 2. Mettre à jour le produit dans Supabase
    const { data, error } = await supabase
      .from("produits")
      .update({
        nom,
        slug: creerSlug(nom),
        description: produitEnEdition.description || "",
        prix,
        prix_promotionnel:
          produitEnEdition.prix_promotionnel === ""
            ? null
            : Number(produitEnEdition.prix_promotionnel),
        stock,
        categorie_id: produitEnEdition.categorie_id || null,
        statut: produitEnEdition.statut || "brouillon",
        image_url: nouvelleImageUrl || ancienneImageUrl,
      })
      .eq("id", produitEnEdition.id)
      .select()
      .single()

    if (error) {
      throw error
    }

    // 3. Mettre à jour l'affichage
    setProduits((liste) =>
      liste.map((produit) =>
        produit.id === data.id ? data : produit
      )
    )

    // 4. Fermer le formulaire
    setProduitEnEdition(null)
    setImageProduitEnEdition(null)
    setApercuImageEdition("")
    setMessageProduit("Produit modifié avec succès.")

    // 5. Supprimer l'ancienne image uniquement après réussite
    if (nouvelleImageUrl && ancienneImageUrl) {
      const ancienChemin = extraireCheminImageProduit(ancienneImageUrl)

      if (ancienChemin) {
        const { data: autresProduits, error: erreurRecherche } =
          await supabase
            .from("produits")
            .select("id")
            .eq("image_url", ancienneImageUrl)
            .neq("id", data.id)
            .limit(1)

        if (erreurRecherche) {
          console.error(
            "Impossible de vérifier les références de l'ancienne image :",
            erreurRecherche
          )
        } else if (!autresProduits || autresProduits.length === 0) {
          const { error: erreurSuppression } = await supabase.storage
            .from("produits")
            .remove([ancienChemin])

          if (erreurSuppression) {
            console.error(
              "Impossible de supprimer l'ancienne image :",
              erreurSuppression
            )
          }
        }
      }
    }
  } catch (error) {
    console.error(error)

    // Nettoyer la nouvelle image si la mise à jour a échoué
    if (nouvelleImageUrl) {
      const cheminImage = extraireCheminImageProduit(nouvelleImageUrl)

      if (cheminImage) {
        const { error: erreurSuppression } = await supabase.storage
          .from("produits")
          .remove([cheminImage])

        if (erreurSuppression) {
          console.error(
            "Impossible de supprimer la nouvelle image inutilisée :",
            erreurSuppression
          )
        }
      }
    }

    setErreurProduit(
      error.message || "Impossible de modifier le produit."
    )
  } finally {
    setMutationProduit(false)
  }
}

async function supprimerProduit() {
  const produit = produitASupprimer
  if (!produit || mutationProduit) return

  setMutationProduit(true)
  setErreurProduit("")
  setMessageProduit("")

  try {
    let requeteSuppression = supabase
      .from("produits")
      .delete()
      .eq("id", produit.id)
    if (produit.boutique_id) {
      requeteSuppression = requeteSuppression.eq("boutique_id", produit.boutique_id)
    }

    const { error } = await requeteSuppression.select("id").single()
    if (error) throw error

    setProduits((liste) => liste.filter((item) => item.id !== produit.id))
    setProduitASupprimer(null)
    setMessageProduit("Produit supprimé de Supabase.")

    const avertissements = []
    if (!await chargerStatistiquesGlobales()) {
      avertissements.push("Les statistiques n’ont pas pu être actualisées ; actualise la page pour les recalculer.")
    }

    if (produit.image_url) {
      const cheminImage = extraireCheminImageProduit(produit.image_url)
      if (!cheminImage) {
        avertissements.push(
          `L’image n’a pas été supprimée car son URL ou son nom n’est pas reconnu comme un fichier géré par l’application. Pour un nettoyage manuel, vérifie le bucket « produits » : ${produit.image_url}`
        )
      } else {
        try {
          const { data: produitsUtilisantImage, error: erreurVerification } = await supabase
            .from("produits")
            .select("id")
            .eq("image_url", produit.image_url)
            .limit(1)

          if (erreurVerification) throw erreurVerification

          if (produitsUtilisantImage.length > 0) {
            avertissements.push("L’image a été conservée, car elle est encore utilisée par un autre produit.")
          } else {
            const { error: erreurImage } = await supabase.storage
              .from("produits")
              .remove([cheminImage])

            if (erreurImage) throw erreurImage
          }
        } catch (error) {
          console.error("Erreur de suppression ou de vérification de l’image :", error)
          avertissements.push(
            `Le produit est supprimé, mais l’image n’a pas pu être nettoyée dans le bucket « produits » (fichier « ${cheminImage} »). Tu peux la supprimer ultérieurement depuis Supabase Storage. ${error.message || ""}`
          )
        }
      }
    }

    if (avertissements.length) setErreurProduit(avertissements.join(" "))
  } catch (error) {
    console.error("Erreur de suppression du produit :", error)
    setErreurProduit(error.message || "La suppression du produit a échoué.")
  } finally {
    setMutationProduit(false)
  }
}

async function basculerPublicationProduit(produit) {
  if (mutationProduit) return

  const nouveauStatut = produit.statut === "publie" ? "brouillon" : "publie"
  setMutationProduit(true)
  setErreurProduit("")
  setMessageProduit("")

  try {
    const { data, error } = await supabase
      .from("produits")
      .update({ statut: nouveauStatut })
      .eq("id", produit.id)
      .select()
      .single()

    if (error) throw error

    setProduits((liste) =>
      liste.map((element) => (element.id === data.id ? data : element))
    )
    setMessageProduit(
      nouveauStatut === "publie"
        ? "Produit publié : il apparaît maintenant dans la vitrine."
        : "Produit repassé en brouillon : il est masqué de la vitrine."
    )
  } catch (error) {
    console.error(error)
    setErreurProduit(
      error.message || "Impossible de changer le statut du produit."
    )
  } finally {
    setMutationProduit(false)
  }
}

function actionsProduit(produit) {
  return (
    <div className="product-actions">
      <button
        type="button"
        className="primary-button"
        disabled={mutationProduit}
        onClick={() => basculerPublicationProduit(produit)}
      >
        {produit.statut === "publie" ? "Dépublier" : "Publier"}
      </button>
      <button type="button" className="secondary-button" disabled={mutationProduit} onClick={() => commencerModificationProduit(produit)}>Modifier</button>
      <button
        type="button"
        className="product-delete-button"
        disabled={mutationProduit}
        onClick={() => {
          setErreurProduit("")
          setMessageProduit("")
          setProduitASupprimer(produit)
        }}
      >
        Supprimer
      </button>
    </div>
  )
}


  if (identifiantVitrine) {
    return <VitrinePublique identifiant={identifiantVitrine} />
  }

  if (initialisation) {
    return (
      <main className="auth-screen">
        <div className="auth-card">
          <div className="brand-mark">HC</div>
          <p>Initialisation de ton espace sécurisé…</p>
        </div>
      </main>
    )
  }

  if (!session) {
    return (
      <main className="auth-screen">
        <section className="auth-card">
          <div className="brand-mark auth-logo">HC</div>
          <p className="eyebrow">ESPACE PRIVÉ</p>
          <h1>Espace Cabinet HC</h1>
          <p className="auth-description">
            Le centre de contrôle de tes boutiques e-commerce.
          </p>

          {erreur && <div className="notice error">{erreur}</div>}

          <form className="auth-form" onSubmit={seConnecter}>
            <label htmlFor="email">Adresse e-mail</label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              placeholder="ton@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <label htmlFor="mot-de-passe">Mot de passe</label>
            <input
              id="mot-de-passe"
              type="password"
              autoComplete="current-password"
              placeholder="Ton mot de passe Supabase"
              value={motDePasse}
              onChange={(event) => setMotDePasse(event.target.value)}
              required
            />

            <button
              className="primary-button auth-submit"
              type="submit"
              disabled={chargement}
            >
              {chargement ? "Connexion…" : "Accéder à mon espace"}
            </button>
          </form>

          <p className="auth-footnote">
            Accès réservé au compte administrateur autorisé.
          </p>
        </section>
      </main>
    )
  }

if (boutiqueOuverte) {
  return (
    <div className="boutique-dashboard">
      <aside className="boutique-sidebar">
        <div className="boutique-brand">
          <span className="boutique-brand-icon">HC</span>
          <div>
            <strong>{boutiqueOuverte.nom}</strong>
            <small>ESPACE BOUTIQUE</small>
          </div>
        </div>

        <p className="boutique-sidebar-label">GESTION</p>

        <nav className="boutique-navigation">
          <button
            className={pageBoutique === "vue-generale" ? "active" : ""}
            onClick={() => setPageBoutique("vue-generale")}
          >
            Vue générale
          </button>

          <button
            className={pageBoutique === "produits" ? "active" : ""}
            onClick={() => setPageBoutique("produits")}
          >
            Produits
          </button>

          <button
            className={pageBoutique === "categories" ? "active" : ""}
            onClick={() => setPageBoutique("categories")}
          >
            Catégories
          </button>

          <button
            className={pageBoutique === "commandes" ? "active" : ""}
            onClick={() => setPageBoutique("commandes")}
          >
            Commandes
          </button>

          <button
            className={pageBoutique === "clients" ? "active" : ""}
            onClick={() => setPageBoutique("clients")}
          >
            Clients
          </button>

          <button
            className={pageBoutique === "vitrine" ? "active" : ""}
            onClick={() => setPageBoutique("vitrine")}
          >
            Vitrine
          </button>

          <button
            className={pageBoutique === "statistiques" ? "active" : ""}
            onClick={() => setPageBoutique("statistiques")}
          >
            Statistiques
          </button>

          <button
            className={pageBoutique === "parametres" ? "active" : ""}
            onClick={() => setPageBoutique("parametres")}
          >
            Paramètres
          </button>
        </nav>

        <div className="boutique-sidebar-bottom">
          <button
            className="boutique-back-button"
            onClick={() => {
              setBoutiqueOuverte(null)
              setPageBoutique("vue-generale")
            }}
          >
            ← Retour aux boutiques
          </button>
        </div>
      </aside>

      <main className="boutique-main">
        <header className="boutique-topbar">
          <div>
            <p className="eyebrow">ESPACE DE GESTION</p>
            <span>{boutiqueOuverte.nom}</span>
          </div>
          <span className="boutique-status">
            {boutiqueOuverte.statut}
          </span>
        </header>

        <section className="boutique-content">
          {pageBoutique === "vue-generale" && (
            <VueGeneraleBoutique
              key={boutiqueOuverte.id}
              boutique={boutiqueOuverte}
              onOuvrirPage={setPageBoutique}
            />
          )}

          {pageBoutique === "categories" ? (
  <div className="boutique-products-page">
    <p className="eyebrow">GESTION DU CATALOGUE</p>
    <h1>Catégories</h1>
    <p className="boutique-description">Organise les catégories de {boutiqueOuverte.nom}.</p>

    {erreurCategorie && <div className="notice error" role="alert">{erreurCategorie}</div>}
    {messageCategorie && <div className="notice success" role="status">{messageCategorie}</div>}

    <div className="boutique-panel">
      <h2>{categorieEnEdition ? "Modifier la catégorie" : "Ajouter une catégorie"}</h2>
      <form onSubmit={enregistrerCategorie} className="auth-form">
        <label htmlFor="nom-categorie">Nom de la catégorie</label>
        <input
          id="nom-categorie"
          value={nomCategorie}
          onChange={(event) => setNomCategorie(event.target.value)}
          maxLength={120}
          placeholder="Ex. Accessoires"
          disabled={mutationCategorie}
          required
        />
        <p className="form-hint">L’identifiant URL (slug) est généré automatiquement à partir du nom.</p>
        <div className="category-form-actions">
          {categorieEnEdition && <button type="button" className="secondary-button" onClick={annulerModificationCategorie} disabled={mutationCategorie}>Annuler</button>}
          <button className="primary-button" type="submit" disabled={mutationCategorie}>
            {mutationCategorie ? "Enregistrement…" : categorieEnEdition ? "Enregistrer les modifications" : "Créer la catégorie"}
          </button>
        </div>
      </form>
    </div>

    <div className="boutique-panel">
      <div className="category-list-heading">
        <h2>Catégories enregistrées</h2>
        <button type="button" className="secondary-button" onClick={() => chargerCategories(boutiqueOuverte.id)} disabled={chargementCategories || mutationCategorie}>
          {chargementCategories ? "Actualisation…" : "Actualiser"}
        </button>
      </div>
      {chargementCategories ? (
        <p role="status">Chargement des catégories…</p>
      ) : categories.length === 0 ? (
        <p>Aucune catégorie enregistrée dans cette boutique.</p>
      ) : (
        <div className="store-list">
          {categories.map((categorie) => (
            <article className="store-card" key={categorie.id}>
              <div className="store-info">
                <h3>{categorie.nom}</h3>
                <p>Slug : {categorie.slug}</p>
              </div>
              <div className="category-actions">
                <button type="button" className="secondary-button" onClick={() => commencerModificationCategorie(categorie)} disabled={mutationCategorie}>Modifier</button>
                <button type="button" className="secondary-button" onClick={() => supprimerCategorie(categorie)} disabled={mutationCategorie}>Supprimer</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  </div>
) : pageBoutique === "produits" ? (
  <div className="boutique-products-page">
    <p className="eyebrow">GESTION DU CATALOGUE</p>
    <h1>Produits</h1>
    <p className="boutique-description">
      Gérez les produits de {boutiqueOuverte.nom}.
    </p>

    {erreurProduit && (
      <div className="notice error">{erreurProduit}</div>
    )}

    {messageProduit && (
      <div className="notice success">{messageProduit}</div>
    )}

    <div className="boutique-panel">
      <h2>Ajouter un produit</h2>

      <form onSubmit={ajouterProduit} className="auth-form">
        
<div className="champ-formulaire">
  <label htmlFor="image-produit">Image du produit</label>
  <input
    id="image-produit"
    type="file"
    accept="image/jpeg,image/png,image/webp"
    onChange={(e) => {
  const fichier = e.target.files?.[0] || null

  setImageProduit(fichier)
  setApercuImage(
    fichier ? URL.createObjectURL(fichier) : ""
  )
}}
  />
</div>

{apercuImage && (
  <div style={{ marginTop: "12px" }}>
    <p>Aperçu de l'image :</p>
    <img
      src={apercuImage}
      alt="Aperçu du produit"
      style={{
        width: "180px",
        height: "180px",
        objectFit: "cover",
        borderRadius: "12px",
        border: "1px solid #444",
      }}
    />
  </div>
)}


        <label htmlFor="nom-produit">Nom du produit</label>
        <input
          id="nom-produit"
          value={nomProduit}
          onChange={(e) => setNomProduit(e.target.value)}
          placeholder="Ex. Sac à main"
          required
        />
        <label htmlFor="categorie-produit-boutique">Catégorie</label>
<select
  id="categorie-produit-boutique"
  value={categorieProduit}
  onChange={(event) => setCategorieProduit(event.target.value)}
>
  <option value="">Sans catégorie</option>
  {categories.map((categorie) => (
    <option key={categorie.id} value={categorie.id}>
      {categorie.nom}
    </option>
  ))}
</select>

        <label htmlFor="prix-produit">Prix (FCFA)</label>
        <input
          id="prix-produit"
          type="number"
          min="0"
          step="1"
          value={prixProduit}
          onChange={(e) => setPrixProduit(e.target.value)}
          required
        />

        <label htmlFor="stock-produit">Quantité en stock</label>
        <input
          id="stock-produit"
          type="number"
          min="0"
          step="1"
          value={stockProduit}
          onChange={(e) => setStockProduit(e.target.value)}
          required
        />

        <button className="primary-button" type="submit">
          Ajouter le produit
        </button>
      </form>
    </div>

    <div className="boutique-panel">
      <h2>Produits enregistrés</h2>

      {produitEnEdition && (
        <form onSubmit={enregistrerModificationProduit} className="auth-form">
          {produitEnEdition.image_url && !apercuImageEdition && (
            <div>
              <p>Image actuelle :</p>
              <img
                src={produitEnEdition.image_url}
                alt={produitEnEdition.nom}
                style={{ width: "150px", height: "150px", objectFit: "cover", borderRadius: "12px" }}
              />
            </div>
          )}
          <div className="champ-formulaire">
            <label htmlFor="nouvelle-image-produit-boutique">Remplacer l'image</label>
            <input
              id="nouvelle-image-produit-boutique"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                const fichier = event.target.files?.[0] || null
                choisirImageProduitEnEdition(fichier)
              }}
            />
          </div>
          {apercuImageEdition && (
            <div>
              <p>Aperçu de la nouvelle image :</p>
              <img
                src={apercuImageEdition}
                alt="Nouvelle image du produit"
                style={{ width: "150px", height: "150px", objectFit: "cover", borderRadius: "12px" }}
              />
            </div>
          )}
          <label htmlFor="modifier-nom-produit">Nom</label>
          <input id="modifier-nom-produit" value={produitEnEdition.nom} onChange={(e) => setProduitEnEdition({ ...produitEnEdition, nom: e.target.value })} required />
          <label htmlFor="modifier-categorie-produit">Catégorie</label>
<select
  id="modifier-categorie-produit"
  value={produitEnEdition.categorie_id || ""}
  onChange={(e) =>
    setProduitEnEdition({
      ...produitEnEdition,
      categorie_id: e.target.value || null,
    })
  }
>
  <option value="">Sans catégorie</option>
  {categories.map((categorie) => (
    <option key={categorie.id} value={categorie.id}>
      {categorie.nom}
    </option>
  ))}
</select>
<label htmlFor="modifier-statut-produit">Statut du produit</label>
<select
  id="modifier-statut-produit"
  value={produitEnEdition.statut}
  onChange={(e) =>
    setProduitEnEdition({
      ...produitEnEdition,
      statut: e.target.value,
    })
  }
>
  <option value="brouillon">Brouillon</option>
  <option value="publie">Publié</option>
  <option value="archive">Archivé</option>
</select>
          <label htmlFor="modifier-prix-produit">Prix (FCFA)</label>
          <input id="modifier-prix-produit" type="number" min="0" step="1" value={produitEnEdition.prix} onChange={(e) => setProduitEnEdition({ ...produitEnEdition, prix: e.target.value })} required />
          <label htmlFor="modifier-stock-produit">Quantité en stock</label>
          <input id="modifier-stock-produit" type="number" min="0" step="1" value={produitEnEdition.stock} onChange={(e) => setProduitEnEdition({ ...produitEnEdition, stock: e.target.value })} required />
          <button className="primary-button" type="submit" disabled={mutationProduit}>{mutationProduit ? "Enregistrement…" : "Enregistrer les modifications"}</button>
          <button className="secondary-button" type="button" disabled={mutationProduit} onClick={() => {
            setProduitEnEdition(null)
            reinitialiserImageProduitEnEdition()
          }}>Annuler</button>
        </form>
      )}

      {chargementProduits ? (
        <p>Chargement des produits…</p>
      ) : produits.length === 0 ? (
        <p>Aucun produit enregistré dans cette boutique.</p>
      ) : (
        <div className="store-list">
          {produits.map((produit) => (
            <article className="store-card" key={produit.id}>
              {produit.image_url && (
  <img
    src={produit.image_url}
    alt={produit.nom}
    loading="lazy"
    style={{
      width: "120px",
      height: "120px",
      objectFit: "cover",
      borderRadius: "12px",
      flexShrink: 0,
    }}
  />
)}
              <div className="store-info">
                <h3>{produit.nom}</h3>
                <p>
  Catégorie : {
    categories.find((categorie) => categorie.id === produit.categorie_id)?.nom
    || "Sans catégorie"
  }
</p>
                <p>
                  {Number(produit.prix).toLocaleString("fr-FR")} FCFA
                </p>
              </div>

              <span>Stock : {produit.stock}</span>
              <span className="status">{produit.statut}</span>
              {actionsProduit(produit)}
            </article>
          ))}
        </div>
      )}
    </div>
  </div>
) : pageBoutique === "commandes" ? (
  <CommandesBoutique key={boutiqueOuverte.id} boutique={boutiqueOuverte} />
) : pageBoutique === "clients" ? (
  <ClientsBoutique key={boutiqueOuverte.id} boutique={boutiqueOuverte} />
) : pageBoutique === "vitrine" ? (
  <VitrineBoutique key={boutiqueOuverte.id} boutique={boutiqueOuverte} />
) : pageBoutique === "statistiques" ? (
  <StatistiquesBoutique key={boutiqueOuverte.id} boutique={boutiqueOuverte} />
) : pageBoutique === "parametres" ? (
  <ParametresBoutique
    key={boutiqueOuverte.id}
    boutique={boutiqueOuverte}
    onSaved={appliquerBoutique}
    onDeleted={() => {
      setBoutiqueOuverte(null)
      setPageBoutique("vue-generale")
      chargerBoutiques()
    }}
  />
) : null}
        </section>
      </main>
      <ConfirmationSuppressionProduit
        produit={produitASupprimer}
        enCours={mutationProduit}
        erreur={erreurProduit}
        onAnnuler={() => setProduitASupprimer(null)}
        onConfirmer={supprimerProduit}
      />
    </div>
  )
}

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">HC</div>
          <span>Espace Cabinet HC</span>
        </div>

        <p className="nav-label">ADMINISTRATION</p>

        <nav className="navigation">
          <a className="nav-link active" href="#accueil">
            <span>◈</span> Vue générale
          </a>
          <a className="nav-link" href="#boutiques">
            <span>▦</span> Mes boutiques
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="avatar">HC</div>
          <div className="sidebar-user">
            <strong>Administrateur</strong>
            <p>{session.user.email}</p>
          </div>
        </div>
      </aside>

      <main className="main-content" id="accueil">
        <header className="topbar">
          <div>
            <p className="eyebrow">CENTRE DE CONTRÔLE</p>
            <h1>Vue générale</h1>
          </div>

          <button className="secondary-button" onClick={seDeconnecter}>
            Se déconnecter ↗
          </button>
        </header>

        <section className="welcome">
          <div>
            <p className="eyebrow">BIENVENUE DANS TON ESPACE</p>
            <h2>Un seul centre. Toutes tes boutiques.</h2>
            <p>
              Centralise progressivement tes boutiques, leurs données et leur
              gestion depuis une seule plateforme.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={() => {
              setErreur("")
              setMessage("")
              setFormulaireOuvert(true)
            }}
          >
            + Nouvelle boutique
          </button>
        </section>

        <section className="stats-grid">
          <article className="stat-card">
            <p>Boutiques enregistrées</p>
            <strong>{boutiques.length}</strong>
            <span>Dans ta base de données</span>
          </article>

          <article className="stat-card">
            <p>Boutiques en brouillon</p>
            <strong>
              {boutiques.filter((b) => b.statut === "brouillon").length}
            </strong>
            <span>En préparation</span>
          </article>

          <article className="stat-card">
            <p>Boutiques actives</p>
            <strong>
              {boutiques.filter((b) => b.statut === "active").length}
            </strong>
            <span>Statut enregistré</span>
          </article>
          <article className="stat-card">
  <p>Produits enregistrés</p>
  <strong>{totalProduits}</strong>
  <span>Toutes les boutiques réunies</span>
</article>

<article className="stat-card">
  <p>Produits publiés</p>
  <strong>{produitsPublies}</strong>
  <span>Disponibles à la vente</span>
</article>
        </section>
<section className="global-chart-section">
  <GraphiqueProduitsBoutiques data={donneesProduitsBoutiques} />
</section>
        <BoutiqueManager boutiques={boutiques} chargement={chargement} erreur={erreur} message={message} onRefresh={chargerBoutiques} onCreate={() => { setErreur(""); setMessage(""); setFormulaireOuvert(true) }} onStatusChange={changerStatut} onOpen={setBoutiqueOuverte} />

<section className="stores-section" id="produits">
  <div className="section-heading">
    <div>
      <h2>Gestion des produits</h2>
      <p>Consulte et ajoute les produits de tes boutiques.</p>
    </div>
  </div>

  <label htmlFor="boutique-produits">Choisir une boutique</label>
  <select
    id="boutique-produits"
    value={boutiqueSelectionnee}
    onChange={(event) => {
      const id = event.target.value
      setBoutiqueSelectionnee(id)
      chargerProduits(id)
    }}
  >
    <option value="">Sélectionner une boutique</option>
    {boutiques.map((boutique) => (
      <option key={boutique.id} value={boutique.id}>
        {boutique.nom}
      </option>
    ))}
  </select>

  {erreurProduit && (
    <div className="notice error">{erreurProduit}</div>
  )}
  {messageProduit && (
    <div className="notice success">{messageProduit}</div>
  )}

  {boutiqueSelectionnee && (
    <>
      <form onSubmit={ajouterProduit} className="auth-form">
        <label htmlFor="nom-produit">Nom du produit</label>
        <input
          id="nom-produit"
          value={nomProduit}
          onChange={(e) => setNomProduit(e.target.value)}
          placeholder="Ex. Sac à main"
          required
        />
        <label htmlFor="categorie-produit-global">Catégorie</label>
<select
  id="categorie-produit-global"
  value={categorieProduit}
  onChange={(event) => setCategorieProduit(event.target.value)}
>
  <option value="">Sans catégorie</option>
  {categories.map((categorie) => (
    <option key={categorie.id} value={categorie.id}>
      {categorie.nom}
    </option>
  ))}
</select>

        <label htmlFor="prix-produit">Prix (FCFA)</label>
        <input
          id="prix-produit"
          type="number"
          min="0"
          step="1"
          value={prixProduit}
          onChange={(e) => setPrixProduit(e.target.value)}
          required
        />

        <label htmlFor="stock-produit">Quantité en stock</label>
        <input
          id="stock-produit"
          type="number"
          min="0"
          step="1"
          value={stockProduit}
          onChange={(e) => setStockProduit(e.target.value)}
          required
        />

        <button
          className="primary-button"
          type="submit"
        >
          Ajouter le produit
        </button>
      </form>

      <h3>Produits enregistrés</h3>

      {produitEnEdition && (
        <form onSubmit={enregistrerModificationProduit} className="auth-form">
          {produitEnEdition.image_url && !apercuImageEdition && (
  <div>
    <p>Image actuelle :</p>
    <img
      src={produitEnEdition.image_url}
      alt={produitEnEdition.nom}
      style={{
        width: "150px",
        height: "150px",
        objectFit: "cover",
        borderRadius: "12px",
      }}
    />
  </div>
)}

<div className="champ-formulaire">
  <label htmlFor="nouvelle-image-produit">Remplacer l'image</label>
  <input
    id="nouvelle-image-produit"
    type="file"
    accept="image/jpeg,image/png,image/webp"
    onChange={(event) => {
      const fichier = event.target.files?.[0] || null
      choisirImageProduitEnEdition(fichier)
    }}
  />
</div>

{apercuImageEdition && (
  <div>
    <p>Aperçu de la nouvelle image :</p>
    <img
      src={apercuImageEdition}
      alt="Nouvelle image du produit"
      style={{
        width: "150px",
        height: "150px",
        objectFit: "cover",
        borderRadius: "12px",
      }}
    />
  </div>
)}
          <label htmlFor="modifier-nom-produit-global">Nom</label>
          <input id="modifier-nom-produit-global" value={produitEnEdition.nom} onChange={(e) => setProduitEnEdition({ ...produitEnEdition, nom: e.target.value })} required />
          <label htmlFor="modifier-categorie-produit-global">Catégorie</label>
<select
  id="modifier-categorie-produit-global"
  value={produitEnEdition.categorie_id || ""}
  onChange={(e) =>
    setProduitEnEdition({
      ...produitEnEdition,
      categorie_id: e.target.value || null,
    })
  }
>
  <option value="">Sans catégorie</option>
  {categories.map((categorie) => (
    <option key={categorie.id} value={categorie.id}>
      {categorie.nom}
    </option>
  ))}
</select>
<label htmlFor="modifier-statut-produit-global">Statut du produit</label>
<select
  id="modifier-statut-produit-global"
  value={produitEnEdition.statut}
  onChange={(e) =>
    setProduitEnEdition({
      ...produitEnEdition,
      statut: e.target.value,
    })
  }
>
  <option value="brouillon">Brouillon</option>
  <option value="publie">Publié</option>
  <option value="archive">Archivé</option>
</select>
          <label htmlFor="modifier-prix-produit-global">Prix (FCFA)</label>
          <input id="modifier-prix-produit-global" type="number" min="0" step="1" value={produitEnEdition.prix} onChange={(e) => setProduitEnEdition({ ...produitEnEdition, prix: e.target.value })} required />
          <label htmlFor="modifier-stock-produit-global">Quantité en stock</label>
          <input id="modifier-stock-produit-global" type="number" min="0" step="1" value={produitEnEdition.stock} onChange={(e) => setProduitEnEdition({ ...produitEnEdition, stock: e.target.value })} required />
          <button className="primary-button" type="submit" disabled={mutationProduit}>{mutationProduit ? "Enregistrement…" : "Enregistrer les modifications"}</button>
          <button className="secondary-button" type="button" disabled={mutationProduit} onClick={() => {
            setProduitEnEdition(null)
            reinitialiserImageProduitEnEdition()
          }}>Annuler</button>
        </form>
      )}

      {chargementProduits ? (
        <p>Chargement des produits…</p>
      ) : produits.length === 0 ? (
        <p>Aucun produit dans cette boutique.</p>
      ) : (
        <div className="store-list">
          {produits.map((produit) => (
            <article className="store-card" key={produit.id}>
              {produit.image_url && (
  <img
    src={produit.image_url}
    alt={produit.nom}
    loading="lazy"
    style={{
      width: "120px",
      height: "120px",
      objectFit: "cover",
      borderRadius: "12px",
      flexShrink: 0,
    }}
  />
)}
              <div className="store-info">
                <h3>{produit.nom}</h3>
                <p>
  Catégorie : {
    categories.find((categorie) => categorie.id === produit.categorie_id)?.nom
    || "Sans catégorie"
  }
</p>
                <p>{Number(produit.prix).toLocaleString("fr-FR")} FCFA</p>
              </div>
              <span>Stock : {produit.stock}</span>
              <span className="status">{produit.statut}</span>
              {actionsProduit(produit)}
            </article>
          ))}
        </div>
      )}
    </>
  )}
</section>

        <footer className="footer">
          Espace Cabinet HC <span>•</span> Administration privée
        </footer>

        {formulaireOuvert && (
          <div
            className="form-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setFormulaireOuvert(false)
              }
            }}
          >
            <section
              className="store-form"
              role="dialog"
              aria-modal="true"
              aria-labelledby="titre-formulaire"
            >
              <div className="form-header">
                <div>
                  <p className="eyebrow">NOUVEAU PROJET</p>
                  <h2 id="titre-formulaire">Créer une boutique</h2>
                  <p>
                    Les informations seront enregistrées dans ta base Supabase.
                  </p>
                </div>

                <button
                  className="close-button"
                  onClick={() => setFormulaireOuvert(false)}
                  aria-label="Fermer"
                >
                  ×
                </button>
              </div>

              <form onSubmit={ajouterBoutique}>
                <label htmlFor="nom-boutique">Nom de la boutique</label>
                <input
                  id="nom-boutique"
                  value={nomBoutique}
                  onChange={(event) => setNomBoutique(event.target.value)}
                  placeholder="Ex. Djida Store"
                  required
                />

                <label htmlFor="domaine">Domaine (facultatif)</label>
                <input
                  id="domaine"
                  value={domaine}
                  onChange={(event) => setDomaine(event.target.value)}
                  placeholder="Ex. boutique.example.com"
                />

                <p className="form-hint">
                  Un identifiant web sera généré automatiquement. La boutique
                  commencera en brouillon.
                </p>

                {erreur && <div className="notice error">{erreur}</div>}

                <div className="form-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setFormulaireOuvert(false)}
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="primary-button"
                    disabled={chargement}
                  >
                    {chargement ? "Enregistrement…" : "Créer la boutique"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
        <ConfirmationSuppressionProduit
          produit={produitASupprimer}
          enCours={mutationProduit}
          erreur={erreurProduit}
          onAnnuler={() => setProduitASupprimer(null)}
          onConfirmer={supprimerProduit}
        />
      </main>
    </div>
  )
}
