# Codeshestergn — Plateforme de présentation

Site vitrine des activités de **Codeshestergn** (Kagbélen, Conakry — Guinée) :
maintenance informatique, dépannage, développement web, réseaux et formations.

| Couche     | Technologies                                                        |
|------------|---------------------------------------------------------------------|
| Front-end  | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Lucide    |
| Back-end   | Rust, Axum 0.8, Tokio, tower-http (CORS, gzip, traces, timeout)     |
| Données    | JSON versionné (`backend/data/content.json`), messages en JSON Lines |

## Structure

```
backend/                 API REST Rust / Axum
  data/content.json      Contenu du site (profil, services, formations, projets)
  src/
    main.rs              Démarrage, logs, arrêt propre (Ctrl+C / SIGTERM)
    lib.rs               Routeur + middlewares (CORS, gzip, request-id, timeout)
    config.rs            Configuration par variables d'environnement
    error.rs             Erreurs typées -> réponses JSON homogènes
    models.rs            Modèles + validation (crate validator)
    store.rs             Enregistrement des messages de contact
    routes/              Handlers (health, contenu, contact)
  tests/api.rs           Tests d'intégration
frontend/                Application React
  src/lib/               Client API typé + types partagés
  src/hooks/useApi.ts    Chargement avec annulation et « Réessayer »
  src/components/        Layout, cartes, UI réutilisable
  src/pages/             Accueil, Services, Formations, Réalisations, À propos, Contact
Dockerfile               Image de production unique (API + front)
```

## Démarrage en développement

Prérequis : Rust ≥ 1.85 (édition 2024) et Node.js ≥ 20.

```powershell
cd backend; cargo run
```

```powershell
cd frontend; npm install; npm run dev
```

Ouvrez http://localhost:5173. Vite relaie les appels `/api` vers l'API sur
`http://127.0.0.1:8088` (modifiable avec `API_PROXY_TARGET`).

## API

| Méthode | Route                     | Description                         |
|---------|---------------------------|-------------------------------------|
| GET     | `/api/health`             | État du service                     |
| GET     | `/api/profile`            | Présentation, localisation, liens   |
| GET     | `/api/services`           | Liste des services                  |
| GET     | `/api/services/{slug}`    | Détail d'un service (404 sinon)     |
| GET     | `/api/formations`         | Liste des formations                |
| GET     | `/api/formations/{slug}`  | Détail d'une formation              |
| GET     | `/api/projects`           | Réalisations (dépôts GitHub)        |
| POST    | `/api/contact`            | Message de contact (validé, 201)    |

Les erreurs ont toujours la forme
`{ "error": "validation_error", "message": "...", "fields": { ... } }`.
Le formulaire de contact contient un champ piège anti-robots (`website`).

## Modifier le contenu

Éditez `backend/data/content.json` puis relancez l'API (le fichier est embarqué
dans le binaire). Pour le modifier sans recompiler, définissez `CONTENT_PATH`.
Les messages reçus sont dans `data/messages.jsonl` (un JSON par ligne).

### WhatsApp

Le numéro WhatsApp est dans `profile.contact.whatsapp` (chiffres seuls avec l'indicatif,
format exigé par `https://wa.me`). Le site l'utilise pour :

- un bouton flottant sur toutes les pages, qui ouvre un panneau de discussion : choix d'un
  service (message pré-rempli) ou message libre ;
- un bouton « WhatsApp » sur chaque carte de service ;
- « Discuter sur WhatsApp » et « Devis rapide sur WhatsApp » sur la page de chaque service ;
- l'inscription aux formations et les coordonnées (pied de page, Contact, À propos).

Les messages pré-remplis se modifient dans `frontend/src/lib/whatsapp.ts`.

### Illustrations des formations

Chaque formation a une illustration SVG dans `frontend/public/images/formations/<slug>.svg`,
référencée par les champs `image` et `image_alt` de `content.json`. Elles sont générées
par `scripts/gen_formation_images.py` (style commun : fond sombre, accents orange, bande
aux couleurs de la Guinée) :

```powershell
python scripts/gen_formation_images.py
```

Pour une nouvelle formation, ajoutez une fonction de dessin dans ce script, ou déposez
votre propre image (photo ou SVG au format 16:9) et indiquez son chemin dans `image`.
Un test vérifie que chaque image référencée existe.

## Qualité

```powershell
cd backend; cargo fmt --check; cargo clippy --all-targets; cargo test
```

```powershell
cd frontend; npm run lint; npm run build
```

## Hébergement gratuit

Plan complet et étapes de mise en ligne : **[docs/HEBERGEMENT.md](docs/HEBERGEMENT.md)**
(site sur Cloudflare Pages, API sur Render, messages de contact dans PostgreSQL Neon).

## Production sur un seul serveur

Une seule image sert l'API et le site React :

```powershell
docker build -t codeshestergn .
```

```powershell
docker run -p 8088:8088 -v codeshestergn-data:/app/data codeshestergn
```

Variables disponibles : voir `backend/.env.example`.
