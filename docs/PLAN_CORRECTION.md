# Plan de correction JoeLyrics — suite à l'audit du 19/10/2026

> **Fichier de suivi pour Claude Code.** À placer dans le dépôt : `docs/PLAN_CORRECTION.md`
> (avec l'audit dans `docs/audit/AUDIT_PROD_2026-10-19.md`).
> Claude Code coche les cases au fur et à mesure et remplit le **Journal** en bas de page.

---

## 0. Cadre

| | |
|---|---|
| Référence | `docs/audit/AUDIT_PROD_2026-10-19.md` (commit audité `7979b87`) |
| Mise en production visée | **mi-décembre 2026** |
| Temps restant au 12/11/2026 | **≈ 4,5 semaines** (l'audit prévoyait 8 semaines à partir du 19/10) |
| Conséquence | Tout ne tient pas. Chaque tâche a une **priorité** : |

| Priorité | Sens | Règle |
|---|---|---|
| **P0** | Bloque la mise en production | Obligatoire avant le lancement |
| **P1** | Important | Avant le lancement si le calendrier le permet |
| **P2** | Amélioration | Après le lancement (V1.1) |

**Hors périmètre V1 (gelé) :** transposition d'accords, séparation audio, outils chorales, playlists publiques, notifications par email.

### Légende des tâches

- `[ ]` à faire · `[x]` fait · `[~]` fait partiellement (expliquer dans le Journal) · `[-]` abandonné / sans objet (expliquer)
- 👤 = **action humaine** (compte externe, console Supabase/Vercel, décision client). Claude Code prépare (script, doc, code), mais ne l'exécute pas.
- ✅ = critère de validation : la tâche n'est cochée que si ce critère est vérifié.

### Règles valables pour chaque tâche

1. **Vérifier d'abord que le constat existe encore** (le code a pu bouger depuis `7979b87` ; les numéros de ligne sont indicatifs).
2. Corriger **la cause**, pas le symptôme ; ne pas élargir le périmètre.
3. Ajouter un **test** dès que la tâche touche `lib/` ou une route API (à partir du Lot 0).
4. `npm run typecheck && npm run lint && npm run build` (et `npm test`) **verts** avant chaque commit.
5. **Un commit par référence** (ou petit groupe cohérent) : `fix(SEC-01): retire role de l'inscription publique`.

---

## 1. Calendrier compressé

| Période | Lots | Objectif de fin de période |
|---|---|---|
| **S1** — 13 → 19 nov | Lot 0, Lot 1, Lot 2 | Build vert en CI, 0 faille critique, socle API fiable |
| **S2** — 20 → 26 nov | Lot 3, Lot 4 (P0) | Tous les parcours utilisateur fonctionnent, mot de passe oublié réel |
| **S3** — 27 nov → 3 déc | Lot 5 (P0), Lot 7 (P0), Lot 8 | DB prête pour la prod, UI mobile propre, pages légales/SEO |
| **S4** — 4 → 10 déc | Lot 6 (P0/P1), Lot 9 (P0), préproduction | Lecteur fiable, Sentry, E2E, préprod en ligne |
| **11 → 15 déc** | Lot 10 | Recette, checklist, mise en production |

---

## Lot 0 — Remettre le projet en état de compiler (P0, ~1 jour)

Branche : `audit/lot-0-build`

- [x] **Préalable** — `git log --oneline 7979b87..HEAD` : lister ce qui a changé depuis l'audit et noter dans le Journal les constats déjà corrigés.
- [x] **BLD-01** (P0) — Parenthèse en trop. · `components/modals/AddToPlaylistModal.tsx:~435` · Supprimer la `)` orpheline. · ✅ `tsc --noEmit` ne signale plus ce fichier.
- [x] **BLD-02** (P0) — `HorizontalScroller` réécrit sans adapter ses utilisateurs → l'accueil plante.
  - Fichiers : `components/shared/HorizontalScroller.tsx`, `components/home/FeaturedArtists.tsx`, `PopularSongs.tsx`, `RecentAlbums.tsx`
  - Correctif : réexporter un composant `ScrollItem` depuis `HorizontalScroller` **et** réintroduire la prop optionnelle `viewAllHref` (lien « Voir tout »). Déplacer le `<style jsx global>` dans `app/globals.css` (cf. 8.6 de l'audit).
  - ✅ La page d'accueil se rend sans « Element type is invalid » (`npm run build` puis `npm start`, ou test de rendu).
- [x] **BLD-03** (P0) — `Chanson.artiste` optionnel dans `types/index.ts` mais requis par `ChansonCard`. Aligner les types (préférer un type « liste » où `artiste` est garanti par la requête) — pas de `!` ni de `as any`.
- [x] **BLD-04** (P0) — `@types/react` et `@types/react-dom` en `^18.3` (React est en 18.3). Réinstaller, relancer `tsc`.
- [x] **BLD-05 / OPS-01** (P0) — Créer `eslint.config.mjs` (`next/core-web-vitals` + `plugin:jsx-a11y/recommended`). Ajouter les scripts `"lint": "next lint"` (ou `eslint .`) et `"typecheck": "tsc --noEmit"`.
  - Les erreurs **`react-hooks/rules-of-hooks`** se corrigent maintenant ; les autres avertissements (exhaustive-deps, a11y) sont listés dans le Journal et traités dans les lots concernés. Ne pas désactiver de règle globalement.
- [x] **OPS-03 (socle)** (P0) — Installer **Vitest** (+ `@testing-library/react`, `jsdom`), `vitest.config.ts` avec l'alias `@/`, script `"test": "vitest run"`. Un premier test sur `lib/lyrics-parser.ts` pour valider la config.
- [x] **OPS-02** (P0) — `.github/workflows/ci.yml` : sur push et PR → `npm ci`, `prisma generate`, `typecheck`, `lint`, `test`, `build` (variables d'env factices pour le build).
- [x] **DB-03 (partie build)** (P0) — Ajouter `"postinstall": "prisma generate"` dans `package.json`.

✅ **Fin de lot :** CI verte sur la branche, accueil fonctionnel en local.

---

## Lot 1 — Failles de sécurité critiques (P0, ~2 jours)

Branche : `audit/lot-1-securite`

- [x] **SEC-01** (P0) — Création de compte admin via l'inscription publique.
  - `lib/validations.ts:~16`, `app/api/utilisateurs/route.ts:~72`
  - Retirer `role` du schéma d'inscription ; le serveur force `role: 'USER'` (vérifier la casse exacte de l'enum Prisma). Créer un schéma séparé `adminCreateUserSchema`, utilisé seulement sous `withAdmin`.
  - ✅ Test : `POST /api/utilisateurs` avec `"role":"ADMIN"` → compte créé en `USER` (ou 400 si le schéma est `.strict()`).
- [x] **SEC-02** (P0) — `PATCH /api/parametres/[cle]` sans protection.
  - `withAdmin` sur `PATCH` ; `GET` public limité à une **liste blanche** de clés publiques (`lib/parametres.ts`) ; schéma Zod borné pour `valeur`.
  - ✅ Test : `PATCH` anonyme → 401 ; `PATCH` utilisateur → 403 ; `GET` d'une clé non publique → 404.
- [~] **SEC-03** (P0) — Stockage Supabase ouvert en écriture/suppression à `anon`.
  - Nouvelle route `app/api/uploads/route.ts` (`POST` + `DELETE`) protégée par `withAdmin` (et `withAuth` limité au dossier `avatars/<userId>/` pour la photo de profil).
  - Client Supabase **serveur** dans `lib/supabase-admin.ts` avec `SUPABASE_SERVICE_ROLE_KEY` (`import 'server-only'`).
  - Validation côté serveur : type MIME **et** magic bytes (JPEG, PNG, WebP ; DOCX = `PK\x03\x04`), taille max par type.
  - Remplacer tous les uploads/suppressions côté navigateur par des appels à cette route ; `lib/supabase-storage.ts` ne garde que la lecture d'URL publique côté client.
  - Nouveau script `scripts/supabase-storage-policies-prod.sql` : supprimer les règles `INSERT/UPDATE/DELETE` pour `anon`/`authenticated`, ne garder que `SELECT` public ; `allowed_mime_types` et `file_size_limit` sur chaque bucket. Marquer l'ancien script comme obsolète.
  - 👤 Appliquer le SQL dans la console Supabase (dev puis prod).
  - ✅ Test d'intégration : upload anonyme direct avec la clé `anon` refusé (documenter la commande de vérification dans le Journal).
- [x] **SEC-04** (P0) — Middleware jamais exécuté.
  - Renommer `proxy.ts` → `middleware.ts`, fonction `proxy` → `middleware`.
  - Chemins protégés : `/admin/:path*` (rôle ADMIN), `/dashboard`, `/settings`, `/playlists/:path*`, `/historique`, `/bibliotheque`, `/notifications`, `/favorites`. Supprimer `/history`.
  - Redirection vers `/auth/login?callbackUrl=<chemin>`.
  - Vérification serveur supplémentaire dans `app/(admin)/layout.tsx` (`getServerSession` + `redirect`).
  - ✅ Test : accès anonyme à `/admin` → redirection côté serveur (statut 307), sans flash de contenu.
- [~] **SEC-10 / OPS-09** (P0) — Mots de passe en dur et scripts dangereux.
  - Supprimer `scripts/reset-passwords.ts`.
  - `create-admin.ts`, `seed-test-users.ts` : mot de passe lu dans une variable d'env, refus d'exécution si `NODE_ENV=production` ou si l'URL de base ressemble à celle de prod.
  - Retirer les identifiants de test du `CHANGELOG.md` (et de tout autre fichier : `grep -ri "Admin@2024\|admin123\|Password123"`).
  - 👤 Changer les mots de passe des comptes existants en prod ; désactiver `admin@joelyrics.bj` s'il s'agit d'un compte de test.

✅ **Fin de lot :** aucune faille CRITIQUE de la section 4.1 de l'audit reproductible.

---

## Lot 2 — Socle API fiable (P0, ~1,5 jour)

Branche : `audit/lot-2-socle-api` · À faire **avant** le Lot 3, car les corrections de parcours en dépendent.

- [x] **BUG-06** (P0) — `withAuth` / `withAdmin` passent le contexte de route en 2ᵉ argument ; certaines routes le lisent comme la session.
  - `lib/auth-middleware.ts:~75, 98` : signature unique et typée `handler(req, { params, session })` (ou `(req, ctx, session)`) — choisir **une** forme et migrer **toutes** les routes qui utilisent ces wrappers (`grep -rn "withAuth\|withAdmin" app/api`).
  - ✅ Tests : création d'artiste → 201 ; vider l'historique → 200.
- [x] **ERR-08 + BUG-09c** (P0) — Deux formats de réponse API ; le front lit `data.message` alors que l'API renvoie `{error}`.
  - Un seul format dans `lib/api-response.ts` : succès `{ data }`, erreur `{ error: { message, code, details? } }` (ou le format le plus utilisé aujourd'hui — décider et noter dans le Journal).
  - Helper client `lib/api-client.ts` : `apiFetch<T>()` qui lève une `ApiError` avec le vrai message, et `getApiError(err)` pour l'affichage.
  - Remplacer les ≈ 20 lectures de `data.message` (`*FormModal`, onglets admin, `SubscribeButton`, `CommentForm`, `register`, `settings`).
  - ✅ « Slug déjà utilisé » s'affiche réellement dans la modale admin.
- [x] **SEC-05** (P0) — Identité lue dans le corps de requête. `app/api/commentaires/route.ts`, `app/api/ecoutes/route.ts` : ignorer tout `id_utilisateur` reçu, utiliser `session.user.id`. Retirer `id_utilisateur` des schémas Zod côté client.
- [x] **SEC-06** (P0) — `GET /api/ecoutes` public. Auth obligatoire ; filtre forcé sur l'utilisateur courant (sauf admin) ; `limit ≤ 100`.
- [x] **SEC-11** (P0) — `GET /api/stats` réservé à l'admin.
- [x] **SEC-14 / DB-10** (P0) — Schéma commun de pagination dans `lib/validations.ts` : `limit: z.coerce.number().int().min(1).max(100).default(20)`, `page`/`cursor`. L'appliquer à tous les schémas de liste (lignes ~71, 93, 115, 135, 157, 214) ; ajouter un `take` aux listes favoris, abonnements, playlists.
- [x] **SEC-17** (P1) — Messages d'erreur génériques côté client, détail dans les logs serveur (`lyrics/upload`, `lyrics/download`). Centraliser dans un `handleApiError()`.

✅ **Fin de lot :** tests unitaires des wrappers d'auth et du format de réponse verts.

---

## Lot 3 — Réparer les parcours utilisateur (P0, ~2,5 jours)

Branche : `audit/lot-3-parcours` · Pour chaque bug : un test (route API) qui échoue avant, passe après.

- [x] **BUG-01** (P0) — Inscription impossible (400). Aligner `app/auth/register/page.tsx` sur le schéma : `motDePasse`, plus de `role`. Afficher l'erreur réelle (helper du Lot 2). Message générique si l'email existe déjà (préparation SEC-07).
- [x] **BUG-02** (P0) — Aucune écoute enregistrée. `components/providers/MusicPlayerProvider.tsx` :
  - fonction unique `recordListen(chansonId)` appelée par **toutes** les entrées de lecture (`playSong`, `playAlbum`, `nextTrack`, `previousTrack`, fin de piste, file d'attente) ;
  - plus d'`id_utilisateur` envoyé (session côté serveur) ; utilisateur non connecté → ne pas appeler ;
  - plus de `.catch(() => {})` muet : log + Sentry plus tard ;
  - éviter le double enregistrement (une écoute par démarrage de piste).
  - ✅ Une écoute apparaît dans l'historique, le dashboard (« Récemment écoutés ») et les stats admin.
- [x] **BUG-03** (P0) — Commentaires.
  - `CommentsList.tsx` : paramètre aligné sur l'API (`chanson_id` **ou** renommer côté API — choisir un nom et l'utiliser partout) ; filtre **obligatoire** côté API (400 sans `chanson_id`).
  - `sort` : l'implémenter côté API (`recent` / `ancien`) ou le retirer de l'interface.
  - `CommentForm.tsx` : plus d'`id_utilisateur` (session).
  - Réponses (`id_parent`) : **retirer de l'UI** pour la V1 (pas de colonne en base). Noter dans le Journal.
  - ✅ Un commentaire publié apparaît uniquement sur sa chanson.
- [x] **BUG-04** (P0) — Abonnement à un artiste (400). Retirer `id_utilisateur` du schéma (session). `SubscribeButton.tsx`.
- [x] **BUG-05** (P0) — Retrait d'un favori depuis la Bibliothèque (500). Aligner client et API (`DELETE` avec corps JSON **ou** paramètres d'URL — préférer les query params pour un `DELETE`, et adapter la route). `bibliotheque/page.tsx:~50-62`, `api/favoris/route.ts:~135`.
- [x] **BUG-07** (P0) — « Chansons populaires » : lire `data.chansons` (`app/(public)/page.tsx:~35`). Trier par **nombre d'écoutes** (et non par titre) côté API (`orderBy: { ecoutes: { _count: 'desc' } }`).
- [x] **BUG-08** (P0) — `/evenements/[id]` plante : extraire le bouton « Partager » dans un composant client `ShareButton`. Profiter pour échapper l'export iCal (`,` `;` `\` retours à la ligne — RFC 5545).
- [x] **BUG-09** (P0) — Dashboard : favoris sans titre, liens `/chansons/undefined`. Faire renvoyer par l'API des favoris **hydratés** (`{ type, id, titre, slug, image }`) — à combiner avec DB-09 (pas de N+1).
- [x] **BUG-09b** (P0) — Supprimer `components/shared/ConditionalFavoriteButton.tsx` et le remplacer par `FavoriteButton` (gérer le cas non connecté dans `FavoriteButton`).
- [x] **Liens 7.2** (P0)
  - `/auth/login` : accepter `callbackUrl` (corriger les liens qui envoient `redirect=`) ; valider que l'URL est **interne** (pas d'open redirect).
  - `/bibliotheque?tab=` : lire le paramètre avec `useSearchParams`.
  - Lien dashboard → `/historique` : pointer vers l'onglet historique réel ou supprimer la redirection.
  - `actualites/[slug]` : plus de `${NEXTAUTH_URL}` sans repli (voir SEO-03 / Lot 4).
- [x] **Bibliothèque** (P1) — Plus de chargement infini si l'API échoue : état d'erreur + bouton « Réessayer ».
- [x] **Favori album** (P1) — Le bouton favori de la page album est factice : brancher sur l'API (`type_cible: 'ALBUM'`).

✅ **Fin de lot :** les 5 parcours de la checklist « Fonctionnel » (section 17 de l'audit) passent manuellement (sauf l'email, Lot 4).

---

## Lot 4 — Compte, emails, sécurité avancée, environnement (P0/P1, ~3 jours)

Branche : `audit/lot-4-compte-securite`

- [x] **OPS-06 / ERR-01** (P0) — `lib/env.ts` avec Zod : `DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_SECRET` (≥ 32 caractères), `NEXTAUTH_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, (optionnels) `NEWS_API_KEY`, `SENTRY_DSN`, `UPSTASH_*`. Chargé dans `instrumentation.ts`. Plus de `createClient('', '')`. Mettre à jour `.env.example`.
- [x] **SEO-03** (P0) — `lib/site-url.ts` unique (`NEXT_PUBLIC_SITE_URL`, erreur en prod si absente). Remplacer `NEXTAUTH_URL` / `NEXT_PUBLIC_BASE_URL` / `localhost` dans `app/layout.tsx`, `sitemap.ts`, `robots.ts`, `actualites/[slug]`, `lib/structured-data.ts`.
- [-] **OPS-05 + FCT-01** (P0) — Mot de passe oublié réel.
  - `lib/email.ts` (Resend) + gabarits simples en français.
  - Modèle Prisma `PasswordResetToken` (`tokenHash`, `userId`, `expiresAt`, `usedAt`) — jeton aléatoire 32 octets, **stocké haché** (SHA-256), usage unique, expiration 1 h.
  - Routes `POST /api/auth/forgot-password` (réponse identique que l'email existe ou non) et `POST /api/auth/reset-password`.
  - Page `/auth/reset-password?token=…` ; la page `/auth/forgot-password` passe aux couleurs turquoise (UI-17) et appelle la vraie route.
  - Après réinitialisation : invalider les autres jetons de l'utilisateur.
  - 👤 Créer le compte Resend, vérifier le domaine d'envoi, fournir la clé.
- [x] **Vérification d'email** (P1) — Champ `emailVerifiedAt`, jeton (même mécanique), email à l'inscription, page de confirmation. Décision à noter : connexion autorisée avant vérification (recommandé pour la V1, avec bandeau de rappel) ou bloquée.
- [x] **SEC-07** (P0) — Limitation de débit : `lib/rate-limit.ts` (Upstash Ratelimit ; repli en mémoire en dev). Appliquer à : connexion (par IP **et** par email), inscription, mot de passe oublié, commentaires, écoutes, recherche. Réponse 429 avec message en français.
  - 👤 Créer la base Upstash Redis (gratuite) et fournir les variables.
- [x] **SEC-08** (P0) — `headers()` dans `next.config.js` : HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` / `frame-ancestors 'none'`, `Permissions-Policy`. CSP : commencer en `Content-Security-Policy-Report-Only` (YouTube, Supabase, GNews à autoriser), passer en bloquant après la recette.
- [x] **SEC-09** (P0) — `npm audit fix` ; mettre Next 15 à la dernière version patchée 15.x ; traiter au cas par cas le reste. ✅ `npm audit --omit=dev` sans critique ni élevée (ou exceptions justifiées dans le Journal).
- [-] **SEC-12** (P1) — Relire le rôle en base dans `requireAdmin` (ou dans le callback `jwt` toutes les N minutes) ; `maxAge` de session à 7 jours.
- [x] **SEC-13** (P1) — Changement d'email : exiger `currentPassword` ; email de confirmation sur la nouvelle adresse (si le temps manque : mot de passe obligatoire + notification à l'ancienne adresse).
- [x] **SEC-15** (P1) — Schémas Zod bornés : `PATCH playlists/[id]`, `ids` des notifications (tableau ≤ 100), branche JSON de l'upload de paroles (taille max), `valeur` des paramètres.
- [x] **SEC-16** (P1) — Upload DOCX : vérifier `PK\x03\x04`, taille du fichier ≤ 2 Mo, texte extrait borné (ex. 100 000 caractères).
- [x] **SEC-18** (P1) — Une seule règle de mot de passe (`passwordSchema`) pour inscription, changement et réinitialisation ; bcrypt **12** tours (les anciens hachages restent valides).
- [x] **SEC-19** (P1) — Vérification de l'en-tête `Origin` sur les mutations (`POST/PATCH/PUT/DELETE`) dans le middleware ou les wrappers.
- [-] **SEC-20** (P0, car SEO-01 va brancher le composant) — `StructuredData.tsx` : `JSON.stringify(data).replace(/</g, '\\u003c')`.
- [x] **SEC-21** (P1) — `remotePatterns` : uniquement le sous-domaine Supabase du projet (+ `i.ytimg.com` si nécessaire) ; retirer `http://localhost` en prod.
- [-] **SEC-22** (P1) — Normaliser l'email (`trim().toLowerCase()`) à l'inscription, à la connexion et à la réinitialisation. 👤 Vérifier qu'aucun doublon de casse n'existe en base avant.
- [x] **Préférences factices** (P2) — Préférences utilisateur stockées dans le navigateur et lues par aucun code : soit les brancher (lecture auto, affichage des paroles), soit retirer les options sans effet. **Pour la V1 : retirer celles qui n'ont aucun effet.**

---

## Lot 5 — Base de données et performance (P0/P1, ~3 jours)

Branche : `audit/lot-5-db-perf`
⚠️ **Aucune commande Prisma sur la base de production** (`migrate deploy`, `migrate resolve`, `db push`, `migrate reset`) sans validation humaine explicite.

- [x] **DB-01** (P0) — `schema.prisma` : `url = env("DATABASE_URL")` (pooler port **6543** `?pgbouncer=true&connection_limit=1`), `directUrl = env("DIRECT_URL")` (port 5432). Supprimer la surcharge d'URL dans `lib/prisma.ts` (garder le singleton global en dev). Mettre à jour `.env.example`.
- [~] **DB-02** (P0) 👤 — Réconciliation des migrations. **Partie Claude faite** (procédure `docs/MIGRATIONS_PROD.md`, `apply-migrations.ps1` supprimé) ; exécution sur la prod en attente.
  - Claude Code : rédiger `docs/MIGRATIONS_PROD.md` (procédure : `prisma migrate status` → `migrate diff` → `migrate resolve --applied <nom>` pour les migrations appliquées à la main → correction de la dérive `genres NOT NULL`), puis supprimer `apply-migrations.ps1`.
  - Humain : exécuter la procédure sur la base de prod (après sauvegarde).
  - ✅ `prisma migrate status` propre sur dev, préprod et prod.
- [x] **DB-04** (P0) — ⚠️ migration prête, NON appliquée — Unicité `Favori(id_utilisateur, type_cible, id_cible)` et `Abonnement(id_utilisateur, id_artiste)`.
  - Migration en deux temps : SQL de dédoublonnage (garder la ligne la plus ancienne) **puis** `@@unique`.
  - Routes : remplacer `findFirst` + `create` par `create` + capture de `P2002` → 409 (ou `upsert`).
- [x] **DB-05** (P0) — ⚠️ migration prête, NON appliquée — Index listés dans la section 10.2 de l'audit (Chanson, Album, Commentaire, Ecoute, Article, Abonnement, Playlist/PlaylistChanson, Evenement). Une seule migration.
- [-] **DB-08** (P0) — déjà fait par la refonte (select explicites, sans texte des paroles) — Listes : `select` explicite sans `lyrics_synchronises` ni texte des paroles (`api/chansons`, `ecoutes`, `playlists`, `stats`). Créer des `select` réutilisables dans `lib/prisma-selects.ts`.
- [-] **DB-09** (P0) — déjà fait (3 findMany groupés avec `in`) — Favoris N+1 : regrouper par type, 3 `findMany({ where: { id: { in } } })` (sert aussi BUG-09).
- [x] **Pagination catalogue** (P0, exigence du cahier des charges) — Artistes, albums, chansons : pagination serveur (page ou curseur) + UI « Charger plus » ou pagination numérotée ; supprimer `limit=100` en dur. Tri et filtre (genre, A→Z, récents, populaires) dans l'UI des chansons, l'API les supporte déjà.
- [x] **DB-11** (P1) — Recherche : extension `pg_trgm` + index GIN sur titres de chansons/albums et noms d'artistes. **Retirer la recherche dans le texte des paroles** pour la V1 (ou `tsvector` en P2).
- [x] **DB-12** (P1) — `prisma.$transaction` pour création + journal d'audit ; notifications aux abonnés via `after()` de Next 15 (ne bloque plus la réponse admin — corrige aussi ERR-06 en partie).
- [-] **DB-13** (P1) — déjà fait (LISTEN_DEDUP_WINDOW_MS, fenêtre de 30 s) — Écoutes : une seule écoute par (utilisateur, chanson) par fenêtre de 30 s + rate limit (Lot 4).
- [x] **DB-06** (P1) — Favoris orphelins : nettoyer les favoris dans les routes `DELETE` de chanson / artiste / album (dans la transaction).
- [ ] **PERF-01** (P1) — Pages détail (chanson, album, artiste, événement) : plus de `fetch` vers leur propre API. Fonctions de données dans `lib/data/*.ts` appelant Prisma, enveloppées dans `cache()` de React (partagées entre `generateMetadata` et la page), `export const revalidate = 300`, `revalidateTag`/`revalidatePath` dans les routes admin d'écriture.
- [-] **PERF-03** (P1) — déjà fait (`revalidate = 3600` dans sitemap.ts) — `sitemap.ts` : `revalidate = 3600`, `select` minimal.
- [-] **UI-18** (P0) — déjà fait (une erreur n'est jamais mise en cache) — Accueil : si l'API échoue, ne pas mettre en cache un état vide pendant 1 h ; afficher un message. (Résolu naturellement si l'accueil appelle Prisma directement comme PERF-01.)
- [ ] **PERF-02** (P2) — Première page des listes rendue côté serveur.
- [-] **PERF-04** (P1) — déjà fait (sizes transmis via ImageWithFallback → OptimizedImage) — `next/image` avec `sizes` au moins pour les pochettes et avatars des listes.
- [x] **PERF-05 / PERF-06** (P2) — fait ; **PERF-07** partiel (Cache-Control des GET publics restant) — Import dynamique de `recharts` et `framer-motion` ; une seule source de polices (`next/font`) ; `AbortSignal.timeout()` sur les `fetch` serveur (GNews), `Cache-Control` sur les GET publics.
- [~] **DB-07** (P2) — onDelete explicite fait ; `duree`/Timestamptz non faits (voir journal) — `duree` en secondes, `Timestamptz`, `onDelete: SetNull` explicite.
- [ ] 👤 **OPS-08** (P0) — Activer les sauvegardes Supabase (PITR si possible) et **tester une restauration** sur la préprod.

---

## Lot 6 — Lecteur audio, état et erreurs côté client (P0/P1, ~2,5 jours)

Branche : `audit/lot-6-lecteur`
Conseil : extraire la logique de file d'attente de `MusicPlayerProvider.tsx` dans un module pur `lib/player/queue.ts` (fonctions sans React) **testé unitairement**, puis brancher le provider dessus.

- [-] **BUG-10** (P0) — déjà fait (`startTrack` de lib/player/queue.ts) — Lancer une chanson seule doit remplacer la file (ou l'insérer comme courante) ; « Suivant » cohérent ; état restauré cohérent au rechargement.
- [-] **BUG-11** (P0) — déjà fait (`goTo` relance via seekTo(0) si même piste) — Titre seul en « répéter tout » / shuffle sur le même titre : relancer la lecture (seek 0 + play) au lieu de rester bloqué.
- [-] **BUG-12** (P0) — déjà fait (`shuffledOrder`, Fisher-Yates à l'activation) — Shuffle : ordre mélangé une fois (Fisher-Yates) au moment de l'activation, fin de file respectée, pas de répétition.
- [x] **BUG-13** (P1) — Retrait d'un titre avant le courant : ajuster l'index. Doublons : identifiant d'entrée de file unique (`queueItemId`) pour les clés React.
- [x] **BUG-14** (P0) — Séparer le contexte : `PlayerStateContext` (piste, file, mode) mémoïsé et `PlayerProgressContext` (temps courant) consommé seulement par la barre de progression. ✅ Plus de re-rendu global toutes les 500 ms (vérifier avec React DevTools Profiler).
- [x] **BUG-14b / BUG-25** (P1) — Lecture du stockage navigateur via un helper `safeJsonParse` + validation Zod ; repli sur l'état par défaut.
- [x] **BUG-17** (P0) — voir journal (le dernier cas est volontaire) — Remplacer tous les `window.location.href` internes par `<Link>` ou `router.push` (`albums/page.tsx`, `chansons/page.tsx`, `ChansonCard.tsx`, `settings/page.tsx`…). ✅ La musique continue en naviguant vers un artiste.
- [x] **BUG-18** (P1) — Favoris : un seul état partagé (contexte `FavoritesProvider` chargé une fois, mise à jour optimiste) utilisé par `GlobalMusicBar` et `FavoriteButton`. Supprime aussi la requête « tous les favoris » par carte.
- [x] **BUG-15** (P1) — `LyricsSyncEditor` : copie locale des lignes (immutabilité), « Annuler » restaure l'original, clés stables (id de ligne).
- [x] **BUG-16** (P1) — Bouton lecture de l'éditeur dérivé de l'état réel du player ; mettre en pause le lecteur global quand l'éditeur joue. Supprimer `LyricsPlayer.tsx` (code mort).
- [x] **BUG-19 / ERR-02** (P1) — « Ajouter à une playlist » : une route qui renvoie les playlists avec un booléen `contientChanson` (1 requête) ; réinitialiser l'état à l'ouverture ; un seul rendu ; si tout échoue → message d'erreur, la modale reste ouverte.
- [x] **BUG-20** (P1) — Notifications : intervalle stable (dépendance sur `session?.user?.id`), suspendu quand l'onglet est caché (`visibilitychange`), 60 s.
- [x] **BUG-21** (P1) — Dépendances d'effets sur `session?.user?.id` et non sur l'objet `session` ; abonnements chargés en lot sur les pages listes.
- [x] **BUG-22** (P1) — `AbortController` dans les effets de chargement (commentaires, notifications, historique) pour ignorer les réponses obsolètes.
- [x] **BUG-23** (P1) — Formulaires admin : bouton désactivé pendant l'envoi (bloque aussi Entrée), validation titre/slug non vides, changer d'artiste réinitialise l'album.
- [x] **BUG-24** (P1) — Un seul système de toasts (garder celui le plus utilisé ; supprimer les autres et la dépendance `react-hot-toast` si inutilisée) ; durée indépendante par toast ; `role="status"` / `aria-live` (A11Y-07).
- [-] **BUG-26** (P2) — déjà fait (try/catch + AbortError dans ShareButton) — Partage : `try/catch` sur `navigator.share` (annulation = pas d'erreur) et sur le presse-papiers.
- [-] **ERR-03 / ERR-04 / ERR-05** (P1) — vérifiés, rien à corriger (voir journal) — Plus d'erreurs transformées en `null` muet ni de `catch {}` vide : retour d'erreur typé, rollback des mises à jour optimistes, toast d'erreur.
- [x] **ERR-06 / ERR-09** (P2) — faits ; **ERR-07** sans objet (GNews retiré) — Logs des échecs d'audit/notifications ; actualités : distinguer panne et absence ; paroles JSON corrompues → log + message.

---

## Lot 7 — Interface, responsive, accessibilité (P0/P1, ~3 jours)

Branche : `audit/lot-7-ui-a11y`

- [ ] **Échelle de z-index** (P0, UI-01 / UI-02) — Variables dans `tailwind.config` : `player: 55`, `nav: 60`, `modal: 80`, `toast: 90`. Supprimer `z-[9998]` et les valeurs arbitraires.
- [ ] **Composant `Modal` commun** (P0, A11Y-01 / UI-06 / UI-07) — Basé sur Radix Dialog (shadcn déjà présent) : `role="dialog"`, `aria-modal`, `aria-labelledby`, piège de focus, Échap, retour du focus, scroll bloqué, `max-h-[90dvh]`, z-index `modal`, variante bottom sheet sous `lg`. Migrer **toutes** les modales : `*FormModal`, `ConfirmDialog`, `DeleteConfirmModal`, `FavoriteModal`, `AddToPlaylistModal`, `HistoriqueModal`, `BottomSheet`, lecteur plein écran mobile.
- [ ] **UI-03 / UI-04** (P0) — Padding bas sur un conteneur englobant `<main>` + footer ; `lg:pb-24` quand un titre est en cours.
- [ ] **UI-05** (P0) — `export const viewport = { viewportFit: 'cover', themeColor: … }` dans `app/layout.tsx` ; utilitaires `pb-safe` / `pt-safe` (`env(safe-area-inset-*)`) appliqués à la nav, au mini-lecteur et aux bottom sheets.
- [ ] **UI-06 (reste)** (P1) — `vh` → `dvh` (`min-h-screen` → `min-h-dvh`).
- [ ] **UI-08** (P1) — Menu mobile : `max-h-[calc(100dvh-4rem)] overflow-y-auto`.
- [ ] **UI-09 / 09c / 09d / 09e** (P1) — Finir l'alignement des breakpoints sur `lg:` (≈ 92 `md:` dans `app/(public)` + `BottomSheet`, `AddToPlaylistModal`, `NotificationBell`, `HorizontalScroller`, `AdminHeader`) ; supprimer `xs:` (ou définir `xs` dans Tailwind) ; supprimer le `pb-32` en double de la Bibliothèque.
- [ ] **UI-09b** (P0) — Tableau admin des événements : `overflow-x-auto` (+ cartes en mobile comme les autres onglets admin).
- [ ] **Débordements 8.4** (P1) — Toast, panneau de notifications, résultats de recherche, zone de paroles (valeurs données dans l'audit).
- [ ] **UI-11 / UI-12** (P0) — Mode sombre : `DeleteConfirmModal` et `GlobalSearch` lisibles (tokens `theme-*`).
- [ ] **UI-13 / UI-14 / UI-15 / UI-16 / UI-17** (P1) — Admin header/footer/menu, `LyricsUploader`, boutons favori/abonnement, pages auth : remplacer les couleurs en dur par les tokens ; page « mot de passe oublié » en turquoise.
- [ ] **`.btn-primary` unique** (P1, 8.6) — Une classe (ou une variante de `components/ui/Button.tsx`) ; remplacer les dégradés copiés en `style={{…}}` et les variantes bleues. Supprimer les fonds de page répétés en `style` (le `body` est déjà thémé).
- [ ] **A11Y-02** (P0) — `aria-label` en français sur tous les boutons-icônes (lecteur, hamburger, menu utilisateur, cloche, effacer la recherche, fermer, icônes sociales).
- [ ] **A11Y-03** (P0) — Contrastes dans `app/globals.css` : `--text-muted` ≥ 4,5:1 (clair et sombre), placeholders, anneau de focus `#0D9488` (≥ 3:1), texte foncé sur turquoise clair pour les boutons. Vérifier avec un calcul de ratio (petit test ou script).
- [ ] **A11Y-04** (P1) — Menus : `aria-expanded`, `aria-haspopup`, Échap, flèches (Radix DropdownMenu recommandé).
- [ ] **A11Y-05** (P0) — `settings/page.tsx` : `htmlFor` / `id` sur chaque champ.
- [ ] **A11Y-06 / 07 / 08** (P1) — `aria-current="page"` + `<nav aria-label>` ; régions `aria-live` (toasts, erreurs de formulaires) ; barre de progression en `<input type="range">` (ou `role="slider"` + clavier), volume libellé.
- [ ] **A11Y-09 / 10 / 11** (P2) — Cibles tactiles 44 px ; `alt` en français ; `prefers-reduced-motion`, lien « Aller au contenu », flèches du carrousel accessibles au clavier, libellés de nav ≥ 11 px.
- [ ] **UI-19 / UI-20** (P1) — Distinguer 404 et 500 sur les pages détail ; dashboard admin : vérifier `res.ok` et afficher une erreur au lieu de 0.

---

## Lot 8 — Pages manquantes, SEO, légal, admin factice (P0/P1, ~2,5 jours)

Branche : `audit/lot-8-pages-seo-legal`

- [ ] **UI-10** (P0) — `app/not-found.tsx`, `app/error.tsx`, `app/global-error.tsx`, `app/(public)/loading.tsx` en français, au thème du site, avec lien vers l'accueil.
- [ ] **Pages légales et institutionnelles** (P0, LEG-02 / 03 / 05) — `/mentions-legales`, `/confidentialite`, `/cgu`, `/a-propos`, `/contact`, `/faq`.
  - Contenu : **gabarits** avec des champs `[À COMPLÉTER : …]` clairement repérables (éditeur, hébergeur, directeur de publication, contact, durée de conservation). Ne pas inventer d'informations juridiques.
  - Mettre à jour les liens du footer, de `login` et de `register` (`/terms` → `/cgu`, `/privacy` → `/confidentialite`, etc.) — ou créer des redirections depuis les anciennes URL.
  - 👤 Faire relire et compléter par le client. ⚠️ Le domaine de contact est en `.bj` : l'audit cite le droit français (LCEN, RGPD) ; vérifier avec le client **le droit applicable** (ex. Code du numérique béninois et APDP au Bénin, RGPD si le site vise des utilisateurs européens).
  - Contact : formulaire simple (Resend) **ou** adresse email ; rate limit.
- [ ] **LEG-03 (export)** (P1) — Bouton « Télécharger mes données » dans les paramètres (JSON : profil, favoris, playlists, historique, commentaires).
- [ ] **LEG-04** (P0) — Lecteur YouTube en `youtube-nocookie.com` ; bandeau de consentement **minimal** si un outil d'analytics ou des cookies non essentiels sont ajoutés (sinon, documenter pourquoi il n'est pas requis).
- [ ] **Footer** (P0, 7.1) — Icônes sociales : vraies URL (👤 fournies par le client, ou lues depuis les paramètres du site) + `aria-label` ; masquer celles sans URL. `actualites` : pas de lien `#` pour un article sans URL.
- [ ] **SEO-02** (P0) — Créer `public/` : `og-image.png` (1200×630), `logo.png` ; `app/icon.png`, `app/apple-icon.png`, `app/manifest.ts`. 👤 Fournir les visuels définitifs (Claude Code peut générer des visuels provisoires à partir du nom et de la couleur turquoise).
- [ ] **SEO-01** (P0) — Brancher le JSON-LD (après SEC-20) : `MusicRecording` (chanson), `MusicAlbum`, `MusicGroup`/`Person` (artiste), `Event` (générateur à créer), `WebSite` + `Organization` dans `app/layout.tsx`.
- [ ] **SEO-04** (P0) — `alternates.canonical` et `openGraph.url` dans chaque `generateMetadata`.
- [ ] **SEO-05 / SEO-08** (P0) — `robots: { index: false }` sur les layouts privés (dashboard, favoris, paramètres, historique, notifications, bibliothèque, playlists, admin, auth) et sur `/search` (`noindex, follow`) ; `robots.ts` mis à jour.
- [ ] **Sitemap 7.4** (P0) — Retirer `/playlists` et `/search` ; ajouter `/evenements` et `/evenements/[id]` ; `lastModified` = vraie date de mise à jour.
- [ ] **SEO-06 / 07 / 09 / 10** (P1) — Titres sans « | JoeLyrics » en double ; metadata propres aux pages liste (via `layout.tsx` serveur) ; un seul `<main>` sur l'accueil ; descriptions nettoyées (≤ 160 caractères), image OG de repli, type `website` pour les événements.
- [ ] **SEO-11** (P2) — Search Console (👤 code de vérification), fil d'Ariane balisé, slugs pour les événements.
- [ ] **Dashboard admin** (P0) — Supprimer les « +12 / +15 / +45 / +10 » en dur (calculer la vraie variation sur 7 jours ou retirer) ; « Paroles synchronisées » = nombre réel de chansons avec paroles synchronisées ; compteurs = totaux (`count`), pas la taille d'une page.
- [ ] **Paramètres du site** (P1) — Brancher **seulement** ce qui est utile en V1 : mode maintenance (lu par le middleware, admins exemptés), nom du site, liens sociaux. Retirer de l'interface les paramètres sans effet (ex. couleur).
- [ ] 👤 **LEG-01** (P0, décision) — Licences des paroles : Claude Code ajoute seulement le **mécanisme** (champs `auteurs`, `editeur`, `source_licence` sur `Chanson`, affichage des crédits, lien « Signaler un contenu » → email/route de signalement). La décision (licences LyricFind/Musixmatch, accord des artistes, désactivation du téléchargement PDF/LRC…) revient au client **avant** la mise en ligne.

---

## Lot 9 — Qualité, observabilité, documentation (P0/P1, ~2 jours)

Branche : `audit/lot-9-qualite`

- [ ] **OPS-03 (E2E)** (P0) — Playwright sur la préprod ou une base de test : inscription → connexion → mot de passe oublié (email intercepté) ; lecture d'une chanson → visible dans l'historique ; commentaire sur la bonne chanson ; favori/playlist/abonnement ajout + retrait ; CRUD admin d'un artiste. Ajouter au CI (job séparé, peut être manuel).
- [ ] **OPS-04** (P0) — Sentry (`@sentry/nextjs`) client + serveur + `instrumentation.ts` ; filtrer les données personnelles. 👤 Créer le projet Sentry, fournir le DSN.
- [ ] **Logger** (P1) — `lib/logger.ts` (niveaux, pas de log en prod pour `debug`, envoi des erreurs à Sentry). Remplacer les 181 `console.*` (priorité : `app/api`, puis `lib`, puis composants). Règle ESLint `no-console` (warn) ensuite.
- [ ] **Code mort 6.4** (P1) — Supprimer : `lib/pdf-generator.ts` **ou** `.tsx` (garder celui réellement importé, vérifier le rendu PDF), `LyricsPlayer.tsx` (si pas déjà fait), `ConditionalFavoriteButton.tsx`, `KeyFeatures`, `HeroSection`, `MusicSection`, `NewsSection`, `LoginPrompt`, dépendances inutilisées. Vérifier avec `npx knip` ou une recherche d'imports.
- [ ] **PDF en serverless** (P1) — Tester la génération PDF sur un déploiement Vercel de préprod.
- [ ] **Documentation 7.5 / 15** (P1) — `README.md` réécrit en **UTF-8** (installation, variables d'env, scripts, déploiement, migrations) sans liens morts ; `API_DOCUMENTATION.md` complété (playlists, notifications, recommandations, historique, paramètres, paroles, recherche, actualités) ; `CHANGELOG.md` corrigé (retirer les affirmations fausses : « 100 % », « 0 erreur TS », etc.).
- [ ] 👤 **OPS-07** (P0) — Préproduction : projet Vercel « preview » + projet Supabase séparé, variables d'env distinctes.
- [ ] **OPS-10** (P2) — `npx update-browserslist-db@latest` ; script `dev` sans `0.0.0.0` par défaut.
- [ ] **OPS-11** (P2) — Analytics respectueux (Plausible ou Vercel Analytics).
- [ ] **Lighthouse** (P1) — Audit performance / accessibilité / SEO sur la préprod, résultats dans le Journal.

---

## Lot 10 — Recette et mise en production (👤 + Claude Code en support)

- [ ] Recette complète sur la préprod : iPhone (Safari), Android (Chrome), tablette (768–1023 px), desktop ; modes clair et sombre.
- [ ] Crawl des liens (ex. `npx linkinator https://preprod…`) : 0 lien 404.
- [ ] Checklist de la **section 17** de l'audit cochée intégralement.
- [ ] Passage de la CSP de `Report-Only` à bloquante.
- [ ] Mise en production + surveillance Sentry renforcée pendant 72 h.

---

## Reporté en V1.1 (après lancement)

Toutes les tâches **P2** ci-dessus, plus : modération des commentaires dans l'admin, suspension/bannissement d'utilisateurs, réponses aux commentaires (`id_parent`), notifications sur commentaires et nettoyage automatique, playlists publiques, découpage des gros fichiers (annexe B de l'audit : `StatsTab`, `HistoriqueTab`, `settings/page`, `GlobalMusicBar`…).

---

## Actions humaines — récapitulatif 👤

| Action | Lot | Bloquant pour |
|---|---|---|
| Appliquer les nouvelles règles Supabase Storage (dev puis prod) | 1 | SEC-03 |
| Changer les mots de passe existants, désactiver les comptes de test | 1 | SEC-10 |
| Compte Resend + domaine d'envoi vérifié | 4 | Mot de passe oublié |
| Base Upstash Redis | 4 | Rate limiting |
| `NEXTAUTH_SECRET` fort, unique à la prod | 4 | Mise en prod |
| Exécuter la réconciliation des migrations sur la prod (après sauvegarde) | 5 | DB-02 |
| Sauvegardes Supabase + test de restauration | 5 | Mise en prod |
| Contenu des pages légales, droit applicable | 8 | Mise en prod |
| URL des réseaux sociaux, visuels (logo, favicon, image OG) | 8 | SEO |
| **Décision sur les licences des paroles** | 8 | **Mise en prod** |
| Projet Sentry (DSN) | 9 | Monitoring |
| Environnement de préproduction (Vercel + Supabase) | 9 | Recette |
| Google Search Console | 8 / 10 | SEO |

---

## Journal de bord

> Claude Code ajoute une entrée à la fin de chaque session (la plus récente en haut).

### 2026-12-01 — Lot 4 (branche audit/lot-4-compte-securite)
- Convention : à partir de ce lot, `[-]` = constat déjà corrigé avant intervention (règle du CLAUDE.md). Les lots 0 à 3 ont utilisé `[x]` pour ces cas, détaillés dans leurs entrées.
- **Fait** (un commit par référence, tests écrits rouges d'abord) :
  - OPS-06 : `lib/env.ts` (Zod) validé au démarrage par `instrumentation.ts` ; la liste des variables fautives s'affiche, jamais leur valeur. Obligatoires partout : DB, NextAuth (secret ≥ 32), Supabase. **En production en plus** : `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `EMAIL_FROM`, `UPSTASH_REDIS_REST_*`. Vérifié : `next start` en local refuse de démarrer sans Upstash.
  - SEO-03 : `getSiteUrl()` = `NEXT_PUBLIC_SITE_URL` uniquement, erreur en production si absente (plus de repli sur `NEXTAUTH_URL` / URL Vercel) ; `forgot-password` l'utilise.
  - SEC-07 : `lib/rate-limit.ts` (Upstash, fenêtre glissante ; repli mémoire en dev/tests ; clés hachées, pas d'email en clair dans Redis ; Redis injoignable → requête autorisée + log). Connexion (20/15 min par IP, 5/15 min par email), inscription (5/h par IP), mot de passe oublié (10/h par IP, 3/h par email), commentaires (10/10 min), écoutes (120/10 min), recherche (60/min), renvoi du lien de confirmation (3/h). 429 en français + `Retry-After` ; la page de connexion affiche « Trop de tentatives… ».
  - SEC-08 : en-têtes dans `security-headers.mjs` (testés) ; CSP en **Report-Only** (YouTube autorisé, `connect-src 'self'`, pas d'`unsafe-eval` en prod). Vérifié sur un `next start` : tous les en-têtes servis. `next.config.js` → `next.config.mjs` (ESM, pour ne pas désactiver `no-require-imports`).
  - SEC-09 : `npm audit fix` → next 15.5.29 (dernier 15.x), next-auth 4.24.15, zod 4.6.7 ; 0 critique. CLI `prisma` déplacée en devDependencies. **Exceptions restantes (6, toutes « majeure requise »)** : chaîne `prisma` CLI (`@prisma/config`, `effect`, `deepmerge-ts`) — outil de build/migration, jamais chargé à l'exécution, encore listé car pair optionnel de `@prisma/client` ; correctif = Prisma 7 (majeure, décision à prendre) ; `postcss` embarqué dans `next` — traitement de nos propres CSS au build, pas d'entrée attaquant ; correctif = Next 16 (majeure, hors V1).
  - SEC-13 : mot de passe actuel déjà exigé ; ajout : avertissement à l'**ancienne** adresse + la nouvelle adresse redevient « non confirmée » et reçoit un lien.
  - SEC-15 : `playlistUpdateSchema` (nom 1–100, description ≤ 1000, types stricts) et `notificationBatchSchema` (≤ 100 ids entiers).
  - SEC-16 : signatures DOCX/PDF et texte ≤ 100 000 car. existaient ; limite passée de 5 à **2 Mo**, taille vérifiée avant lecture (413).
  - SEC-18 : `lib/password-rules.ts` = règle unique partagée par `passwordSchema` et les formulaires (inscription, paramètres) ; `validatePasswordStrength` (règle divergente, inutilisée) supprimée.
  - SEC-19 : middleware étendu à `/api/*` : mutation avec un `Origin` étranger ou `null` → 403 (sans `Origin` : autorisé, l'authentification s'applique).
  - SEC-21 : `remotePatterns` = sous-domaine Supabase du projet (déduit de l'URL) + `i.ytimg.com` ; aucun composant n'utilise encore `next/image` (PERF-04, Lot 5).
  - Vérification d'email (P1) : colonne `email_verifie_le`, modèle `EmailVerificationToken` (même mécanique, 24 h), lien envoyé à l'inscription (un échec n'empêche pas l'inscription), `POST /api/auth/verify-email`, `POST /api/auth/resend-verification`, page `/auth/verify-email`, bandeau de rappel masquable. **Décision : connexion autorisée avant confirmation** ; comptes existants = non confirmés (bandeau).
  - Préférences factices (P2) : les 3 interrupteurs (notifications email, lecture auto, paroles) n'étaient lus par aucun code → retirés ; l'onglet devient « Compte » (suppression de compte), masqué pour l'admin qui ne peut pas supprimer le sien.
- **Déjà corrigé avant intervention (`[-]`)** : OPS-05/FCT-01 (mot de passe oublié complet), SEC-12 (rôle relu en base, session 7 j ; test existant), SEC-20 (`StructuredData.tsx` supprimé comme code mort ; le seul `dangerouslySetInnerHTML` restant est le script de thème, constant — **au Lot 8, tout JSON-LD devra être sérialisé avec `.replace(/</g, '\\u003c')`**), SEC-22 (email normalisé à l'inscription, à la connexion et au mot de passe oublié).
- **Migration** `20261201000000_email_verification` : SQL généré **hors ligne** (`prisma migrate diff` entre deux fichiers de schéma, aucune connexion à une base). Elle n'est appliquée nulle part.
- **Écart de processus à signaler** : le commit `e85ca3c` (« docs: ajoute audit… ») contient aussi 18 suppressions de fichiers morts et le renommage `proxy.ts` → `middleware.ts`, déjà indexés par le travail local antérieur. Contenu relu et voulu ; seul le découpage du commit est trompeur. Pas de réécriture d'historique sans accord.
- Hors lot, noté : pas de token de couleur « erreur » dans le thème (les classes `red-*` d'`AuthAlert` et du bandeau sont reprises) → Lot 7. `PATCH /api/playlists/[id]` relisait la session alors que `withAuth` la fournit déjà (corrigé au passage du schéma).
- **Actions 👤** :
  1. `.env` local : ajouter `NEXT_PUBLIC_SITE_URL=http://localhost:3000` — sinon `npm run build` échoue désormais (voulu en production).
  2. Créer la base Upstash Redis (gratuite) → `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` sur Vercel.
  3. Compte Resend + domaine d'envoi vérifié → `RESEND_API_KEY`, `EMAIL_FROM`.
  4. Appliquer en dev puis en prod (après sauvegarde) les migrations `20261112000000_single_admin`, `20261112000001_password_reset_token`, `20261201000000_email_verification`.
  5. SEC-22 : vérifier l'absence de doublons de casse avant prod : `SELECT lower(email), count(*) FROM utilisateur GROUP BY 1 HAVING count(*) > 1;`
  6. Décider : passage à Prisma 7 (majeure) ou exception acceptée pour la V1.
- État : typecheck ✅ lint ✅ (0 erreur, 316 avertissements) tests ✅ (209) build ✅ (avec `NEXT_PUBLIC_SITE_URL` fournie)
- Prochaine étape : Lot 5 (base de données et performance) — DB-01 rendra `DIRECT_URL` obligatoire dans `lib/env.ts`.

### 2026-12-01 — Lot 3 (branche audit/lot-3-parcours)
- **Constat déjà corrigé dans le code avant intervention** (vérifié, puis couvert par des tests de contrat) : BUG-01 (la page envoie `motDePasse`), BUG-02 (`MusicPlayerProvider` : un seul effet d'enregistrement par démarrage de piste, sans `id_utilisateur`, ignoré si non connecté, `console.warn` et non plus `.catch(()=>{})` muet ; l'API dédoublonne sur une fenêtre), BUG-03 (`chanson_id` obligatoire, tri `recent|oldest`, plus de réponses `id_parent` dans l'UI), BUG-04, BUG-05 (DELETE par paramètres d'URL), BUG-07 (tri par nombre d'écoutes), BUG-08 (`ShareButton` client), BUG-09 (favoris hydratés, 1 requête par type, cibles supprimées ignorées), BUG-09b (`ConditionalFavoriteButton` supprimé), liens 7.2 (`callbackUrl` validé par `safeInternalPath`, `?tab=`, `/historique?historique=1`), Bibliothèque (état d'erreur + « Réessayer »).
- **Corrigé dans cette session** : favori d'album (P1) — le bouton ne faisait que `setIsFavorite` : branché sur `/api/favoris` (état initial lu, mise à jour optimiste avec retour arrière, redirection vers la connexion si anonyme). BUG-08 : export iCal extrait dans `lib/ical.ts` (échappement RFC 5545 testé). Liens `login?redirect=` des playlists → `callbackUrl`.
- Tests ajoutés (+20, 131 au total) : `parcours-contracts` (inscription, commentaires, abonnement, favoris, populaires, hydratation), `ecoutes-post`, `ical`.
- Écarts / à noter : (1) « répéter un titre » (`seekTo(0)`) ne recrée pas d'écoute : à traiter avec BUG-11 (Lot 6). (2) L'enregistrement d'écoute côté lecteur (provider React) n'a pas de test automatisé, seul le contrat API est testé ; couvert par l'E2E du Lot 9. (3) `Prisma.PrismaClientKnownRequestError` P2002 pour favoris/abonnements : unicité en base au Lot 5 (DB-04).
- Procédure de test manuel (10 min) : voir ci-dessous.
  1. Navigation privée → `/auth/register` : créer un compte (mot de passe ≥ 8 car., maj., chiffre) ; refaire avec le même email → message « existe déjà ».
  2. Se connecter, lancer 2 chansons différentes, ouvrir `/dashboard` → « Récemment écoutés » les liste ; `/bibliotheque?tab=…` ouvre le bon onglet.
  3. Sur une chanson : ♥ favori ; sur un album : bouton « Ajouter » → recharger : l'état est conservé ; `/bibliotheque` → retirer le favori → disparaît.
  4. Page artiste : S'abonner / se désabonner ; sur une chanson, publier un commentaire → il n'apparaît que sur cette chanson ; changer le tri.
  5. Accueil : « Chansons populaires » ordonnées par écoutes ; `/evenements/<id>` s'ouvre, « Partager » fonctionne, « Ajouter au calendrier » télécharge un .ics.
  6. Déconnecté : `/dashboard` → redirigé vers `/auth/login?callbackUrl=/dashboard`, puis retour sur `/dashboard` après connexion.
- État : typecheck ✅ lint ✅ (0 erreur, 320 avertissements) tests ✅ (131) build ✅
- Prochaine étape : Lot 4 (env, site-url, rate limit, CSP, npm audit, vérification d'email…). Actions 👤 : compte Resend + domaine vérifié, base Upstash Redis.

### 2026-12-01 — Lot 2 (branche audit/lot-2-socle-api)
- **Décision (format API)** : on garde le format existant — succès `{ data, message? }`, erreur `{ error: string, errors?: { champ: [messages] } }` — plutôt que `{ error: { message, code } }` : 84 routes l'utilisent déjà via `apiSuccess`/`apiError` et le client lit `error`. Le champ parasite `success: true` est retiré (aucun client ne le lisait).
- Fait : BUG-06 (déjà migré : les 43 routes `withAuth`/`withAdmin` utilisent `(req, ctx, session)` ; tests ajoutés : création d'artiste → 201, vidage d'historique → 200 limité à la session). ERR-08 : `lib/api-response.ts` typé (plus de `any`, classe `ApiResponse` morte supprimée), 4 routes qui renvoyaient les erreurs Zod en tableau brut alignées sur `formatZodErrors`, `apiFetch`/`ApiError`/`getApiError` ajoutés à `lib/api-client.ts`, `ParametresTab` migré (les autres lectures utilisaient déjà `apiErrorMessage`). SEC-05, SEC-06, SEC-11 (déjà corrigés → tests : identité de la session, filtre forcé, `limit` > 100 → 400, stats 401/403). SEC-14 : `limit` borné à 100 sur les schémas de liste ; `take` ajouté à `GET /api/abonnements` (200). SEC-17 : `handleApiError` centralisé, utilisé dans les 3 routes paroles (détail en logs, message générique au client).
- Écarts : les `data.message` restants (`HistoriqueTab`, `HistoriqueModal`) lisent le message de **succès** `{ data, message }` : corrects. `apiFetch` est disponible mais les ~86 `fetch` existants ne sont pas tous migrés (ils utilisent déjà `apiErrorMessage`) ; migration au fil des lots 3 et 6. Pas de `default(20)` global sur `limit` : chaque route garde son défaut. `GET /api/ecoutes` filtre toujours sur l'utilisateur courant, y compris pour l'admin.
- Tests : +26 (wrappers d'auth, format de réponse, `apiFetch`, routes). Les correctifs de SEC-05/06/11 et BUG-06 existaient déjà : tests non vus « rouges ».
- État : typecheck ✅ lint ✅ (0 erreur, 320 avertissements) tests ✅ (111) build ✅
- Prochaine étape : Lot 3 (parcours utilisateur : BUG-01 inscription, BUG-02 écoutes, BUG-03 commentaires, 04, 05, 07, 09…).

### 2026-12-01 — Lot 1 (branche audit/lot-1-securite)
- Fait : SEC-01, SEC-02, SEC-04 (déjà corrigés dans le code → ajout des tests qui les prouvent : inscription avec `role:'admin'` → `user`, PATCH paramètres anonyme 401 / user 403 / jeton admin périmé 403, middleware 307 + `callbackUrl`, rôle refusé, admin autorisé). SEC-03 côté code : `app/api/uploads` (POST/DELETE), `lib/supabase-admin.ts` (service_role, `server-only`), `lib/upload-validation.ts` (magic bytes JPEG/PNG/WebP, extension tirée du type détecté, slug assaini, anti-traversée), `lib/upload-client.ts`, `ImageUploadButton` et `settings` migrés ; `lib/supabase-storage.ts` supprimé (plus aucun appel direct du navigateur au stockage). SEC-10 côté code : mot de passe de `API_EXAMPLES.http` retiré, `create-admin.ts` refuse `NODE_ENV=production` sans `ALLOW_PRODUCTION_ADMIN=yes`, `seed-test-users.ts` refuse déjà la prod, `reset-passwords.ts` absent.
- Écarts : envoi limité aux **images** (JPEG/PNG/WebP, 2 Mo) — le bucket `lyrics` n'est plus écrit depuis le navigateur (aucun appelant) ; le DOCX passe par `/api/lyrics/upload` (Lot 4, SEC-16). Garde « URL de prod » des scripts non implémentée (pas d'URL fiable à reconnaître) : seule la garde `NODE_ENV` + opt-in explicite. Les anciens scripts SQL sont marqués obsolètes et `setup-supabase-buckets.ts` renvoie vers le nouveau.
- Tests : le correctif SEC-01/02/04 existait déjà, donc ces tests n'ont pas été vus « rouges » ; SEC-03 a été écrit test d'abord (rouge → vert).
- **Actions 👤 à faire (dans l'ordre)** :
  1. Vercel (et `.env` local) : renseigner `SUPABASE_SERVICE_ROLE_KEY` (clé « service_role », jamais en `NEXT_PUBLIC_`).
  2. **Déployer ce code avant d'appliquer le SQL**, sinon les envois d'images cassent.
  3. Supabase dev puis prod > SQL Editor : exécuter `scripts/supabase-storage-policies-prod.sql`. Résultat attendu de la dernière requête : une seule règle `joelyrics_public_read` / SELECT.
  4. Vérifier : `curl -i -X POST "<URL>/storage/v1/object/covers/test.png" -H "apikey: <ANON_KEY>" -H "Authorization: Bearer <ANON_KEY>" -H "Content-Type: image/png" --data-binary x` doit renvoyer 400/401/403, jamais 200.
  5. Tester dans l'admin : envoi d'une pochette, puis de sa photo de profil dans `/settings`.
  6. SEC-10 : changer les mots de passe des comptes existants en prod ; désactiver `admin@joelyrics.bj` s'il s'agit d'un compte de test.
- Reste (hors Lot 1) : l'ancien historique git contient encore d'éventuels mots de passe de test (pas de réécriture d'historique sans accord).
- État : typecheck ✅ lint ✅ (0 erreur, 325 avertissements) tests ✅ (85) build ✅
- Prochaine étape : Lot 2 (BUG-06, ERR-08 : inventaire + proposition de format de réponse API à valider).

### 2026-12-01 — Lot 0 (branche audit/lot-0-build)
- Fait : BLD-01 (déjà corrigé), BLD-02 (déjà corrigé + test de rendu), BLD-03 (déjà corrigé : tsc propre, sans `as any`), BLD-04 (@types/react et react-dom en 18.3), BLD-05/OPS-01 (`eslint.config.mjs` ; scripts `lint`, `typecheck`), OPS-03 socle (Vitest + testing-library + jsdom, JSX via `oxc`), OPS-02 (`.github/workflows/ci.yml`), DB-03 build (postinstall).
- Écarts : ESLint 9 et non 10 (eslint-config-next 15 n'est pas compatible ESLint 10). Pour que `lint` passe, 6 règles de dette sont en **warn** (aucune désactivée) ; `rules-of-hooks` reste bloquante (0 occurrence). Le dossier `scripts/` est ignoré par ESLint.
- **Avertissements ESLint restants (331)** : no-explicit-any 118 (Lots 2/3 selon fichier), no-unused-vars 53 (Lot 9), react/no-unescaped-entities 50 (Lot 7), no-img-element 26 (PERF-04, Lot 5), label-has-associated-control 26 (A11Y-05, Lot 7), exhaustive-deps 25 (BUG-21/22, Lot 6), click-events-have-key-events 15 + no-static-element-interactions 15 (A11Y, Lot 7), no-autofocus 3 (Lot 7).
- Bloqué / en attente : la CI n'a pas été exécutée sur GitHub (pas de push) ; les mêmes commandes passent en local.
- Décision client : on **garde un seul administrateur** (trigger + transfert-admin conservés).
- État : typecheck ✅ lint ✅ (0 erreur, 331 avertissements) tests ✅ (50) build ✅
- Prochaine étape : Lot 1 (SEC-03 : architecture d'upload à valider avant de coder, SEC-10, tests SEC-01/02/04).

### 2026-12-01 — Audit d'état Lots 0 à 4 (aucun code applicatif modifié)
- Contexte : `HEAD` était encore `7979b87` mais 144 changements non commités existaient (travail local antérieur). Relus (pas de secret, `.env` ignoré), puis commités sur `audit/baseline-travail-local` en 4 commits (docs, chore tests, socle serveur, interface). Lint non exécuté faute de config → exception à la règle « lint vert avant commit ».
- Mesuré : `tsc --noEmit` ✅ · `vitest` ✅ (47 tests, 4 fichiers, uniquement `lib/`, aucun test de route API) · `next build` ✅ · `npm run lint` ❌ (ESLint non configuré, invite interactive).
- **Constat déjà corrigé dans le code** (vérifié par lecture, critère ✅ pas encore testé par un test dédié) :
  BLD-02 (`ScrollItem` + `viewAllHref`), SEC-01 (schéma sans `role`), SEC-02 (`withAdmin` sur `parametres/[cle]`), SEC-04 (`middleware.ts`, `callbackUrl`, `/history` retiré), SEC-05, SEC-06, SEC-11, BUG-06 (session en 3ᵉ argument), OPS-05/FCT-01 (jeton SHA-256 usage unique 1 h, réponse générique, page `/auth/reset-password`, migration), SEC-12 partiel (`maxAge` 7 j), SEC-08 partiel (en-têtes sans CSP), SEC-14 partiel (`limitParam` : à vérifier qu'il borne ≤ 100), BUG-08 (`ShareButton`), liens 7.2 (`safeInternalPath`, `useSearchParams` bibliothèque), UI-10 (pages d'erreur), SEO-03 (`lib/site-url.ts`, à propager), BUG-12/BUG-14 (début : `lib/player/queue.ts` + test).
- **Reste ouvert (Lots 0–4)** : BLD-01 (à revérifier), BLD-04 (`@types/react` en ^19), BLD-05/OPS-01 (pas d'`eslint.config.mjs`), OPS-02 (pas de `.github/workflows`), SEC-03 (pas de `app/api/uploads`, ni `lib/supabase-admin.ts`, uploads encore côté navigateur), SEC-10 (mots de passe de test encore dans `API_EXAMPLES.http`), ERR-08 (`lib/api-response.ts` toujours `any`, 2 lectures de `data.message` restantes), BUG-02 (pas de `recordListen` unique), BUG-17 (8 `window.location.href`), ERR-01/OPS-06 (pas de `lib/env.ts`), SEC-07 (pas de rate limit, dont `forgot-password`), SEC-08 CSP report-only, SEC-09 (`npm audit` non lancé), SEC-20 (à vérifier), SEC-16/18/19/21/22, vérification d'email, tests de routes API.
- **Écarts / décisions non prévues par le plan** : règle métier « un seul admin » (trigger PostgreSQL `20261112000000_single_admin` + `transfert-admin`) — à valider avec le client ; rôles en minuscules (`'admin'`, `'user'`). Les deux migrations ne sont appliquées sur aucune base par Claude.
- Écarts de forme : `docs/audit/` créé, `CLAUDE.md` créé depuis le bloc « Règles permanentes ».
- Bloqué / en attente 👤 : appliquer les migrations en dev puis prod (après sauvegarde) ; valider la règle admin unique.
- Prochaine étape : Lot 0 restant (BLD-04, BLD-05/OPS-01, OPS-02, vérif BLD-01/03), puis Lot 1 (SEC-03, SEC-10).

```
### AAAA-MM-JJ — Lot X
- Fait : SEC-01, SEC-02 (commits abc123, def456)
- Constat déjà corrigé avant intervention : …
- Écarts par rapport au plan / décisions prises : …
- Bloqué / en attente d'une action humaine : …
- État : typecheck ✅ lint ✅ tests ✅ (N tests) build ✅
- Prochaine étape : …
```

### 2026-12-21 — Lot 5, premiers P0 (branche audit/lot-5-db-perf)

**Vérification préalable** (l'audit date du commit 7979b87) : une bonne part du Lot 5 était
déjà corrigée par la refonte UI. Constaté dans le code, donc marqué `[-]` sans y toucher :
DB-08 (`select` explicites sans le texte des paroles), DB-09 (favoris : 3 `findMany` groupés
avec `in`), DB-13 (fenêtre anti-doublon de 30 s sur les écoutes), PERF-03 (`revalidate = 3600`),
UI-18 (`getCachedHomeData` ne met jamais une erreur en cache), PERF-01 (3 pages détail sur 4
passent par `lib/data`, plus aucun `fetch` vers leur propre API).

**DB-01** — Le choix de l'URL passe du client au schéma : `url` (pooler, 6543) et `directUrl`
(direct, 5432). La surcharge `datasources` de `lib/prisma.ts` est retirée : elle contournait
`directUrl` et aurait cassé les migrations. `DATABASE_URL` change de rôle (pooler et non plus
direct), signalé en tête de `.env.example` car les deux variables ne sont pas interchangeables.
`DIRECT_URL` devient obligatoire au démarrage ; `DATABASE_URL_POOLER` disparaît.
→ Le premier test ne vérifiait que `.env.example` et laissait passer les deux références
restantes (`lib/env.ts`, `scripts/check-config.ts`) : étendu à tout le code actif.

**Pagination du catalogue** (P0 du cahier des charges) — Les pages artistes et albums
appelaient leur API **sans aucune limite** et chargeaient tout le catalogue d'un coup.
`/api/albums` ignorait même complètement `page` (aucun `skip`). Les deux routes renvoient
désormais `{ artistes | albums, pagination }`, le `count` partageant le `where` de la liste.
Pages refaites sur le motif de la page chansons (recherche serveur différée, « Afficher plus »,
`requestId` + `AbortController`). Les filtres genre / « béninois » et le tri par année restent
locaux : l'API ne sait pas les traiter.
→ **7 appelants** mis à jour, dont les formulaires d'admin. Ils lisaient `data.data || []` :
avec un objet, ils auraient affiché une liste vide **sans erreur** — listes déroulantes
inutilisables. Aucun test de rendu ne couvrait ce cas, d'où `tests/ui/catalogue-consumers.test.ts`.

**DB-04** — `@@unique` sur Favori et Abonnement + migration en deux temps (dédoublonnage en
gardant la ligne la plus ancienne, **puis** contrainte : l'ordre inverse échouerait sur toute
base contenant des doublons). La route des abonnements traduit maintenant `P2002` en 409 comme
celle des favoris ; son `catch (error: any)` est remplacé par un typage sûr.

**DB-05** — 14 index (section 10.2 de l'audit) en une seule migration. `CONCURRENTLY` écarté :
PostgreSQL l'interdit dans une transaction et Prisma en enveloppe chaque migration — mon premier
test l'exigeait à tort, ce qui aurait produit une migration vouée à l'échec. Noms de tables et
de colonnes vérifiés contre le schéma avant d'écrire le SQL.

**Vérifié** : `typecheck`, `lint` (0 erreur, un avertissement `any` en moins), **555 tests**,
`build`. Chaque garde-fou a été testé en remettant volontairement le défaut qu'il surveille.

⚠️ **Les deux migrations ne sont appliquées NULLE PART** (ni local, ni préprod, ni prod) :
`20261221000000_unicite_favoris_abonnements` supprime des lignes en double et
`20261221000001_index_catalogue` pose 14 index. Accord explicite de Godpeace requis.

**Reste au Lot 5** : DB-02 (👤 réconciliation des migrations), DB-11 (pg_trgm), DB-07,
PERF-02/04/05/06/07, OPS-08 (👤 sauvegardes Supabase).

#### Suite de la session — DB-12 et DB-06

**DB-12** — La création d'une chanson et son entrée de journal sont désormais atomiques : une
panne entre les deux laissait une chanson sans trace d'audit. Les notifications aux abonnés
passent par `after()` de Next 15, l'admin n'attend plus l'envoi.
→ Défaut réel trouvé en cours de route : `after` **lève** hors contexte de requête. Tel quel,
une notification impossible faisait échouer une création pourtant réussie (500). L'appel est
donc protégé, avec repli sur un envoi direct.
→ `logModificationDansTransaction` ajoutée : contrairement à `logModification` (qui avale les
erreurs pour ne pas bloquer l'opération), elle les laisse remonter — dans une transaction, un
journal manquant doit annuler l'opération.

**DB-06** — Les trois routes DELETE (chanson, artiste, album) retirent les favoris pointant
vers l'entité supprimée, dans la même transaction. `Favori.id_cible` est polymorphe : la base
ne peut pas cascader, et les favoris survivaient en provoquant des erreurs d'affichage.

**Effet de bord assumé** : les simulations Prisma de 6 fichiers de test ont dû recevoir
`$transaction`. La suite complète a signalé la régression ; tous les échecs venaient des mocks,
sauf le défaut de `after()` ci-dessus. **564 tests**, `typecheck`, `lint` (0 erreur), `build`.

#### Migrations appliquées — base LOCALE uniquement (21 décembre 2026)
Accord de Godpeace. Avant d'écrire, vérification de la cible : le `.env` pointe vers
`localhost:5432/joelyrics` (hôte et port lus sans afficher d'identifiant, et sans ouvrir le
fichier) — **pas la production**. Contrôle fait précisément parce qu'une des deux migrations
supprime des lignes.

- `prisma migrate status` annonçait **7** migrations en attente, pas 2 : les 5 des lots
  précédents (single_admin, password_reset_token, email_verification, chanson_moments,
  couleur_dominante) n'avaient jamais été appliquées en local.
- État avant : 12 favoris, 7 abonnements, 12 chansons, et **0 doublon** — le dédoublonnage
  n'a donc supprimé aucune ligne ici.
- `prisma migrate deploy` : les 7 migrations appliquées. `migrate status` → « Database schema
  is up to date ».
- Vérifié **en base**, pas seulement dans le schéma : les 2 contraintes uniques existent
  (`favori_id_utilisateur_type_cible_id_cible_key`, `abonnement_id_utilisateur_id_artiste_key`),
  les 14 index de DB-05 sont présents, les données sont intactes (12 / 7 / 12 inchangés).
  Tentative de doublon de favori → la base la refuse (P2002), que la route traduit en 409.

⚠️ **Préproduction et production : rien n'est appliqué.** À faire après sauvegarde (OPS-08),
et en vérifiant d'abord le nombre de doublons réels : contrairement au local, le dédoublonnage
y supprimera des lignes.

#### Suite — PERF-04 à PERF-07

**Vérifié avant de toucher au code** (plusieurs points déjà réglés) :
- **PERF-04** `[-]` — les cartes passent par `ImageWithFallback`, qui enveloppe `OptimizedImage`
  et lui transmet `sizes` ; quand il vaut `undefined`, la valeur par défaut `CARD_IMAGE_SIZES`
  s'applique. J'ai d'abord cru le contraire (les cartes n'importent pas `OptimizedImage`
  directement) : vérification faite, c'était infondé.
- **PERF-06** `[x]` — une seule source de polices (`next/font`), déjà en place depuis UI-02.
- **PERF-07** partiel — `AbortSignal.timeout()` est déjà utilisé (`lib/cover-color.ts`,
  `lib/email.ts`) et GNews a disparu du code. **Reste** : `Cache-Control` sur les GET publics,
  à traiter avec prudence (certaines routes renvoient des données propres à l'utilisateur,
  un cache public y serait une fuite).
- **framer-motion** n'est plus importé nulle part.

**PERF-05** `[x]` — `recharts` ne sert que sur l'onglet Statistiques mais son import statique
l'incluait dans le bundle de `/admin` pour les dix onglets. `StatsTab` passe par `next/dynamic`.
→ **Gain mesuré au build : /admin de 330 kB à 207 kB de JS (−123 kB)**, le poids se reportant
sur `/admin/stats` (247 kB), seule page à afficher des graphiques.

**567 tests**, `typecheck`, `lint` (0 erreur), `build`.

#### Suite — DB-11 et DB-07

**DB-11** `[x]` — La moitié était déjà faite : la recherche ne fouille plus le texte des
paroles (vérifié dans `app/api/search/route.ts`). Reste réalisé : extension `pg_trgm`
(disponibilité vérifiée sur le serveur avant d'écrire) et trois index GIN trigrammes sur
`chanson.titre`, `album.titre`, `artiste.nom`. `contains` se traduit par `ILIKE '%terme%'`,
qu'un index B-tree ne peut pas servir — la table était parcourue entièrement.
Migration `20261221000002_recherche_trigrammes` **appliquée en local et vérifiée en base** :
extension installée, 3 index présents, la recherche renvoie toujours ses résultats.

**DB-07** `[~]` — Partiel, et volontairement :
- Fait : `onDelete: SetNull` explicite sur `Chanson.album`. Vérification faite avant d'écrire,
  la base appliquait **déjà** `ON DELETE SET NULL` depuis la migration initiale (défaut Prisma
  pour une relation facultative) : aucune migration nécessaire, `migrate status` reste propre.
  L'expliciter évite seulement que ce comportement change par inadvertance.
- **Non fait** : `duree` (texte → entier de secondes) et les dates en `Timestamptz`.
  39 occurrences de `duree` dans le code, avec du parsing de « 3:45 », et une migration
  destructive si une valeur ne se parse pas. Classé P2 : mérite un chantier dédié, pas une
  fin de lot.

**571 tests**, `typecheck`, `lint` (0 erreur), `build`.

#### État du Lot 5
Traités : DB-01, DB-04, DB-05, DB-11, DB-12, DB-06, pagination du catalogue, PERF-05 ;
déjà faits et constatés : DB-08, DB-09, DB-13, PERF-01, PERF-03, PERF-04, PERF-06, UI-18.
**Restent** : DB-07 (partie `duree`, P2), PERF-02 (P2), `Cache-Control` des GET publics
(PERF-07, P2 — à traiter route par route : certaines renvoient des données personnelles,
un cache public y serait une fuite), DB-02 et OPS-08 (👤).

### 2026-12-22 — Lot 6, lecteur (branche audit/lot-6-lecteur)

**Vérification préalable : le conseil du lot était déjà appliqué.** Le plan recommandait
d'extraire la file dans un module pur `lib/player/queue.ts` testé unitairement — c'est
exactement ce que le Lot 3 de la refonte a fait (14 tests). D'où plusieurs bugs déjà réglés,
constatés dans le code et marqués `[-]` :
- **BUG-10** — `startTrack` remplace la file ou insère la piste comme courante.
- **BUG-11** — `goTo` relance explicitement (`seekTo(0)`) quand la cible est la piste courante
  (cas du titre seul en « répéter tout »).
- **BUG-12** — `shuffledOrder` mélange une seule fois (Fisher-Yates) à l'activation.
- **BUG-26** — `ShareButton` gère déjà `try/catch` et l'annulation (`AbortError`).

**BUG-14** `[x]` — Vrai défaut, corrigé. `currentTime` avançait plusieurs fois par seconde dans
le contexte unique, re-rendant les **21** composants consommateurs alors que **6** seulement
utilisent le temps courant. Nouveau `PlayerProgressContext` + `usePlayerProgress`, imbriqué dans
le provider ; `currentTime` sort du contrat d'état et de sa valeur mémoïsée. Les 4 composants à
adapter ont été désignés par le typecheck (aucun oubli possible) ; `useMusicPlayer` reste
disponible pour les 17 autres.
→ Effet de bord : les mocks de 5 fichiers de test ont dû exporter le nouveau hook. La suite
complète a signalé les 15 régressions.

**BUG-17** `[x]` — Les `window.location.href` restants sont des **lectures** d'URL pour le
partage, parfaitement légitimes. La seule vraie navigation (suppression de compte) garde
volontairement un rechargement complet : le compte n'existe plus, il faut vider la session et
tout l'état client (file de lecture, favoris en mémoire) ; un `router.push` les conserverait.
L'intention est maintenant écrite dans le code pour éviter une « correction » à contresens.

**576 tests**, `typecheck`, `lint` (0 erreur), `build`.

**BUG-18** `[x]` — Chaque `FavoriteButton` chargeait la liste **complète** des favoris de
l'utilisateur pour savoir si un seul élément s'y trouvait : autant de requêtes identiques que de
boutons affichés. `GlobalMusicBar` refaisait la sienne à chaque changement de piste → deux
sources de vérité qui pouvaient diverger.
- `lib/favoris-state.ts` : logique pure (clé `type:id`, lecture de la réponse, ajout/retrait
  immuables), testée sans React — 9 tests, y compris réponses vides, en erreur, entrées invalides.
- `FavoritesProvider` : chargement **unique** par session, `AbortController` contre les réponses
  obsolètes, mises à jour optimistes avec retour en arrière si le serveur refuse. Un 409 à
  l'ajout (déjà en favori) **confirme** l'état optimiste au lieu de le défaire.
- `FavoriteModal` garde l'écriture (elle possède déjà les toasts et le 409) et le provider
  reflète le résultat : pas de double appel réseau.
- La clé distingue le type : la chanson 5 et l'artiste 5 sont deux favoris différents, ce que
  l'ancien `id_cible === itemId` ne garantissait pas.
- Au passage : `any` retiré de `FavoriteButton`, `useEffect` inutilisé retiré de `GlobalMusicBar`
  (275 avertissements de lint au lieu de 277).

**591 tests**, `typecheck`, `lint` (0 erreur), `build`.

**BUG-14b / BUG-25** `[x]` — Deux vrais défauts dans `ThemeProvider` :
- `localStorage.getItem(...) as Theme` acceptait **n'importe quelle** valeur. Un « bleu »
  stocké passait dans l'état : le thème s'affichait en clair alors que l'interface se croyait
  dans un thème inconnu.
- Ni la lecture ni l'écriture n'étaient protégées : en navigation privée stricte, le simple
  accès à `localStorage` lève — le bouton de thème cassait à chaque bascule.
- `lib/safe-storage.ts` : `safeJsonParse`, `readStoredTheme` (validation par liste),
  `readStorageKey` / `writeStorageKey`. Le script anti-flash du layout valide désormais la
  **même** chose que `ThemeProvider` : sans cela, une valeur inconnue les ferait diverger
  (script en sombre, React en clair).
- Vérifiés et laissés tels quels car déjà robustes : `MusicPlayerProvider` (try/catch,
  validation piste par piste via `isTrack`, index et volume bornés), `useLyricsFontSize`,
  `EmailVerificationBanner`. Le lecteur ne pouvait donc pas planter sur une file corrompue,
  contrairement à ce que laissait craindre l'intitulé du bug.

**604 tests**, `typecheck`, `lint` (0 erreur), `build`.

**BUG-20 / BUG-21 / BUG-22** `[x]` (branche `audit/lot-6-effets`, après la fusion de #13) :
- `NotificationBell` dépendait de l'objet `session`, dont la **référence** change à chaque
  rafraîchissement : l'intervalle était détruit, recréé, et une requête partait à chaque fois.
  Dépend désormais de `session?.user?.id`. Intervalle porté de 30 s à 60 s et **suspendu quand
  l'onglet est caché** (`visibilitychange`), avec rattrapage immédiat au retour.
- `settings` : effet basé sur l'identifiant, requête annulée si l'utilisateur change.
- Page notifications : `AbortController` au changement de filtre — sans lui, la réponse lente
  du filtre précédent pouvait arriver après et **écraser la liste affichée**.
- Les annulations ne sont plus journalisées comme des erreurs (`AbortError`).
- Vérifiés sans y toucher : `CommentsList` avait déjà son `AbortController` ;
  `historique/page.tsx` est une **simple redirection de 6 lignes** — mon test exigeait à tort
  une annulation là où il n'y a aucun chargement, corrigé.

**617 tests**, `typecheck`, `lint` (0 erreur, 273 avertissements au lieu de 275), `build`.

**BUG-23 / BUG-24** `[x]` (branche `audit/lot-6-toasts`, après la fusion de #14) :
- **BUG-24** était déjà fait pour l'essentiel : un **seul** système de toasts (37 fichiers via
  `@/lib/toast`, aucune dépendance `react-hot-toast` ni `sonner`), durée réglable par toast,
  `role="alert"` pour les erreurs et `"status"` pour le reste. **Manquait** la région live :
  les toasts sont insérés après le chargement, et sans `aria-live` déclaré à l'avance sur le
  conteneur un lecteur d'écran peut ne pas les annoncer (le rôle d'un élément ajouté après coup
  ne suffit pas toujours). Ajout de `aria-live="polite"` + `aria-atomic` (A11Y-07).
- **BUG-23** : `required` du navigateur bloque un champ vide **mais pas un titre fait uniquement
  d'espaces** — «&nbsp;&nbsp;&nbsp; » le satisfait, et `min(1)` l'acceptait côté serveur. Une
  chanson pouvait donc être créée avec un titre invisible. `.trim()` avant `.min(1)` sur les
  4 schémas concernés, plus une vérification dans le formulaire pour un message immédiat. Le
  slug était déjà protégé par sa regex, qui exclut les espaces.
  Déjà faits et constatés : bouton désactivé pendant l'envoi, et changer d'artiste réinitialise
  l'album (le sélecteur est même désactivé tant qu'aucun artiste n'est choisi).

**627 tests**, `typecheck`, `lint` (0 erreur), `build`.

**ERR-03 / ERR-04 / ERR-05** `[-]` — **Vérifiés, rien à corriger.** Recherche systématique des
`catch` silencieux : sur les 5 du projet, 4 portent un commentaire justifiant le silence
(stockage indisponible, requête annulée) et le dernier — le script anti-flash du layout — a son
repli géré juste après. Les `catch` des composants gèrent tous leur erreur (`setLoadError`,
`handleApiError`, remontée au parent) ; ceux de `lib/` qui renvoient `null` sont des validations
tolérantes par conception (`origin-check`, `safe-storage`, `safeHttpUrl`). `site-settings`
journalise déjà sa panne — constaté dans les logs Vercel lors de la panne Supabase du 21/12.
Le rollback optimiste existe déjà dans `FavoritesProvider` (BUG-18).

**ERR-06** `[x]` — Déjà fait : `audit-log` et `notifications` journalisent leurs échecs.
**ERR-07** — Sans objet : GNews a été retiré du code.

**ERR-09** `[x]` — Un contenu de paroles **syntaxiquement cassé** repartait en « texte brut » :
le JSON s'affichait alors comme une parole, sans aucune trace serveur. `readStoredLyrics`
distingue maintenant deux cas :
- JSON cassé → signalé (`console.warn`) et paroles vides, plutôt que d'afficher du JSON ;
- JSON valide mais de forme inattendue (`[{"foo":1}]`) → le repli texte brut s'applique toujours.
→ Ma première version renvoyait `[]` dans les deux cas et **cassait un test existant** qui
documentait précisément ce comportement historique. La suite complète l'a signalé.
Le texte n'est pas journalisé en entier (volume) : taille et extrait de 40 caractères.

**631 tests**, `typecheck`, `lint` (0 erreur), `build`.

**BUG-19 / ERR-02** `[x]` — La modale « Ajouter à une playlist » lisait `/api/playlists/{id}`
une fois par playlist, **en série** (`for` + `await`) : 10 playlists = 11 allers-retours à
l'ouverture, et autant à l'enregistrement.
- `GET /api/playlists?chanson_id=N` renvoie `contientChanson`, en une requête supplémentaire
  limitée aux playlists de l'utilisateur ; un `chanson_id` invalide est ignoré.
- L'état initial est mémorisé au chargement ; l'enregistrement s'y compare et n'émet plus que
  les écritures nécessaires.
- **Bug trouvé au passage** : l'ancien code déclarait `wasSelected` et `isNowSelected` avec la
  **même** expression — la comparaison ne servait à rien, d'où la requête de vérification par
  playlist.
- ERR-02 : état réinitialisé à chaque ouverture, message + « Réessayer » en cas d'échec (une
  liste vide laissait croire à l'absence de playlist), playlist créée ajoutée localement.
- `any` retirés : 269 avertissements de lint au lieu de 274.

**636 tests**, `typecheck`, `lint` (0 erreur), `build`.

**BUG-13** `[x]` — Presque entièrement déjà fait dans `lib/player/queue.ts`, avec des tests
portant ce nom : retrait d'un titre avant le courant (index décalé), retrait du dernier titre
(index borné), ordre aléatoire réajusté. Les doublons sont impossibles (`addToQueue` refuse un
titre présent, `startTrack` passe par `dedupe`), donc un `queueItemId` n'est pas nécessaire.
Seul reste corrigé : `QueueList` utilisait `${track.id}-${index}` comme clé React. La position
dans la clé change pour tous les titres suivants à chaque retrait, et React les recrée au lieu
de les déplacer. Clé ramenée à `track.id`.

**643 tests**, `typecheck`, `lint` (0 erreur), `build`.

**BUG-15** `[x]` — L'éditeur de paroles synchronisées modifiait les lignes **en place**
(`newLyrics[index].text = …` après une simple copie du tableau) et utilisait `key={index}`.
- La mutation n'atteignait pas les données du parent, qui passe `previewLines.map(...)`, donc
  des copies neuves : défaut **latent**, contraire à la règle d'immutabilité, prêt à fuir dès
  qu'un parent passerait son propre état. « Annuler » rendait donc déjà l'original.
- La clé par position, elle, avait un effet réel : insérer une ligne au milieu décalait la clé
  de toutes les suivantes, et le focus pouvait passer sur la mauvaise ligne.
- `lib/lyrics-editing.ts` (8 tests) : copie éditable sans objet partagé, identifiant stable par
  ligne, mises à jour immuables, identifiants retirés avant l'envoi au serveur.

**BUG-16** `[x]` — Le bouton lecture reposait sur un état local que le lecteur YouTube ne mettait
jamais à jour : il restait sur « Pause » après un arrêt depuis les contrôles de la vidéo ou à la
fin. Il suit maintenant `onPlay` / `onPause` / `onEnded`. La musique du site est mise en pause
quand l'éditeur démarre, sinon les deux jouent ensemble. `LyricsPlayer.tsx` était déjà supprimé ;
un test empêche son retour.

**657 tests**, `typecheck`, `lint` (0 erreur, 268 avertissements), `build`.

#### Lot 6 terminé
Corrigés : BUG-13 (clé de file), BUG-14, BUG-14b/25, BUG-15, BUG-16, BUG-17, BUG-18, BUG-19/ERR-02,
BUG-20, BUG-21, BUG-22, BUG-23, BUG-24, ERR-09. Constatés déjà faits : BUG-10, BUG-11, BUG-12,
BUG-26, ERR-03/04/05, ERR-06 ; ERR-07 sans objet (GNews retiré).

### 2026-12-23 — Migrations en préproduction, incident de sécurité, préparation de la production

**Préproduction (`gbllrhfesooluocchawi`) — migrée.** Accord de Godpeace. Variables chargées depuis
`.env.preprod.local` dans un sous-shell, sans affichage ; cible vérifiée avant toute écriture
(hôte et référence du projet seulement).
- `migrate status` : exactement les 3 migrations du Lot 5 en attente, aucune autre dérive.
- Doublons comptés avant : **0** favori, **0** abonnement → aucune ligne supprimée.
- `migrate deploy` : 3/3. Vérifié **en base** : 2 contraintes uniques, 14 index, 3 index
  trigrammes, `pg_trgm` installée, données intactes (13 favoris, 7 abonnements, 12 chansons),
  recherche fonctionnelle, « Database schema is up to date », `/api/chansons` → 200.
- Le site de préproduction tourne encore sur le déploiement du 21/12 (antérieur aux Lots 5–6) ;
  il fonctionne avec la nouvelle base, un redéploiement depuis `main` reste à faire.

**🚨 Incident de sécurité (CRITIQUE) — hors lot, constaté en préparant la production.**
`apply-migrations.ps1` contenait en clair l'URL complète, **mot de passe compris**, de la base du
projet `erzyxlywfahzjemeovdq` (production). Fichier suivi par git et publié sur le dépôt GitHub
**public** depuis le commit `41a9856` du **5 mai 2026**.
- **Mot de passe réinitialisé par Godpeace le 23/12**, variables de la production mises à jour.
  La fuite est neutralisée ; le mot de passe exposé n'a jamais été utilisé par Claude.
- **Reste à faire (👤)** : contrôler dans Supabase (*Logs* → *Postgres*) qu'aucune connexion
  inconnue n'a eu lieu entre mai et décembre.
- Fichier supprimé. L'historique git n'a pas été réécrit (`push --force` interdit sans accord, et
  inutile maintenant que le mot de passe a changé).
- Recherche d'autres secrets dans les fichiers suivis et l'historique : aucun. `QUICK_START.md`
  (supprimé) ne contenait qu'un exemple `user:…@localhost` ; les correspondances de
  `package-lock.json` sont des empreintes d'intégrité.
- Les commits décrivant la fuite n'ont été poussés **qu'après** la rotation : publier ces détails
  sur un dépôt public avant aurait désigné un mot de passe encore valide.

**Production — NON migrée.** Obstacles restants :
1. Pas encore de `.env.prod.local` (avec le nouveau mot de passe) sur ce poste.
2. **DB-02 non exécuté** : les migrations de mai 2026 y ont été posées à la main, avec une dérive
   connue sur `genres`. Un `migrate deploy` direct rejouerait des migrations déjà présentes et
   pourrait échouer à mi-chemin.
3. **OPS-08** : pas de sauvegarde confirmée, alors que la migration DB-04 supprime des doublons.
→ `docs/MIGRATIONS_PROD.md` décrit la procédure complète.

**DB-11 — défaut corrigé, trouvé grâce à cette préparation.** `prisma migrate diff` (base →
schéma) sur la préproduction proposait de **supprimer** les 3 index trigrammes : créés par du SQL
brut, ils n'étaient pas déclarés dans `schema.prisma`. La prochaine migration générée par
`prisma migrate dev` les aurait effacés. Déclarés avec
`@@index([...(ops: raw("gin_trgm_ops"))], type: Gin, map: ...)` ; la différence est désormais vide
en préproduction et en local, sans nouvelle migration.

**660 tests**, `typecheck`, `lint` (0 erreur), `build`.
