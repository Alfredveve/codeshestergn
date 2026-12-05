# Plan d'hébergement gratuit — Codeshestergn

Objectif : mettre le site en ligne **sans payer**, avec une architecture qui pourra grandir
plus tard sans tout refaire.

## Architecture retenue

```
 Visiteur
    │
    ▼
┌─────────────────────────────┐        ┌──────────────────────────────┐        ┌──────────────────────┐
│ Site React (statique)       │  /api  │ API Rust / Axum (Docker)     │  SQL   │ PostgreSQL           │
│ Cloudflare Pages — gratuit  │ ─────► │ Render — offre Free          │ ─────► │ Neon — offre Free    │
│ codeshestergn.pages.dev     │        │ codeshestergn-api.onrender…  │        │ messages de contact  │
└─────────────────────────────┘        └──────────────────────────────┘        └──────────────────────┘
          ▲                                          ▲
          └──────────── GitHub : Alfredveve/codeshestergn (chaque `git push` redéploie) ──┘
```

| Brique | Service | Pourquoi ce choix | Limites de l'offre gratuite |
|---|---|---|---|
| Site React | **Cloudflare Pages** | CDN mondial, bande passante illimitée, HTTPS, déploiement à chaque push | 500 builds/mois, 1 build à la fois |
| API Rust | **Render** (Docker) | Exécute notre Dockerfile tel quel, HTTPS, redéploie depuis GitHub | Veille après 15 min sans visite (réveil ≈ 1 min), 750 h/mois, **disque effacé à chaque redémarrage** |
| Base de données | **Neon** (PostgreSQL) | Gratuit sans carte bancaire, garde les messages de contact | 1 Go de stockage par projet, veille après 5 min (réveil en quelques secondes) |

Coût total : **0 €**. Seul un nom de domaine personnalisé (ex. `codeshestergn.com`) serait
payant, et il est facultatif.

