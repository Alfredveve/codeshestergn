# CLAUDE.md

Guide pour travailler sur ce dépôt. Langue du projet : **français** (code commenté, textes du
site, messages de commit, réponses à l'utilisateur).

## Le projet

Site vitrine de **Codeshestergn** (Kagbélen, Conakry — Guinée) : réparation d'ordinateurs,
d'imprimantes et de smartphones, vente de matériel, sites web, applications mobiles, conseil
et formations. Dépôt GitHub : `Alfredveve/codeshestergn` (public, branche `main`).

- `backend/` : API REST **Rust / Axum 0.8** (édition 2024), Tokio, tower-http, sqlx 0.9.
- `frontend/` : **React 19 + TypeScript + Vite 8 + Tailwind CSS 4**, React Router 8, lucide-react.
- `scripts/gen_formation_images.py` : génère les illustrations SVG des formations.
- `docs/HEBERGEMENT.md` : plan d'hébergement gratuit (Cloudflare Pages + Render + Neon).

## Source de vérité du contenu

**Tout le contenu du site est dans `backend/data/content.json`** (profil, coordonnées,
services, formations, projets). Il est :
- embarqué dans le binaire de l'API (`include_str!`) → relancer l'API après modification ;
- importé aussi par le front (`frontend/src/lib/snapshot.ts`) comme copie de secours quand
  l'API dort ou ne répond pas en 6 s.

Règle métier : **les informations viennent de la fiche Google de l'utilisateur** (téléphone
+224 620 83 35 02, WhatsApp +224 662 85 85 16, ouvert 24h/24, Kagbélen). Ne pas inventer de
prix, marques, horaires ou coordonnées ; demander à l'utilisateur.

Ajouter une formation = entrée dans `content.json` (avec `image` et `image_alt`) + illustration
dans `frontend/public/images/formations/<slug>.svg` (un test vérifie qu'elle existe).

## Commandes

```powershell
cd backend; cargo run                    # API sur http://127.0.0.1:8088
cd frontend; npm install; npm run dev    # site sur http://localhost:5173 (proxy /api -> 8088)
```

Qualité (à lancer avant tout commit) :

```powershell
cd backend; cargo fmt --check; cargo clippy --all-targets; cargo test
cd frontend; npm run lint; npm run build
```

- Le port 8080 est occupé sur la machine de l'utilisateur : l'API utilise **8088**.
- Sous Windows, si `cargo build` échoue avec « Accès refusé » sur `codeshestergn-api.exe`,
  l'API tourne déjà (souvent dans le terminal VS Code de l'utilisateur) : ne pas la tuer,
  compiler avec un `CARGO_TARGET_DIR` temporaire.

## Architecture de l'API

- `src/lib.rs` : routeur + middlewares (CORS, gzip, request-id, timeout 15 s) ; sert aussi le
  front buildé si `STATIC_DIR` est défini (SPA fallback, `/api/*` inconnu → 404 JSON).
- `src/config.rs` : configuration par variables d'environnement (`backend/.env.example`).
- `src/error.rs` : `AppError` → réponses JSON `{ error, message, fields? }`.
- `src/store.rs` : messages de contact → **PostgreSQL si `DATABASE_URL`**, sinon fichier
  JSON Lines (`data/messages.jsonl`, ignoré par git). Migrations dans `backend/migrations/`,
  appliquées au démarrage.
- `tests/api.rs` : tests d'intégration via `tower::ServiceExt::oneshot` (sans réseau ni base).

Routes : `GET /api/{health,profile,services,services/{slug},formations,formations/{slug},projects}`,
`POST /api/contact` (validation `validator`, champ piège anti-spam `website`).

## Conventions du front

- Client API typé : `src/lib/api.ts` (cache des GET, timeout + repli sur `snapshot.ts`,
  `wakeApi()` au chargement). Types dans `src/lib/types.ts`.
- `useApi` (`src/hooks/useApi.ts`) : chargement annulable, état dérivé, `retry()`.
- WhatsApp : liens `wa.me` et messages pré-remplis dans `src/lib/whatsapp.ts` ; widget
  flottant `WhatsAppChat`, boutons `WhatsAppButton`.
- Pages chargées à la demande (`lazy` dans `src/router.tsx`).
- Thème Tailwind dans `src/index.css` (`ink-*`, `brand-*`, couleurs du drapeau `flag-*`).
- Accessibilité : labels, `aria-*`, texte alternatif des images, navigation clavier.
- Garder `oxlint` sans avertissement (helpers non-composants dans `src/lib/`).

## Git

- Ne jamais commiter `.env`, `data/messages.jsonl`, `target/`, `node_modules/`, `dist/`.
- Attention : `backend/data/` **doit** rester versionné (le `.gitignore` n'ignore que `/data/`).
- Commiter / pousser uniquement quand l'utilisateur le demande.

## État au 5 décembre 2026

- Plan d'hébergement gratuit écrit (`docs/HEBERGEMENT.md`) et code prêt : site sur
  Cloudflare Pages, API sur Render (`render.yaml`, `backend/Dockerfile`), messages dans
  PostgreSQL Neon.
- Tests (11), clippy, lint et build OK ; mode PostgreSQL vérifié en local avec une base
  jetable.
- **Non vérifié** : la construction de l'image Docker (Docker absent de la machine) — le
  premier déploiement Render servira de test.
- **Rien n'est commité ni poussé** depuis le commit `186e726` : les changements
  d'hébergement attendent l'accord de l'utilisateur.
- Reste à faire par l'utilisateur : créer les comptes Neon, Render et Cloudflare et suivre
  les étapes du plan.
