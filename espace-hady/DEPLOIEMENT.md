# Déploiement — Espace Hady

Deux hébergeurs gratuits fonctionnent sans modification du code : **Render** (recommandé) et **Netlify**.
Le dépôt GitHub `hadykonare607-commits/hcoord-workspace` contient déjà le projet dans le dossier `espace-hady/`.

## Variables d'environnement (obligatoires)

À saisir dans l'interface de l'hébergeur **avant le premier build** (Vite les intègre au build) :

| Clé | Valeur |
| --- | --- |
| `VITE_SUPABASE_URL` | voir `espace-hady/.env.local` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | voir `espace-hady/.env.local` |
| `NODE_VERSION` | `22.12.0` |

> La clé `VITE_SUPABASE_PUBLISHABLE_KEY` est publique par nature (clé anon/publishable).
> Ne jamais mettre la clé `service_role` dans le front.

## Option A — Render (recommandé)

### A1. Via le Blueprint (le plus rapide)

1. [dashboard.render.com](https://dashboard.render.com) → **New** → **Blueprint**.
2. Choisir le dépôt `hadykonare607-commits/hcoord-workspace`, branche `main`.
3. Render lit `render.yaml` à la racine et propose le service `espace-hady`.
4. Saisir les deux variables `VITE_SUPABASE_*` demandées, puis **Apply**.

### A2. Via la configuration manuelle

1. [dashboard.render.com](https://dashboard.render.com) → **New** → **Static Site**.
2. Connecter GitHub et choisir `hadykonare607-commits/hcoord-workspace`, branche `main`.
3. Renseigner :
   - **Name** : `espace-hady`
   - **Root Directory** : `espace-hady`
   - **Build Command** : `npm ci && npm run build`
   - **Publish Directory** : `dist`
4. Ajouter les variables d'environnement ci-dessus.
5. **Create Static Site**.
6. Dans **Redirects/Rewrites**, ajouter : `Source /*` → `Destination /index.html` → `Action Rewrite`.

URL obtenue : `https://espace-hady.onrender.com/?vitrine=shil-x`

## Option B — Netlify

1. [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project**.
2. Choisir le dépôt GitHub, branche `main`.
3. Renseigner :
   - **Base directory** : `espace-hady`
   - **Build command** : `npm run build`
   - **Publish directory** : `dist`
4. Ajouter les variables d'environnement ci-dessus.
5. **Deploy site**.

`espace-hady/netlify.toml` et `public/_redirects` sont déjà prêts (SPA + cache).

## Coûts des options

| Option | Coût | Détail |
| --- | --- | --- |
| Hébergement Render ou Netlify + HTTPS | **Gratuit** | Offres statiques gratuites, SSL inclus. |
| Domaine personnalisé (`shil-x.com`, etc.) | **Payant** | Seul le nom de domaine s'achète chez un registrar (≈ 10–15 USD/an pour un `.com` ; un `.sn` est plus cher). Le CNAME, l'ajout du domaine et le certificat SSL dans Render/Netlify sont gratuits. |
| Polices Space Grotesk et Playfair Display | **Gratuit** | Polices libres (licence OFL), chargées via Google Fonts dans `src/index.css`. |
| Balises Open Graph dynamiques par vitrine | **Gratuit en code** | Nécessite une fonction edge/serveur pour injecter les balises avant l'arrivée du robot WhatsApp. Netlify Edge Functions ou Cloudflare Workers ont une offre gratuite ; un site 100 % statique sur Render ne peut pas le faire seul. |

## Après le déploiement

- Tester : `https://<domaine>/?vitrine=shil-x` (accueil, boutique, à propos, contact, fiche produit).
- Vérifier qu'aucune requête directe à `boutiques` / `produits` ne part en anonyme : seul l'appel RPC `vitrine_publique` doit apparaître (durcissement déjà appliqué dans Supabase).
- Toute modification des variables d'environnement nécessite un **redéploiement** (build-time).
- Domaine personnalisé : ajouter le domaine dans Render/Netlify, puis le CNAME chez le registrar.