> Les conditions des offres gratuites changent régulièrement. Vérifiez-les le jour de la mise en
> ligne : [Render](https://render.com/docs/free), [Neon](https://neon.com/pricing),
> [Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/).

## Ce qui a été préparé dans le code

| Problème de l'offre gratuite | Solution déjà en place |
|---|---|
| Le disque de Render est effacé : les messages de contact seraient perdus | Si `DATABASE_URL` est défini, l'API enregistre les messages dans PostgreSQL (table créée automatiquement au démarrage). Sans cette variable, elle utilise un fichier comme en local. |
| L'API se met en veille : la première visite attendrait ~1 minute | Le site embarque une copie du contenu (`backend/data/content.json`). Si l'API ne répond pas en 6 s, les pages s'affichent quand même avec cette copie. |
| Le formulaire de contact serait lent au réveil | Le site réveille l'API dès l'ouverture d'une page (appel à `/api/health`). |
| Site et API sur deux domaines différents | CORS configurable via `ALLOWED_ORIGINS`. |
| Navigation directe sur `/formations/...` sur un hébergement statique | `frontend/public/_redirects` renvoie toutes les routes vers `index.html`. |

Fichiers de déploiement : [`render.yaml`](../render.yaml), [`backend/Dockerfile`](../backend/Dockerfile),
[`frontend/public/_redirects`](../frontend/public/_redirects), [`frontend/public/_headers`](../frontend/public/_headers),
[`frontend/.node-version`](../frontend/.node-version).

## Mise en ligne, étape par étape

Comptez environ 30 minutes. L'ordre compte : base → API → site → relier les deux.

### Étape 1 — Base de données Neon (5 min)

1. Créez un compte sur [neon.com](https://neon.com) (connexion possible avec GitHub).
2. Créez un projet `codeshestergn`, région **Frankfurt (eu-central-1)**, la plus proche de Render Frankfurt.
3. Dans **Connect**, copiez la chaîne de connexion. Elle ressemble à :
   `postgresql://neondb_owner:xxxx@ep-xxxx.eu-central-1.aws.neon.tech/neondb?sslmode=require`
4. Gardez-la de côté : c'est la valeur de `DATABASE_URL`. Ne la publiez jamais dans le dépôt.

### Étape 2 — API sur Render (10 min, dont ~5 min de compilation)

1. Créez un compte sur [render.com](https://render.com) avec votre compte GitHub.
2. **New → Blueprint**, choisissez le dépôt `Alfredveve/codeshestergn`. Render lit `render.yaml`.
3. Render demande les deux variables secrètes :
   - `DATABASE_URL` : la chaîne Neon de l'étape 1 ;
   - `ALLOWED_ORIGINS` : mettez provisoirement `http://localhost:5173` (vous la corrigerez à l'étape 4).
4. Lancez le déploiement. Dans les journaux, vous devez voir :
   `messages de contact stockage="postgresql"` puis `API Codeshestergn à l'écoute sur http://0.0.0.0:10000`.
5. Testez : `https://codeshestergn-api.onrender.com/api/health` doit répondre `{"status":"ok",...}`.
   (Le nom exact de l'URL est affiché par Render.)

### Étape 3 — Site sur Cloudflare Pages (10 min)

1. Créez un compte sur [dash.cloudflare.com](https://dash.cloudflare.com).
2. **Workers & Pages → Create → Pages → Connect to Git**, choisissez `Alfredveve/codeshestergn`.
3. Réglages du build :

   | Champ | Valeur |
   |---|---|
   | Production branch | `main` |
   | Framework preset | `Vite` (ou *None*) |
   | Root directory | `frontend` |
   | Build command | `npm run build` |
   | Build output directory | `dist` |

4. **Environment variables** (Production) :
   - `VITE_API_URL` = l'URL Render de l'étape 2, ex. `https://codeshestergn-api.onrender.com`
5. Déployez. Le site est disponible sur `https://codeshestergn.pages.dev` (ou un nom proche).

### Étape 4 — Relier le site et l'API (2 min)

1. Sur Render, service `codeshestergn-api` → **Environment** → `ALLOWED_ORIGINS` =
   l'URL Cloudflare, ex. `https://codeshestergn.pages.dev` (plusieurs URL : séparez-les par des virgules).
2. Enregistrez : Render redémarre l'API.
3. Ouvrez le site, envoyez un message de test depuis **Contact**.
4. Vérifiez qu'il est en base : Neon → **SQL Editor** :
   ```sql
   SELECT received_at, name, email, phone, subject, message
   FROM contact_messages
   ORDER BY received_at DESC;
   ```

### Étape 5 (facultative) — Garder l'API éveillée

Avec la copie de secours, le site reste rapide même si l'API dort. Pour que le formulaire de
contact réponde aussi immédiatement, vous pouvez programmer un appel toutes les 10 minutes sur
`https://<votre-api>.onrender.com/api/health` avec un service gratuit comme
[cron-job.org](https://cron-job.org) ou [UptimeRobot](https://uptimerobot.com) (qui vous alerte
aussi si le site tombe). Un seul service tournant en continu consomme environ 730 h par mois,
sous la limite de 750 h. Relisez les conditions d'utilisation de Render avant de l'activer.

## Au quotidien

- **Modifier le contenu** (services, formations, coordonnées) : éditez `backend/data/content.json`,
  puis `git commit` et `git push`. Render et Cloudflare redéploient tous les deux automatiquement.
- **Modifier le site** : seul Cloudflare redéploie (Render ignore les changements hors `backend/`).
- **Lire les messages de contact** : Neon → SQL Editor (requête ci-dessus).
- **Journaux de l'API** : Render → service → **Logs**.

## Plus tard, quand l'activité grandit

| Besoin | Évolution | Coût indicatif |
|---|---|---|
| Plus de veille de l'API | Render *Starter* (toujours allumée) | quelques dollars/mois |
| Adresse professionnelle | Nom de domaine `codeshestergn.com` relié à Cloudflare Pages et `api.codeshestergn.com` à Render | ~10 €/an |
| Être notifié des messages | Envoi d'un e-mail ou d'une notification à chaque message (ex. via un service d'e-mail transactionnel) | gratuit au début |
| Tout sur un seul serveur | L'image Docker racine (`Dockerfile`) sert API + site ensemble sur un VPS | ~4–6 €/mois |

Le code ne change pas pour ces évolutions : seules les variables d'environnement et les
réglages des hébergeurs bougent.

## Dépannage

| Symptôme | Cause probable | Correction |
|---|---|---|
| Le formulaire affiche une erreur réseau | `ALLOWED_ORIGINS` ne contient pas l'URL exacte du site | Corriger la variable sur Render (avec `https://`, sans `/` final) |
| L'API ne démarre pas, erreur de connexion PostgreSQL | `DATABASE_URL` incorrecte | Recopier la chaîne Neon ; si elle contient `&channel_binding=require` et que l'erreur persiste, retirez ce paramètre |
| Le site affiche d'anciennes informations | Le site utilise la copie de secours (API endormie ou en erreur) | Vérifier `/api/health` et les journaux Render |
| Page 404 en rechargeant `/services/...` | `_redirects` absent du build | Vérifier que `frontend/public/_redirects` est bien dans le dépôt |
| Build Render trop long ou interrompu | Compilation Rust en mode release | Relancer le déploiement ; la compilation est plus rapide quand le cache est présent |
