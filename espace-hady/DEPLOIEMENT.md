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

## Après le déploiement

- Tester : `https://<domaine>/?vitrine=shil-x` (accueil, boutique, à propos, contact, fiche produit).
- Vérifier qu'aucune requête directe à `boutiques` / `produits` ne part en anonyme : seul l'appel RPC `vitrine_publique` doit apparaître (durcissement déjà appliqué dans Supabase).
- Toute modification des variables d'environnement nécessite un **redéploiement** (build-time).
- Domaine personnalisé : ajouter le domaine dans Render/Netlify, puis le CNAME chez le registrar.
