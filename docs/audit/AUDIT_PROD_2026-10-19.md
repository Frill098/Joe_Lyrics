# Audit complet JoeLyrics — Préparation à la mise en production

| | |
|---|---|
| **Projet** | JoeLyrics — plateforme web de paroles musicales |
| **Date de l'audit** | 19 octobre 2026 |
| **Version auditée** | branche `main`, commit `7979b87` (« feat: implémentation audit mobile complet ») |
| **Stack** | Next.js 15.5.15 (App Router) · React 18.3 · TypeScript · Tailwind 3 · Prisma 6 + PostgreSQL (Supabase) · NextAuth v4 · Supabase Storage |
| **Objectif** | Mise en production dans 2 mois (mi-décembre 2026) |
| **Verdict** | **Non prêt pour la production** — complétion réelle estimée à **≈ 55 %** |

---

## 1. Résumé exécutif

### 1.1 En une phrase

Le projet a une **bonne base** (catalogue, paroles synchronisées, admin, design mobile pensé), mais il **ne compile pas** dans son état actuel, il contient **3 failles de sécurité critiques**, plusieurs **parcours utilisateur centraux sont cassés** (inscription, écoutes, commentaires, abonnements) et **toute la couche « production »** (tests, CI, emails, pages légales, pages d'erreur, monitoring) est à construire.

### 1.2 Pourquoi le CHANGELOG se trompe

Le `CHANGELOG.md` annonce « 100 % », « Prêt pour production », « 0 erreur TypeScript », « Server-side middleware blocking » et « JSON-LD 7 types ». **Aucune de ces affirmations n'est vraie dans le code** :

- `tsc` remonte 8 erreurs et le build échoue ;
- le middleware (`proxy.ts`) n'est jamais exécuté par Next 15 ;
- le composant JSON-LD existe mais n'est importé nulle part ;
- aucun test automatisé n'existe.

Le CHANGELOG compte des **écrans qui existent**, pas des **parcours qui fonctionnent**.

### 1.3 Pourcentage de complétion

| Domaine | Poids | Avancement | Contribution |
|---|---:|---:|---:|
| Catalogue public (accueil, artistes, albums, chansons, actus, événements, recherche) | 20 % | 70 % | 14,0 |
| Auth & compte | 15 % | 50 % | 7,5 |
| Espace utilisateur (favoris, playlists, historique, commentaires…) | 15 % | 45 % | 6,8 |
| Administration | 15 % | 75 % | 11,3 |
| Paroles (affichage, sync, upload DOCX, PDF) | 12 % | 85 % | 10,2 |
| Transverse production (tests, CI, emails, légal, 404/500, monitoring) | 10 % | 10 % | 1,0 |
| Lecteur audio/vidéo | 8 % | 60 % | 4,8 |
| SEO | 5 % | 60 % | 3,0 |
| **Total pondéré** | **100 %** | | **≈ 58 %** |

En tenant compte du build cassé et de la page d'accueil qui plante, l'estimation retenue est **≈ 55 %**. Si l'on compte seulement les écrans prévus par le cahier des charges (`.kiro/instruction.md`, phase 1), on monte à **≈ 75 %**, mais une partie de ces écrans ne fonctionne pas encore.

### 1.4 Notes par axe

| Axe | Note | Commentaire |
|---|---:|---|
| Sécurité | **2 / 10** | 3 failles critiques exploitables sans compte |
| Fonctionnel | **5,5 / 10** | Beaucoup d'écrans, plusieurs flux cassés |
| Responsive mobile | **6,5 / 10** | Bonne structure, mais footer masqué, pas de safe-area iOS |
| Responsive tablette (768–1023 px) | **5,5 / 10** | Mélange `md:`/`lg:`, modales sous la nav |
| Responsive desktop | **8 / 10** | Bonne mise en page |
| Cohérence visuelle | **5,5 / 10** | Tokens de thème bien conçus mais contournés |
| Accessibilité (WCAG 2.2 AA) | **3,5 / 10** | Modales non accessibles, contrastes faibles |
| SEO technique | **4,5 / 10** | Bonne base SSR, mais assets, JSON-LD, canonicals absents |
| Base de données / performance | **5 / 10** | Index manquants, pooling mal configuré |
| Préparation production (DevOps) | **1 / 10** | Ni tests, ni CI, ni monitoring |

### 1.5 Faisabilité en 2 mois

**Oui, c'est faisable**, à trois conditions :

1. **geler le périmètre** : pas de fonctionnalités de la phase 2 (transposition d'accords, séparation audio, outils chorales) ;
2. **commencer par la sécurité et les bugs bloquants** (semaines 1–2) ;
3. **réserver la dernière semaine** à la recette sur un environnement de préproduction.

Bonne nouvelle : une grande partie des bugs se corrige en **1 à 5 lignes**. Le gros du travail restant est du travail de fond : emails, pages légales, tests, CI.

### 1.6 Les 10 actions les plus urgentes

| # | Action | Réf. |
|---:|---|---|
| 1 | Réparer le build (parenthèse en trop + `HorizontalScroller`) | BLD-01, BLD-02 |
| 2 | Empêcher la création de comptes admin via l'inscription publique | SEC-01 |
| 3 | Protéger `PATCH /api/parametres/[cle]` | SEC-02 |
| 4 | Fermer l'écriture anonyme sur Supabase Storage | SEC-03 |
| 5 | Remplacer `proxy.ts` par un vrai `middleware.ts` | SEC-04 |
| 6 | Réparer l'inscription, les écoutes, les commentaires, les abonnements | BUG-01 à BUG-05 |
| 7 | Corriger `withAuth` / `withAdmin` (session non transmise) | BUG-06 |
| 8 | Implémenter un vrai « mot de passe oublié » | FCT-01 |
| 9 | Créer pages légales, 404/erreur, `public/` (favicon, OG) | LNK-01, UI-10 |
| 10 | Mettre en place ESLint, CI et les premiers tests | OPS-01 à OPS-03 |

---

## 2. Méthode et limites

### 2.1 Méthode

L'audit a été réalisé par **8 analyses spécialisées en parallèle**, puis consolidé :

| Analyse | Périmètre |
|---|---|
| Sécurité | Routes API, auth, uploads, secrets, dépendances (`npm audit`) |
| Bugs React / TypeScript | Hooks, état, lecteur audio, formulaires, `tsc` |
| UI, responsive, accessibilité | Toutes les pages et composants, WCAG 2.2 AA |
| Inventaire fonctionnel | Chaque fonctionnalité tracée de la page jusqu'à la base |
| Liens et contrats d'API | Liens internes, appels `fetch`, assets, documentation |
| Base de données / performance | Schéma Prisma, migrations, requêtes, cache |
| SEO | Metadata, sitemap, robots, JSON-LD, rendu serveur |
| Gestion d'erreurs | Erreurs avalées, faux succès, logs |

Les constats marqués **✔ vérifié** ont été recontrôlés manuellement dans le code.

### 2.2 Limites

- **Analyse statique uniquement.** Le site n'a pas pu être lancé et parcouru dans un navigateur pendant l'audit. Les bugs listés sont déduits du code : ils sont très probables, mais doivent être confirmés par une session de tests manuels (≈ 15 minutes).
- Tous les fichiers n'ont pas été lus ligne à ligne : certains composants admin ont été vérifiés par recherche ciblée.
- Les numéros de ligne correspondent au commit `7979b87` et peuvent bouger après modification.
- Le contenu réel du fichier `.env` n'a pas été lu (secrets).

### 2.3 Légende des sévérités

| Niveau | Signification | Action |
|---|---|---|
| **[CRITIQUE]** | Faille de sécurité, perte de données, site inutilisable | Bloque la mise en prod |
| **[ÉLEVÉ]** | Bug visible ou problème important | À corriger avant la prod |
| **[MOYEN]** | Qualité, maintenabilité, UX dégradée | À corriger si possible |
| **[FAIBLE]** | Détail, amélioration | Optionnel |

---

## 3. Bloquants : le projet ne compile pas

| Réf. | Sévérité | Problème | Fichier | Correctif |
|---|---|---|---|---|
| BLD-01 | **[CRITIQUE]** | Une parenthèse `)` en trop en fin de `return` : `tsc` et `next build` échouent. ✔ vérifié | `components/modals/AddToPlaylistModal.tsx:435` | Supprimer la ligne 435 |
| BLD-02 | **[CRITIQUE]** | Le dernier commit a réécrit `HorizontalScroller` sans adapter ses 3 utilisateurs. Ils importent `ScrollItem` (qui n'existe plus) et passent `viewAllHref` (prop supprimée). Au runtime, `ScrollItem` vaut `undefined` : **la page d'accueil plante** (« Element type is invalid »). ✔ vérifié | `components/home/FeaturedArtists.tsx`, `PopularSongs.tsx`, `RecentAlbums.tsx` · `components/shared/HorizontalScroller.tsx` | Réexporter un `ScrollItem` et réintroduire `viewAllHref` (lien « Voir tout ») dans `HorizontalScroller` |
| BLD-03 | **[ÉLEVÉ]** | Erreur de type : `Chanson.artiste` est optionnel dans `types/index.ts` mais requis par `ChansonCard` | `components/home/PopularSongs.tsx:17` | Aligner les types |
| BLD-04 | **[MOYEN]** | `@types/react` 19 installé alors que React est en 18.3 : types faux, erreurs ou faux OK possibles | `package.json` | Passer `@types/react` et `@types/react-dom` en `^18.3` |
| BLD-05 | **[MOYEN]** | Aucune configuration ESLint : `npm run lint` ne vérifie rien, les règles `react-hooks` et `jsx-a11y` ne tournent pas (cause directe de plusieurs bugs ci-dessous) | racine | Ajouter `eslint.config.mjs` avec `next/core-web-vitals` |

> **Conséquence :** tant que BLD-01 et BLD-02 ne sont pas corrigés, aucun déploiement n'est possible et la page d'accueil est inutilisable.

---

## 4. Sécurité

**Verdict sécurité : NON prêt pour la production.** Trois failles permettent, **sans aucun compte**, de devenir administrateur, de modifier le site, et d'écrire ou supprimer des fichiers dans le stockage.

### 4.1 Failles critiques

#### SEC-01 — N'importe qui peut se créer un compte administrateur **[CRITIQUE]** ✔ vérifié

- **Fichiers :** `lib/validations.ts:16` (`role: z.enum(['USER','ADMIN'])`) · `app/api/utilisateurs/route.ts:72`
- **Problème :** la route publique d'inscription accepte le champ `role` et l'enregistre tel quel.
- **Exploitation :**
  ```bash
  curl -X POST https://site/api/utilisateurs \
    -H "Content-Type: application/json" \
    -d '{"nom":"x","email":"pirate@x.com","motDePasse":"Aaaa1111!","role":"ADMIN"}'
  ```
  Puis connexion : contrôle total du site (contenus, utilisateurs, paramètres, uploads).
- **Correctif :** retirer `role` du schéma d'inscription et forcer `role: 'user'` côté serveur. La création d'admin passe par un schéma séparé protégé par `withAdmin` (ou par le script `create-admin`).

#### SEC-02 — Paramètres du site modifiables sans être connecté **[CRITIQUE]** ✔ vérifié

- **Fichier :** `app/api/parametres/[cle]/route.ts:36`
- **Problème :** le `PATCH` est commenté « admin only » mais n'a ni `withAdmin` ni vérification de session. Le `GET` public expose aussi tous les paramètres.
- **Exploitation :** `PATCH /api/parametres/<cle>` avec `{"valeur":"..."}` par un visiteur anonyme : défiguration, liens de phishing si un paramètre est affiché.
- **Correctif :** `withAdmin` sur `PATCH` ; liste blanche de clés publiques pour le `GET`.

#### SEC-03 — Stockage Supabase ouvert en écriture et suppression à tous **[CRITIQUE]** ✔ vérifié

- **Fichiers :** `scripts/setup-supabase-policies.sql` (et `-dev.sql`) · `lib/supabase-storage.ts:4-7`
- **Problème :** les règles `INSERT`, `UPDATE` et `DELETE` sont nommées « Authenticated… » mais n'ont **aucune restriction de rôle** : elles s'appliquent aussi au rôle `anon`. Comme NextAuth ne crée pas de session Supabase, même la version « prod » est publique. Les uploads se font depuis le navigateur avec la clé `anon`, qui est publique par nature. La validation de type et de taille n'existe que côté client.
- **Exploitation :** avec l'URL et la clé visibles dans le bundle JavaScript, un attaquant peut téléverser n'importe quoi (HTML, SVG piégés, contenu illégal) sur un domaine `*.supabase.co`, ou **supprimer toutes les pochettes et photos**.
- **Correctif :**
  1. supprimer les règles d'écriture pour `anon` ;
  2. faire passer uploads et suppressions par une route API `withAdmin` qui utilise la `SUPABASE_SERVICE_ROLE_KEY` côté serveur ;
  3. valider type MIME **et** signature binaire (magic bytes) ;
  4. configurer `allowed_mime_types` et `file_size_limit` sur chaque bucket.
- **Point positif :** la `SUPABASE_SERVICE_ROLE_KEY` n'est utilisée dans aucun code applicatif (seulement dans des scripts).

#### SEC-04 — Aucune protection serveur des pages (middleware inactif) **[CRITIQUE]** ✔ vérifié

- **Fichier :** `proxy.ts`
- **Problème :** `proxy.ts` avec une fonction `proxy()` est la convention de **Next.js 16**. Le projet est en **15.5.15**, qui attend `middleware.ts` exportant `middleware()`. Le fichier n'est **jamais exécuté**. De plus, même actif, il protège `/history` (qui n'existe pas) au lieu de `/historique`, et oublie `/bibliotheque` et `/notifications`.
- **Impact :** `/admin`, `/dashboard`, `/settings` et `/playlists` ne sont protégés que par des redirections côté navigateur. La sécurité repose entièrement sur les routes API.
- **Correctif :** renommer en `middleware.ts`, renommer la fonction en `middleware`, corriger la liste des chemins. Ajouter aussi une vérification serveur dans `app/(admin)/layout.tsx`.

### 4.2 Failles élevées

| Réf. | Problème | Fichier | Correctif |
|---|---|---|---|
| SEC-05 | **Usurpation d'identité** : `id_utilisateur` est lu dans le corps de la requête et non dans la session. Un utilisateur peut commenter au nom d'un autre, ou polluer son historique d'écoute. | `app/api/commentaires/route.ts:68-75` · `app/api/ecoutes/route.ts:78-85` | Ignorer `id_utilisateur` envoyé et utiliser `session.user.id` |
| SEC-06 | **Fuite de données personnelles** : `GET /api/ecoutes?utilisateur_id=N` est public et sans plafond de `limit` : on peut extraire l'historique d'écoute de tous les utilisateurs. | `app/api/ecoutes/route.ts:12-64` | Auth obligatoire, filtrer sur l'utilisateur courant (sauf admin), `limit ≤ 100` |
| SEC-07 | **Aucune limitation de débit** (rate limiting) sur la connexion, l'inscription et les écritures : force brute des mots de passe, création massive de comptes, énumération d'emails via le 409 « email déjà existant ». | `lib/auth.ts`, `app/api/utilisateurs/route.ts` | Upstash Ratelimit (ou équivalent) par IP et par email ; message générique à l'inscription |
| SEC-08 | **Aucun header de sécurité** : pas de CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy. Clickjacking possible. | `next.config.js` | Ajouter `headers()` (au minimum `frame-ancestors 'none'`, HSTS, nosniff) |
| SEC-09 | **Dépendances vulnérables** : `npm audit --omit=dev` remonte 36 vulnérabilités (3 critiques, 24 élevées, 9 modérées), notamment `undici`, `ws`, `uuid`. | `package.json` | `npm audit fix`, puis traitement au cas par cas ; vérifier la dernière version patchée de Next 15 |
| SEC-10 | **Mots de passe en dur** : `create-admin.ts` (`Admin123!`), `seed-test-users.ts` (`admin123` / `user123`), et surtout `reset-passwords.ts` qui remet **tous** les comptes sur `Password123`. Les identifiants de test sont aussi écrits en clair dans le `CHANGELOG.md`. | `scripts/` · `CHANGELOG.md` | Mot de passe lu depuis une variable d'environnement, refus d'exécution si `NODE_ENV=production`, supprimer `reset-passwords.ts`, changer les mots de passe des comptes existants |
| SEC-11 | **Statistiques publiques** : `GET /api/stats` n'est pas protégé, il est coûteux (nombreux `count`) et non limité. | `app/api/stats/route.ts:21` | Réserver à l'admin, ou mettre en cache + limiter |

### 4.3 Failles moyennes

| Réf. | Problème | Fichier | Correctif |
|---|---|---|---|
| SEC-12 | Rôle figé dans le jeton JWT pendant 30 jours : un admin rétrogradé ou supprimé garde ses droits jusqu'à expiration. | `lib/auth.ts:46-69, 97` | Relire le rôle en base dans `requireAdmin`, ou raccourcir `maxAge` |
| SEC-13 | Changement d'email sans confirmation ni mot de passe : facilite la prise de contrôle d'un compte volé. | `app/api/utilisateurs/[id]/route.ts:110-114` | Exiger `currentPassword` + email de confirmation |
| SEC-14 | Listes sans plafond : `?limit=1000000` accepté sur albums, artistes, articles, événements, commentaires, écoutes, utilisateurs. | `lib/validations.ts` (lignes 71, 93, 115, 135, 157, 214) | Schéma commun `limit: z.coerce.number().int().min(1).max(100).default(20)` |
| SEC-15 | Validation Zod absente ou partielle : corps de `PATCH playlists/[id]`, `ids` des notifications, branche JSON de l'upload de paroles (aucune limite de taille), `valeur` des paramètres. | divers | Schémas Zod bornés partout |
| SEC-16 | Upload DOCX validé uniquement par extension : pas de vérification de signature ZIP, risque de « zip bomb » décompressée par mammoth. | `app/api/lyrics/upload/route.ts:128-147` | Vérifier `PK\x03\x04`, borner le texte extrait |
| SEC-17 | Messages d'erreur internes renvoyés au navigateur (`error.message` de Prisma ou des librairies). | `app/api/lyrics/upload/route.ts:73, 224` · `app/api/lyrics/download/[chansonId]/route.ts:142-146` | Message générique côté client, détail dans les logs serveur |
| SEC-18 | Politique de mot de passe incohérente : l'inscription exige majuscule, chiffre et caractère spécial, le changement de mot de passe seulement 8 caractères. bcrypt à 10 tours. | `lib/validations.ts:28` · `lib/password.ts:5` | Même règle partout, passer à 12 tours |
| SEC-19 | Pas de protection CSRF explicite sur les routes API JSON (seul le `SameSite=Lax` par défaut de NextAuth protège). | `app/api/**` | Vérifier l'en-tête `Origin` sur les mutations |

### 4.4 Failles faibles

- **SEC-20** — `components/seo/StructuredData.tsx:8` : `JSON.stringify` injecté sans échapper `<`. Sans effet aujourd'hui (composant inutilisé), mais deviendra une XSS dès qu'il sera branché sur des titres saisis. Correctif : `.replace(/</g, '\\u003c')`.
- **SEC-21** — `next.config.js` : `remotePatterns` autorise `http://localhost` et **tous** les projets `**.supabase.co`. Restreindre au sous-domaine du projet.
- **SEC-22** — `lib/auth.ts` : l'email n'est pas normalisé (casse) à la connexion.

### 4.5 Ce qui est correct

- Pas de requête SQL brute (`$queryRaw`) : Prisma paramètre tout.
- Le mot de passe n'est jamais renvoyé dans les réponses API.
- Les playlists, commentaires (modification/suppression), notifications, favoris et abonnements vérifient bien le propriétaire (pas d'IDOR).
- Les routes CRUD admin sont protégées par `withAdmin`.
- `.env` est bien ignoré par git.

---

## 5. Inventaire fonctionnel

Légende : **✅ complet** · **🟡 partiel** · **🔴 cassé, absent ou factice**

### 5.1 Authentification et compte

| Fonctionnalité | Statut | Détail |
|---|---|---|
| Inscription | 🔴 | Le formulaire envoie des champs que l'API refuse : **erreur 400 systématique** (BUG-01). Et l'API accepte `role: ADMIN` (SEC-01). |
| Connexion | ✅ | Credentials + bcrypt + JWT 30 jours. Pas de limitation de débit. |
| Déconnexion | ✅ | |
| Mot de passe oublié | 🔴 factice | `setTimeout` de 1,5 s puis « Email envoyé ! » sans rien envoyer. Aucune librairie d'email, aucun jeton en base, aucune page de réinitialisation (FCT-01). |
| Vérification d'email | 🔴 absent | Pas de champ en base, pas de route. |
| Rôles admin / user | 🟡 | API admin protégées, mais pages non protégées côté serveur (SEC-04). |
| Modifier le profil | ✅ | Le changement d'email ne demande pas de confirmation. |
| Changer le mot de passe | ✅ | Vérifie l'ancien mot de passe ; règle de complexité plus faible qu'à l'inscription. |
| Photo de profil | ✅ | Via Supabase (voir SEC-03). |
| Supprimer son compte | ✅ | |
| Préférences (notifications email, lecture auto, paroles) | 🔴 factice | Stockées dans le navigateur seulement, lues par aucun code. |

### 5.2 Catalogue public

| Fonctionnalité | Statut | Détail |
|---|---|---|
| Accueil | 🔴 | Plante (BLD-02). Même réparé : « Chansons populaires » ne s'affiche jamais (BUG-07), et « populaires » est trié par titre, pas par écoutes. |
| Liste des artistes | 🟡 | Recherche et filtre par genre côté client, **pas de pagination** (pourtant demandée dans le cahier des charges). |
| Détail artiste | ✅ | Liens sociaux, albums, chansons. |
| Liste des albums | 🟡 | Pas de pagination. |
| Détail album | 🟡 | Le bouton favori est **factice** (TODO, change juste un état local avec un toast de succès). |
| Liste des chansons | 🟡 | `limit=100` en dur : au-delà de 100 chansons, le reste est invisible. Pas de tri ni filtre dans l'interface, alors que l'API les supporte. |
| Détail chanson | ✅ | Lecteur, paroles, téléchargement, favori, ajout à une playlist. Commentaires cassés (BUG-03). |
| Actualités | ✅ | Articles internes + GNews (si `NEWS_API_KEY`). |
| Événements | 🟡 | Liste OK. Le détail contient un `onClick` dans un composant serveur, ce qui fait planter `/evenements/[id]` (BUG-08). Export iCal non échappé. |
| Recherche | ✅ | Recherche simple (`contains`) sans index plein-texte. |

### 5.3 Paroles

| Fonctionnalité | Statut | Détail |
|---|---|---|
| Affichage + synchronisation LRC/JSON | ✅ | Aucun test sur le parseur. |
| Upload DOCX / TXT / LRC (admin) | ✅ | Voir SEC-16 ; 20 `console.log` à nettoyer. |
| Éditeur de synchronisation (admin) | 🟡 | Fonctionne, mais modifie l'état directement (BUG-15) et le bouton lecture se désynchronise. |
| Téléchargement LRC / TXT / PDF | ✅ | Deux générateurs PDF en doublon (`lib/pdf-generator.ts` **et** `.tsx`) : le code exécuté est ambigu. À tester sur Vercel (rendu PDF en serverless). |
| Droits d'auteur | 🔴 | Aucune licence ni mention (voir section 13). |

### 5.4 Lecteur audio / vidéo

| Fonctionnalité | Statut | Détail |
|---|---|---|
| Lecteur global YouTube | ✅ | Gestion des vidéos géobloquées. |
| File d'attente | 🟡 | Bugs d'index, doublons, shuffle sans fin (BUG-10 à BUG-13). |
| Comptage des écoutes | 🔴 | **Aucune écoute n'est enregistrée** (BUG-02). |
| Continuité entre les pages | 🟡 | Plusieurs liens utilisent `window.location.href` : rechargement complet, **la musique s'arrête** (BUG-17). |

### 5.5 Espace utilisateur

| Fonctionnalité | Statut | Détail |
|---|---|---|
| Ajouter un favori (chanson, artiste) | ✅ | Favoris d'albums non gérés. |
| Retirer un favori depuis la Bibliothèque | 🔴 | Erreur 500 silencieuse (BUG-05). |
| Playlists (créer, modifier, supprimer, ajouter des chansons) | ✅ | Playlists publiques prévues en base mais non utilisées. |
| Historique d'écoute | 🔴 | Vide (BUG-02) ; « vider l'historique » en erreur 500 (BUG-06). |
| Bibliothèque | 🟡 | Affichage OK ; le paramètre `?tab=` est ignoré ; chargement infini si l'API échoue. |
| Dashboard | 🟡 | « Récemment écoutés » vide ; favoris affichés sans titre, avec liens vers `/chansons/undefined` (BUG-09). |
| Notifications | ✅ | Générées pour nouvel album, chanson, événement. Jamais pour les commentaires. Pas de nettoyage automatique ni d'email. |
| Abonnement aux artistes | 🔴 | Erreur 400 systématique (BUG-04). |
| Commentaires (lire) | 🔴 | Affiche les commentaires de **toutes** les chansons (BUG-03). |
| Commentaires (écrire) | 🔴 | Erreur 400 systématique (BUG-03). Les réponses (`id_parent`) n'existent pas en base. |
| Commentaires (modifier, supprimer) | ✅ | Pas d'onglet de modération dans l'admin. |
| Recommandations | 🟡 | Algorithme correct, mais nourri par les écoutes (cassées). |

### 5.6 Administration

| Fonctionnalité | Statut | Détail |
|---|---|---|
| CRUD artistes | 🟡 | La création renvoie une erreur 500 **alors que l'artiste est bien créé** (BUG-06). |
| CRUD albums, chansons, articles, événements | ✅ | Validation des formulaires faible, double soumission possible. |
| Gestion des utilisateurs | ✅ | Pas de suspension / bannissement. |
| Gestion des paroles | ✅ | |
| Historique des modifications (audit log) | ✅ | 6 entités journalisées. |
| Dashboard admin | 🔴 factice en partie | « +12 / +15 / +45 / +10 depuis la semaine dernière » **écrits en dur**. « Paroles synchronisées » affiche le total des chansons. Les compteurs comptent une page, pas le total. |
| Statistiques | 🟡 | Graphiques d'écoutes vides (BUG-02). |
| Paramètres du site | 🔴 factice | Sauvegardés en base, mais **lus par aucune page publique** : mode maintenance, nom du site, couleur sans effet. |

### 5.7 Fonctionnalités transverses

| Élément | Statut |
|---|---|
| Tests automatisés | 🔴 aucun (aucun fichier `*.test.*`, aucune dépendance de test) |
| Intégration continue (CI) | 🔴 aucune (pas de `.github/`) |
| Emails transactionnels | 🔴 aucun |
| Logs / monitoring | 🔴 absent — seulement `console.*` (181 appels) |
| Pages 404 / erreur / chargement | 🔴 aucune |
| Pages légales, contact, à propos | 🔴 aucune (liens du footer en 404) |
| RGPD / bandeau cookies | 🔴 absent |
| Migrations Prisma | 🟡 présentes, mais appliquées à la main (voir DB-02) |

---

## 6. Bugs fonctionnels détaillés

### 6.1 Contrats navigateur ↔ API cassés

C'est la **cause principale** des parcours cassés : le navigateur et l'API ne s'accordent pas sur les noms ou les types des champs.

| Réf. | Sévérité | Parcours | Cause | Fichiers |
|---|---|---|---|---|
| BUG-01 | **[CRITIQUE]** | **Inscription impossible** (400) ✔ vérifié | Le formulaire envoie `mot_de_passe` et `role: 'user'` ; l'API attend `motDePasse` et `'USER'`/`'ADMIN'` | `app/auth/register/page.tsx:39-49` · `lib/validations.ts:7-19` |
| BUG-02 | **[CRITIQUE]** | **Aucune écoute enregistrée** | `id_utilisateur` envoyé en texte, le schéma attend un nombre ; l'erreur 400 est avalée par `.catch(() => {})`. Conséquence en cascade : historique, récents, stats, recommandations, « populaires » vides. En plus, `playAlbum`, `nextTrack` et la fin de piste n'enregistrent jamais d'écoute. | `components/providers/MusicPlayerProvider.tsx:96-107` · `lib/validations.ts:204-207` |
| BUG-03 | **[CRITIQUE]** | **Commentaires** : écriture impossible, lecture fausse ✔ vérifié | Le formulaire n'envoie pas `id_utilisateur` (exigé) → 400. La liste envoie `?id_chanson=`, l'API lit `chanson_id` → filtre ignoré, tous les commentaires du site s'affichent. Le tri `sort` n'existe pas côté API. | `components/comments/CommentForm.tsx:47-55` · `CommentsList.tsx:26` · `lib/validations.ts:146, 155` |
| BUG-04 | **[ÉLEVÉ]** | **S'abonner à un artiste** impossible (400) | Le client envoie seulement `{id_artiste}`, le schéma exige aussi `id_utilisateur` | `components/artistes/SubscribeButton.tsx:52-55, 81-84` · `lib/validations.ts:185` |
| BUG-05 | **[ÉLEVÉ]** | **Retirer un favori** depuis la Bibliothèque (500 silencieux) | Paramètres envoyés dans l'URL, l'API lit un corps JSON | `app/(public)/bibliotheque/page.tsx:50-62` · `app/api/favoris/route.ts:135` |
| BUG-06 | **[ÉLEVÉ]** | **Créer un artiste** (500 alors que l'artiste est créé) et **vider l'historique** (500) ✔ vérifié | `withAdmin` / `withAuth` passent le **contexte de route** en 2ᵉ argument, mais ces deux routes le lisent comme la **session** → `session.user` est `undefined` | `lib/auth-middleware.ts:75, 98` · `app/api/artistes/route.ts:54, 83` · `app/api/ecoutes/route.ts:108-115` |
| BUG-07 | **[ÉLEVÉ]** | **« Chansons populaires »** jamais affichées sur l'accueil ✔ vérifié | La page lit `data` (objet) au lieu de `data.chansons` (tableau) | `app/(public)/page.tsx:35` |
| BUG-08 | **[ÉLEVÉ]** | **Page détail événement** en erreur | `onClick` (bouton « Partager ») dans un composant serveur | `app/(public)/evenements/[id]/page.tsx:209` |
| BUG-09 | **[ÉLEVÉ]** | **Dashboard** : favoris sans titre, liens vers `/chansons/undefined` | Lit `favori.chanson?.titre` alors que l'API renvoie des favoris bruts (`id_cible`, `type_cible`) | `app/(public)/dashboard/page.tsx:340-395` |
| BUG-09b | **[ÉLEVÉ]** | Bouton favori conditionnel inopérant (400) | Envoie `{chansonId}` au lieu de `{type_favori, id_element}` | `components/shared/ConditionalFavoriteButton.tsx:31` |
| BUG-09c | **[ÉLEVÉ]** | **Les vrais messages d'erreur ne s'affichent jamais** (« Slug déjà utilisé », 403…) : l'utilisateur voit un message générique | L'API renvoie `{error}`, une vingtaine de composants lisent `data.message` | Tous les `*FormModal`, onglets admin, `SubscribeButton`, `CommentForm`, `register`, `settings` |

### 6.2 Lecteur audio

| Réf. | Sévérité | Symptôme | Fichier |
|---|---|---|---|
| BUG-10 | **[ÉLEVÉ]** | Lancer une chanson seule ne la met pas dans la file : « Suivant » joue une piste de l'ancienne file, et au rechargement une autre piste revient | `MusicPlayerProvider.tsx:75-92` |
| BUG-11 | **[ÉLEVÉ]** | Un titre seul en « répéter tout » (ou le shuffle qui retombe sur le même titre) reste bloqué en fin de piste | `MusicPlayerProvider.tsx:105-117` |
| BUG-12 | **[ÉLEVÉ]** | Le shuffle ne s'arrête jamais et répète des titres | `MusicPlayerProvider.tsx:108` |
| BUG-13 | **[MOYEN]** | Retirer un titre avant le titre courant fait sauter un titre ; doublons acceptés dans la file (clés React en double) | `MusicPlayerProvider.tsx:157-163` |
| BUG-14 | **[MOYEN]** | Toute l'application se re-rend toutes les 500 ms pendant la lecture (contexte non mémoïsé) | `MusicPlayerProvider.tsx:178` |
| BUG-14b | **[MOYEN]** | Restauration depuis le stockage du navigateur sans validation : un JSON corrompu peut faire planter le lecteur | `MusicPlayerProvider.tsx:62-71` |

### 6.3 État et chargement de données

| Réf. | Sévérité | Symptôme | Fichier |
|---|---|---|---|
| BUG-15 | **[ÉLEVÉ]** | L'éditeur de synchronisation modifie directement l'état partagé : « Annuler » ne restaure pas l'original ; le focus saute (clés par index) | `components/admin/LyricsSyncEditor.tsx:83-95, 339` |
| BUG-16 | **[ÉLEVÉ]** | Bouton lecture désynchronisé dans l'éditeur et `LyricsPlayer` ; l'éditeur et le lecteur global peuvent jouer en même temps | `LyricsSyncEditor.tsx:195-215` |
| BUG-17 | **[MOYEN]** | Cliquer sur un artiste depuis une carte **coupe la musique** (rechargement complet via `window.location.href`) | `albums/page.tsx:155`, `chansons/page.tsx:161, 178`, `ChansonCard.tsx:69, 132, 171`, `settings/page.tsx:554` |
| BUG-18 | **[MOYEN]** | Le cœur « favori » du lecteur et celui de la page ne se synchronisent pas ; chaque carte refait une requête de tous les favoris | `GlobalMusicBar.tsx:34-90`, `FavoriteButton.tsx:34` |
| BUG-19 | **[MOYEN]** | Modale « Ajouter à une playlist » : une requête par playlist (lent), coches d'une autre chanson visibles brièvement, contenu rendu deux fois dans la page | `AddToPlaylistModal.tsx:55-92, 175-200, 395-410` |
| BUG-20 | **[MOYEN]** | Notifications : interrogation du serveur toutes les 30 s même onglet caché, intervalle recréé à chaque rafraîchissement de session | `NotificationBell.tsx:27-31` |
| BUG-21 | **[MOYEN]** | Requêtes relancées au moindre focus de fenêtre (dépendance sur l'objet `session` au lieu de son id) ; une requête par bouton d'abonnement | `SubscribeButton.tsx:20, 30`, `AddToPlaylistModal.tsx:48`, `FavoriteButton.tsx:25` |
| BUG-22 | **[MOYEN]** | Réponses dans le désordre lors de changements rapides de tri ou de filtre | `CommentsList.tsx`, `notifications/page.tsx`, `HistoriqueModal.tsx`, `HistoriqueTab.tsx` |
| BUG-23 | **[MOYEN]** | Formulaires admin : double soumission possible avec Entrée ; changer d'artiste ne réinitialise pas l'album ; titre ou slug vide acceptés | `components/modals/*FormModal.tsx`, `ChansonFormModal.tsx:48-58` |
| BUG-24 | **[MOYEN]** | Toasts : chaque nouveau toast prolonge les autres ; trois systèmes de toast coexistent et `react-hot-toast` n'est pas utilisé | `lib/toast.ts`, `components/ui/Toast*.tsx` |
| BUG-25 | **[FAIBLE]** | `settings` plante si le stockage du navigateur contient un JSON invalide | `settings/page.tsx:106-108` |
| BUG-26 | **[FAIBLE]** | Partage : erreur non gérée si l'utilisateur annule ou si le presse-papiers est refusé | `ChansonDetailClient.tsx:86-96` (idem album, artiste) |

### 6.4 Code mort et doublons

| Élément | Constat |
|---|---|
| `lib/pdf-generator.ts` **et** `lib/pdf-generator.tsx` | Deux implémentations différentes ; l'import `@/lib/pdf-generator` résout l'une ou l'autre selon l'ordre des extensions |
| `components/shared/LyricsPlayer.tsx` | ≈ 250 lignes, importé nulle part |
| `components/shared/ConditionalFavoriteButton.tsx` | Doublon (bugué) de `FavoriteButton` |
| `components/home/KeyFeatures.tsx`, `HeroSection.tsx`, `MusicSection.tsx`, `NewsSection.tsx`, `LoginPrompt.tsx` | Importés nulle part |
| `components/seo/StructuredData.tsx`, `lib/structured-data.ts` | Jamais branchés |
| `react-hot-toast` | Dépendance installée, jamais importée |

---

## 7. Liens cassés

### 7.1 Pages inexistantes (404)

| Source | Cible | Problème |
|---|---|---|
| `components/layout/public/PublicFooter.tsx:55` | `/about` | 404 |
| `PublicFooter.tsx:60` · `app/auth/login/page.tsx:222` · `app/auth/register/page.tsx:203` | `/terms` | 404 |
| `PublicFooter.tsx:65` · `login/page.tsx:224` · `register/page.tsx:208` | `/privacy` | 404 |
| `PublicFooter.tsx:77` | `/faq` | 404 |
| `PublicFooter.tsx:82` | `/contact` | 404 |
| `PublicFooter.tsx:90, 95, 100` | `#` | Icônes Facebook, Instagram, YouTube sans URL ni `aria-label` |
| `app/(public)/actualites/page.tsx:121` | `article.url ?? '#'` | Article externe sans URL : lien vers `#` |

### 7.2 Redirections et paramètres qui ne fonctionnent pas

| Source | Cible | Problème |
|---|---|---|
| `dashboard/page.tsx:278` | `/historique` | La page redirige aussitôt vers `/dashboard` : le lien ramène là d'où l'on vient |
| `dashboard/page.tsx:324, 367` · `favorites/page.tsx:4` | `/bibliotheque?tab=chansons` | `?tab=` jamais lu : on arrive toujours sur l'onglet Playlists |
| `playlists/page.tsx:48` · `playlists/[id]/page.tsx:64` | `/auth/login?redirect=/playlists` | La page de login lit `callbackUrl`, pas `redirect` : après connexion, on atterrit sur `/dashboard` |
| `proxy.ts` | `/history` | Chemin inexistant (la page est `/historique`) |
| `app/(public)/actualites/[slug]/page.tsx:8` | `${NEXTAUTH_URL}/api/...` | Pas de valeur par défaut : `undefined/api/...` si la variable manque |

### 7.3 Fichiers statiques manquants

Il n'existe **aucun dossier `public/`**, et `app/` ne contient ni favicon, ni icône, ni manifest.

| Référence | Fichier | Impact |
|---|---|---|
| `app/layout.tsx:55, 66` | `/og-image.png` | Aperçus de partage (Facebook, WhatsApp, X…) cassés |
| `lib/structured-data.ts:134, 151` | `/logo.png` | Logo des données structurées absent |
| (implicite) | `/favicon.ico` | Pas d'icône d'onglet, pas d'icône dans Google |

### 7.4 Sitemap

| Problème | Fichier |
|---|---|
| `/playlists` (page privée) et `/search` (contenu de requête) présents dans le sitemap | `app/sitemap.ts:44` |
| `/evenements` et toutes les pages `/evenements/[id]` absentes | `app/sitemap.ts` |
| `lastModified: new Date()` partout (date sans signification pour Google) | `app/sitemap.ts` |

### 7.5 Documentation

Le dossier `docs/` était vide et le `README.md` (encodé en **UTF-16**, illisible dans la plupart des outils et sur GitHub) renvoie vers **13 fichiers inexistants** : `QUICK_SETUP.md`, `FINAL_STEPS.md`, `SETUP_STATUS.md`, `SETUP_GUIDE.md`, `INDEX_DOCUMENTATION.md`, `CONFIGURATION_CHECKLIST.md`, `QUICK_START.md`, `MIGRATIONS_GUIDE.md`, `STORAGE_BUCKETS.md`, `ARCHITECTURE.md`, `BACKEND_README.md`, `BACKEND_SUMMARY.md`, `NEXT_STEPS.md`.

---

## 8. Interfaces, responsive et cohérence visuelle

### 8.1 Superpositions (z-index) et éléments masqués

| Réf. | Sévérité | Problème | Fichier | Correctif |
|---|---|---|---|---|
| UI-01 | **[ÉLEVÉ]** | **Les modales passent sous la barre de navigation mobile** : modales en `z-50`, bottom nav en `z-[60]`, mini-lecteur en `z-[55]`. Sur mobile et tablette, les boutons « Annuler / Enregistrer » sont masqués et la nav reste cliquable par-dessus le fond. | `MobileBottomNav.tsx:18`, `GlobalMusicBar.tsx:165`, tous les `*FormModal`, `ConfirmDialog`, `FavoriteModal`, `AddToPlaylistModal` | Échelle unique : player 55, nav 60, modale 80, toast 90 |
| UI-02 | **[MOYEN]** | La pilule du lecteur desktop est en `z-[9998]`, au-dessus de toutes les modales | `GlobalMusicBar.tsx:367` | Même échelle |
| UI-03 | **[ÉLEVÉ]** | **Le bas du footer est caché** sous la bottom nav (et sous le mini-lecteur pendant la lecture) : le padding est sur `<main>`, alors que le footer est en dehors | `PublicMain.tsx:7-13`, `app/(public)/layout.tsx:20-21` | Padding sur un conteneur englobant main + footer |
| UI-04 | **[MOYEN]** | Sur desktop, la pilule du lecteur recouvre le bas du contenu (`lg:pb-0`) | `PublicMain.tsx` | `lg:pb-24` quand un titre est en cours |

### 8.2 Mobile iOS et hauteur d'écran

| Réf. | Sévérité | Problème | Correctif |
|---|---|---|---|
| UI-05 | **[ÉLEVÉ]** | **Aucune gestion de la zone sécurisée iPhone** (`env(safe-area-inset-*)`) : la nav, le mini-lecteur et les bottom sheets sont collés à la barre d'accueil. La classe `pt-safe` utilisée dans `GlobalMusicBar.tsx:225` n'existe pas. | `export const viewport = { viewportFit: 'cover' }` + utilitaires `pb-safe` / `pt-safe` |
| UI-06 | **[MOYEN]** | Les modales utilisent `max-h-[90vh]` / `[80vh]` : sur Safari mobile, la barre d'adresse est comptée et les boutons du bas sont coupés (≈ 12 fichiers). `min-h-screen` partout. | `dvh` à la place de `vh` |
| UI-07 | **[MOYEN]** | Les modales ne bloquent pas le défilement de la page derrière (seul `BottomSheet` le fait) ; deux modales ouvertes se « débloquent » mutuellement | Hook commun `useLockBodyScroll` |
| UI-08 | **[MOYEN]** | Le menu mobile déplié n'a pas de hauteur maximale : en paysage, « Paramètres » et « Déconnexion » sont inaccessibles | `PublicHeader.tsx:192-193` → `max-h-[calc(100dvh-4rem)] overflow-y-auto` |

### 8.3 Points de rupture (breakpoints) et tablette

Le commit `a71cc7c` devait aligner tous les breakpoints sur `lg:` (1024 px). **Ce n'est pas fait partout** : il reste 92 occurrences de `md:` dans 39 fichiers de `app/(public)`.

| Réf. | Sévérité | Problème | Fichier |
|---|---|---|---|
| UI-09 | **[MOYEN]** | Entre 768 et 1023 px, la nav mobile et le mini-lecteur sont affichés **en même temps** que des modales et popovers de type desktop (`md:`) | `BottomSheet.tsx:40, 47`, `AddToPlaylistModal.tsx:396, 408`, `NotificationBell.tsx:221, 237`, `HorizontalScroller.tsx:72, 91` |
| UI-09b | **[ÉLEVÉ]** | Le tableau admin des événements est **rogné** (colonne d'actions invisible) : pas de `overflow-x-auto` | `components/admin/EvenementsTab.tsx:194-195` |
| UI-09c | **[MOYEN]** | Header admin en `md:`, barre latérale admin en `lg:` : deux navigations à la fois sur tablette | `AdminHeader.tsx:57, 82, 149, 163` |
| UI-09d | **[MOYEN]** | `xs:inline` / `xs:hidden` utilisés alors que `xs` n'est pas défini dans Tailwind : les libellés d'onglets de la Bibliothèque s'affichent mal | `bibliotheque/page.tsx:133-134` |
| UI-09e | **[MOYEN]** | Double padding bas (`pb-32` en plus de celui de `PublicMain`) : grand vide sur desktop | `bibliotheque/page.tsx:82` |

### 8.4 Débordements sur petit écran

| Problème | Fichier | Correctif |
|---|---|---|
| Toast `min-w-[300px]` déborde sur un écran de 320 px | `components/ui/Toast.tsx:37` | `w-[calc(100vw-2rem)] sm:min-w-[300px]` |
| Panneau de notifications `w-96` peut sortir de l'écran à 768 px | `NotificationBell.tsx:223` | `w-[min(24rem,calc(100vw-1rem))]` |
| Résultats de recherche peuvent dépasser le bord droit | `GlobalSearch.tsx:103, 125` | `max-w-[calc(100vw-2rem)]` |
| Zone de paroles avec défilement imbriqué sur mobile | `ChansonDetailClient.tsx:375` | `max-h-[50dvh] lg:max-h-[600px]` |

### 8.5 « Interfaces bizarres » : mode sombre et couleurs en dur

| Réf. | Sévérité | Problème | Fichier |
|---|---|---|---|
| UI-11 | **[ÉLEVÉ]** | **Texte quasi invisible en mode sombre** : `text-gray-900` sur fond sombre dans la modale de suppression (utilisée par les commentaires et l'admin) | `components/modals/DeleteConfirmModal.tsx:38, 49` |
| UI-12 | **[ÉLEVÉ]** | **Recherche globale illisible en mode sombre** : fond blanc en dur + texte blanc hérité ; survol `bg-teal-50` avec texte blanc | `components/search/GlobalSearch.tsx:106, 116, 141` |
| UI-13 | **[MOYEN]** | Header et footer admin toujours noirs, menu déroulant toujours blanc : ne suivent pas le thème | `AdminHeader.tsx:39, 108-129`, `AdminFooter.tsx:5` |
| UI-14 | **[MOYEN]** | Bloc blanc dans l'admin sombre (9 couleurs en dur) | `components/admin/LyricsUploader.tsx` |
| UI-15 | **[MOYEN]** | Boutons favori gris foncé sur fond clair ; contraste insuffisant | `FavoriteButton.tsx:66, 82, 88`, `ConditionalFavoriteButton.tsx:64, 74`, `SubscribeButton.tsx:111` |
| UI-16 | **[MOYEN]** | Pages de connexion et d'inscription : carte toujours blanche (≈ 57 couleurs en dur), quel que soit le thème | `app/auth/login`, `register`, `forgot-password` |
| UI-17 | **[MOYEN]** | **Page « mot de passe oublié » en bleu/violet** alors que tout le site est turquoise : rupture de marque | `app/auth/forgot-password/page.tsx:34` |

### 8.6 Cohérence visuelle entre les pages

- **Deux systèmes de styles mélangés** : tokens `theme-*` d'un côté, Tailwind brut (`bg-gray-*`, `bg-white`, `bg-blue-*`) de l'autre. Le fond de page est répété en `style={{…}}` sur ≈ 30 pages, alors que `body` est déjà thémé.
- **Au moins 4 variantes de bouton principal** : dégradé turquoise copié-collé en `style` dans plusieurs fichiers, `components/ui/Button.tsx` (shadcn), `bg-white text-blue-900`, `border-blue-600`. → Une classe `.btn-primary` unique.
- **Espacements incohérents** : certaines pages ont `py-12` en haut, d'autres rien ; grilles en `gap-3`, `gap-4`, `gap-6` ou `gap-8` sans logique.
- **Modales différentes sur mobile** : « Ajouter à une playlist » s'ouvre en panneau glissant (bottom sheet), les autres modales restent centrées.
- **Défilement horizontal** : `<style jsx global>` injecté à chaque instance de `HorizontalScroller` → à déplacer dans `globals.css`.

### 8.7 États vides, chargement et erreurs

| Réf. | Sévérité | Problème |
|---|---|---|
| UI-10 | **[ÉLEVÉ]** | **Aucune page `not-found.tsx`, `error.tsx`, `global-error.tsx` ni `loading.tsx`.** Toute erreur affiche l'écran Next.js par défaut, en anglais et hors thème. Les 404 du footer aussi. |
| UI-18 | **[ÉLEVÉ]** | L'accueil affiche un site **vide sans message** si l'API échoue, et cet état vide peut rester en cache **1 heure** (`revalidate: 3600`). |
| UI-19 | **[MOYEN]** | Une erreur 500 sur une page détail est présentée comme « non trouvé » (404). |
| UI-20 | **[MOYEN]** | Le dashboard admin affiche des stats à 0 si une requête échoue (pas de vérification `res.ok`). |

### 8.8 Points positifs

- La structure mobile est bien pensée : bottom nav, bottom sheet, cartes admin en mobile, mini-lecteur.
- Nav mobile, header, lecteur et `PublicMain` basculent tous à 1024 px : pas de zone sans navigation.
- Aucun emoji ni texte « lorem » restant ; peu de textes en anglais.
- Pages détail (chanson, album, artiste) bien construites.

---

## 9. Accessibilité (WCAG 2.2 niveau AA)

| Réf. | Sévérité | Problème | Fichier / correctif |
|---|---|---|---|
| A11Y-01 | **[ÉLEVÉ]** | **Modales non accessibles** : aucun `role="dialog"`, `aria-modal`, `aria-labelledby` dans tout le projet ; pas de piège de focus ; **Échap** ne ferme que `HistoriqueModal` ; le fond du bottom sheet est un `<div>` non focusable. Le lecteur plein écran mobile non plus. | Composant `Modal` commun basé sur Radix Dialog (shadcn déjà présent) ou `<dialog>` natif |
| A11Y-02 | **[ÉLEVÉ]** | **Boutons-icônes sans nom** : seulement 10 `aria-label` dans tout le projet. Manquants : lecteur (lecture, suivant, précédent, shuffle, repeat, muet, file, fermer), menu hamburger, menu utilisateur, cloche, bouton effacer de la recherche, croix de fermeture, icônes sociales. Les attributs `title` ne suffisent pas. | `GlobalMusicBar.tsx`, `PublicHeader.tsx`, `NotificationBell.tsx`, `GlobalSearch.tsx`, `AddToPlaylistModal.tsx`, `PublicFooter.tsx` |
| A11Y-03 | **[ÉLEVÉ]** | **Contrastes insuffisants** : `--text-muted` / `.theme-text-faint` ≈ 2,5:1 en clair et ≈ 2,9:1 en sombre (minimum 4,5:1) ; placeholders trop pâles ; anneau de focus turquoise ≈ 1,6:1 sur blanc (minimum 3:1) ; texte blanc sur le dégradé turquoise des boutons ≈ 1,7–3,7:1. | `app/globals.css:40, 166, 175, 263` → focus `#0D9488`, texte foncé sur turquoise clair |
| A11Y-04 | **[ÉLEVÉ]** | Menu utilisateur et menu mobile : pas de `aria-expanded`, `aria-haspopup`, ni gestion clavier | `PublicHeader.tsx:106-167, 182-187` |
| A11Y-05 | **[ÉLEVÉ]** | Formulaire des paramètres : `<label>` non associés aux champs (pas de `htmlFor` / `id`) | `app/(public)/settings/page.tsx:302-482` |
| A11Y-06 | **[MOYEN]** | Onglet actif signalé seulement par la couleur (pas de `aria-current="page"`) ; `<nav>` sans nom | `MobileBottomNav.tsx:23-32` |
| A11Y-07 | **[MOYEN]** | Aucune région annoncée (`aria-live`, `role="alert"`) : erreurs, toasts, chargement non lus par les lecteurs d'écran | `components/ui/Toast*.tsx`, formulaires |
| A11Y-08 | **[MOYEN]** | Barre de progression du lecteur : `<div onClick>` sans rôle ni clavier ; volume sans libellé | `GlobalMusicBar.tsx:311, 393-406` |
| A11Y-09 | **[MOYEN]** | Cibles tactiles de 32–36 px (conformes AA à 24 px, mais sous les 44 px recommandés sur mobile) | `ThemeToggle`, `NotificationBell`, `BottomSheet` (fermer), avatar |
| A11Y-10 | **[MOYEN]** | Textes alternatifs en anglais (`'User'`, `'Avatar'`) ; ≈ 35 `<img>` natifs | `PublicHeader.tsx:112` et autres |
| A11Y-11 | **[FAIBLE]** | Pas de `prefers-reduced-motion` ; pas de lien « Aller au contenu » ; flèches du carrousel invisibles au clavier ; libellés de nav en 10 px | `globals.css`, `HorizontalScroller.tsx`, `MobileBottomNav.tsx:31` |

**Points positifs :** `<html lang="fr">` présent, style `:focus-visible` global défini, la plupart des pochettes ont un `alt` correct.

---

## 10. Base de données et performance

### 10.1 Configuration et migrations

| Réf. | Sévérité | Problème | Correctif |
|---|---|---|---|
| DB-01 | **[ÉLEVÉ]** | **Connexions mal configurées** : pas de `directUrl` ; le pooler Supabase est utilisé sur le port 5432 (mode session) sans `?pgbouncer=true`. En serverless (Vercel), les connexions s'épuisent rapidement. `lib/prisma.ts` surcharge l'URL en prod. | `url` = port 6543 `?pgbouncer=true&connection_limit=1`, `directUrl` = port 5432 pour les migrations ; supprimer la surcharge dans `lib/prisma.ts` |
| DB-02 | **[ÉLEVÉ]** | **Migrations pas prêtes pour `prisma migrate deploy`** : elles ont été appliquées à la main (`apply-migrations.ps1`), les 3 dernières ont des horodatages artificiels, et il y a une dérive sur `genres` (`NOT NULL`). | `prisma migrate status` sur la prod → `migrate resolve --applied` → abandonner `apply-migrations.ps1` |
| DB-03 | **[ÉLEVÉ]** | Aucun `prisma generate` ni `migrate deploy` dans le build : le client Prisma peut être obsolète sur Vercel | `"postinstall": "prisma generate"` + étape `migrate deploy` en CI |

### 10.2 Schéma

| Réf. | Sévérité | Problème | Correctif |
|---|---|---|---|
| DB-04 | **[ÉLEVÉ]** | **Doublons possibles** : pas de contrainte d'unicité sur `Favori` (utilisateur + type + cible) ni `Abonnement` (utilisateur + artiste). Les routes font `findFirst` puis `create` (race condition). | `@@unique` + dédoublonner avant migration + gérer l'erreur `P2002` (409) |
| DB-05 | **[ÉLEVÉ]** | **Index manquants sur presque toutes les clés étrangères** (PostgreSQL ne les crée pas automatiquement). La table `ecoute`, qui grossira le plus, est parcourue en entier pour chaque tri par popularité. | Voir liste ci-dessous |
| DB-06 | **[MOYEN]** | `Favori.id_cible` sans clé étrangère (relation polymorphe) : favoris orphelins quand une chanson, un artiste ou un album est supprimé | Nettoyer dans les routes `DELETE`, ou 3 colonnes nullables avec FK |
| DB-07 | **[FAIBLE]** | `duree` en texte (préférer un entier en secondes) ; dates sans fuseau (préférer `Timestamptz`) ; `onDelete` de `Chanson.album` à expliciter (`SetNull`) | |

**Index à ajouter (DB-05) :**

```prisma
// Chanson
@@index([id_artiste])
@@index([id_album])
@@index([est_single])

// Album
@@index([id_artiste])

// Commentaire
@@index([id_chanson, date_commentaire])
@@index([id_utilisateur])

// Ecoute
@@index([id_chanson])
@@index([id_utilisateur, date_ecoute])
@@index([date_ecoute])

// Article
@@index([date_publication])

// Abonnement
@@index([id_artiste])

// Playlist / PlaylistChanson
@@index([id_utilisateur])
@@index([id_chanson])

// Evenement
@@index([date_evenement])
```

### 10.3 Requêtes

| Réf. | Sévérité | Problème | Fichier | Correctif |
|---|---|---|---|---|
| DB-08 | **[ÉLEVÉ]** | **Les listes renvoient les paroles complètes** de chaque chanson (`include: { artiste: true, album: true }`) : réponses de plusieurs Mo | `app/api/chansons/route.ts:36-44`, `ecoutes`, `playlists`, `stats` | `select` explicite sans `lyrics_synchronises` dans les listes |
| DB-09 | **[MOYEN]** | Requêtes N+1 : une requête par favori | `app/api/favoris/route.ts:37-65` | Regrouper par type, 3 `findMany({ where: { id: { in: ids } } })` |
| DB-10 | **[MOYEN]** | Listes sans plafond (voir SEC-14) ; favoris, abonnements, playlists sans `take` | `lib/validations.ts`, routes | `max(100)` + pagination par curseur pour les historiques |
| DB-11 | **[MOYEN]** | Recherche `ILIKE '%x%'` sans index, **y compris dans le texte des paroles** : très coûteux | `app/api/search/route.ts`, `chansons/route.ts:30-31` | Extension `pg_trgm` + index GIN sur titres et noms ; `tsvector` pour les paroles (ou retirer la recherche dans les paroles) |
| DB-12 | **[MOYEN]** | Écritures liées sans transaction (création + journal + notifications) : états partiels en cas d'erreur | routes chansons, albums, événements | `prisma.$transaction` + `createMany` ; notifications via `after()` de Next 15 |
| DB-13 | **[MOYEN]** | Pas de protection contre le spam d'écoutes | `app/api/ecoutes/route.ts` | Déduplication par fenêtre de temps + limitation de débit |

### 10.4 Performance Next.js

| Réf. | Sévérité | Problème | Correctif |
|---|---|---|---|
| PERF-01 | **[MOYEN]** | Pages détail (chanson, album, artiste, événement) **100 % dynamiques** : `fetch(..., { cache: 'no-store' })` vers leur propre API, deux fois (metadata + page) | Appeler Prisma directement via `cache()` de React, `revalidate = 300`, `generateStaticParams`, `revalidateTag` dans les routes admin |
| PERF-02 | **[MOYEN]** | Pages liste en rendu client (`'use client'` + fetch) : HTML initial vide | Rendre la première page côté serveur |
| PERF-03 | **[MOYEN]** | `sitemap.ts` interroge la base à chaque appel, sans cache | `export const revalidate = 3600`, `select` minimal |
| PERF-04 | **[MOYEN]** | ≈ 35 `<img>` natifs : pas de redimensionnement ni de chargement différé automatique | `next/image` avec `sizes` (au moins pour les pochettes en liste) |
| PERF-05 | **[FAIBLE]** | `recharts` (admin) et `framer-motion` chargés sans import dynamique | `next/dynamic` pour `StatsTab`, `LazyMotion` |
| PERF-06 | **[FAIBLE]** | Double chargement de polices (`@fontsource` Montserrat/Inter + Google Fonts) | Garder une seule source (`next/font`) |
| PERF-07 | **[FAIBLE]** | Pas d'en-têtes `Cache-Control` sur les GET publics de l'API ; pas de timeout sur les `fetch` serveur (GNews, Supabase) | `AbortSignal.timeout(...)` |

---

## 11. Gestion des erreurs et journalisation

| Réf. | Sévérité | Problème | Fichier |
|---|---|---|---|
| ERR-01 | **[ÉLEVÉ]** | **Variables d'environnement non validées au démarrage** : `createClient('', '')` si Supabase n'est pas configuré ; `DATABASE_URL_POOLER` et `NEXTAUTH_SECRET` non vérifiés ; trois noms différents pour l'URL du site (`NEXTAUTH_URL`, `NEXT_PUBLIC_BASE_URL`, rien) avec repli sur `localhost` | `lib/supabase-storage.ts:4-7`, `lib/prisma.ts:12-15`, `lib/auth.ts:107`, `app/layout.tsx:19`, `sitemap.ts:9`, `robots.ts:8` |
| ERR-02 | **[MOYEN]** | « Ajouter à une playlist » : si tous les appels échouent, la modale affiche « Aucun changement » et se ferme | `AddToPlaylistModal.tsx:136-215` |
| ERR-03 | **[MOYEN]** | `lib/supabase-storage.ts` transforme toutes les erreurs en `null` / `false` / `[]` : l'interface ne peut pas dire pourquoi un upload a échoué | `lib/supabase-storage.ts:76, 98, 125, 156` |
| ERR-04 | **[MOYEN]** | `catch {}` vides : le cœur favori peut afficher un état faux sans signal | `GlobalMusicBar.tsx:49, 63`, `ConditionalFavoriteButton.tsx:29` |
| ERR-05 | **[MOYEN]** | Erreurs sans retour à l'utilisateur ni retour arrière : abonnement, notifications | `SubscribeButton.tsx:37`, `NotificationBell.tsx:42, 55, 69, 84` |
| ERR-06 | **[MOYEN]** | Échecs du journal d'audit et des notifications perdus silencieusement ; envoi des notifications à tous les abonnés qui bloque la réponse admin | `lib/audit-log.ts:65-69`, `lib/notifications.ts:41-88` |
| ERR-07 | **[MOYEN]** | Actualités externes : panne et absence de contenu indiscernables ; cache en mémoire inefficace en serverless | `app/api/actualites/route.ts:54-77` |
| ERR-08 | **[FAIBLE]** | Deux formats de réponse API (`ApiResponse.*` et `apiSuccess` / `apiError`) : source directe de BUG-09c | `lib/api-response.ts` |
| ERR-09 | **[FAIBLE]** | Paroles JSON corrompues → liste vide sans trace | `lib/lyrics-parser.ts:155-157` |

**Journalisation : 181 appels `console.*`** — `app/api` : 101 · `components` : 38 · `app` (pages) : 28 · `lib` : 14. Les plus chargés : `lyrics/upload/route.ts` (20), `lyrics/download` (8, avec emojis), `lib/supabase-storage.ts` (7). → Remplacer par un vrai logger + Sentry.

---

## 12. SEO

**Score SEO technique : 4,5 / 10.** La base est saine (rendu serveur des pages détail, metadata dynamiques, robots, sitemap), mais il manque des éléments essentiels.

| Réf. | Sévérité | Problème | Correctif |
|---|---|---|---|
| SEO-01 | **[ÉLEVÉ]** | **JSON-LD jamais injecté** : le code existe (`lib/structured-data.ts`, `StructuredData.tsx`) mais n'est importé nulle part. Pas de générateur `Event`. | Brancher sur les 4 pages détail + `WebSite` / `Organization` dans `app/layout.tsx`, avec échappement de `<` (SEC-20) |
| SEO-02 | **[ÉLEVÉ]** | Image OG, logo, favicon, manifest : **tous absents** (pas de `public/`) | `public/og-image.png` (1200×630), `public/logo.png`, `app/icon.png`, `app/apple-icon.png`, `app/manifest.ts` |
| SEO-03 | **[ÉLEVÉ]** | URL du site en dur sur `localhost` et incohérente selon les fichiers : en prod mal configurée, sitemap, canonicals et OG pointent vers localhost | `lib/site-url.ts` unique, qui échoue si la variable manque en prod |
| SEO-04 | **[ÉLEVÉ]** | **Aucun canonical** ; `openGraph.url` fixé à `/` et hérité par toutes les pages | `alternates.canonical` + `openGraph.url` dans chaque `generateMetadata` |
| SEO-05 | **[MOYEN]** | Pages privées sans `noindex` (dashboard, favoris, paramètres, historique, notifications, bibliothèque, playlists, admin, auth) ; `/notifications` et `/playlists` absents de `robots.txt` | `robots: { index: false }` dans les layouts concernés |
| SEO-06 | **[MOYEN]** | Titres en double : « … \| JoeLyrics \| JoeLyrics » (le template ajoute déjà le suffixe) | Retirer `\| JoeLyrics` des `generateMetadata` |
| SEO-07 | **[MOYEN]** | Pages liste en rendu client sans metadata propre : toutes ont le même titre générique | `layout.tsx` serveur avec metadata par liste |
| SEO-08 | **[MOYEN]** | `/search?q=…` indexable et présent dans le sitemap | `noindex, follow` + retrait du sitemap |
| SEO-09 | **[MOYEN]** | Deux `<main>` imbriqués sur l'accueil | `app/(public)/page.tsx:55` → `<div>` |
| SEO-10 | **[MOYEN]** | Descriptions non nettoyées (retours à la ligne, HTML), légèrement trop longues ; si la pochette est vide, `images: []` écrase l'image par défaut ; type OG `article` pour les événements | Nettoyer, image de repli, type `website` |
| SEO-11 | **[FAIBLE]** | Code Google Search Console vide ; `viewport` / `themeColor` non définis ; fil d'Ariane sans balisage ; événements identifiés par id et non par slug | |

---

## 13. Juridique et conformité

> ⚠️ Ces points ne sont pas techniques mais **peuvent bloquer ou faire fermer le site** après la mise en ligne. Ils doivent être discutés avec le client dès maintenant.

| Réf. | Sévérité | Sujet | Détail | Action |
|---|---|---|---|---|
| LEG-01 | **[CRITIQUE]** | **Droit d'auteur sur les paroles** | Les paroles complètes sont affichées et téléchargeables (LRC, TXT, PDF) sans licence. Risques : notifications de retrait (DMCA / DSA), désindexation Google, poursuites. | Obtenir des licences (LyricFind, Musixmatch, SACEM / éditeurs) ou des autorisations écrites des artistes ; procédure de signalement et retrait ; crédits auteur/éditeur par chanson |
| LEG-02 | **[ÉLEVÉ]** | **Mentions légales** | Obligatoires en France (LCEN) : éditeur, hébergeur, directeur de publication. Absentes. | Page `/mentions-legales` |
| LEG-03 | **[ÉLEVÉ]** | **RGPD** | Le site traite des comptes, historiques d'écoute, favoris, commentaires. Pas de politique de confidentialité, pas d'export des données. | Page `/confidentialite`, export des données, durée de conservation |
| LEG-04 | **[ÉLEVÉ]** | **Cookies / consentement** | Pas de bandeau. Nécessaire dès qu'il y aura de l'analytics ou des intégrations tierces (YouTube dépose des cookies). | Bandeau de consentement ; mode `youtube-nocookie.com` |
| LEG-05 | **[MOYEN]** | **CGU** | Absentes alors que le site accepte des commentaires (contenu utilisateur). | Page `/cgu` + modération |

---

## 14. Préparation à la production (DevOps)

| Réf. | Sévérité | Élément | État actuel | À faire |
|---|---|---|---|---|
| OPS-01 | **[ÉLEVÉ]** | Lint | Aucune configuration | `eslint.config.mjs` (`next/core-web-vitals`, `jsx-a11y`) |
| OPS-02 | **[ÉLEVÉ]** | CI | Aucune | GitHub Actions : `tsc --noEmit`, lint, build, tests à chaque push / PR |
| OPS-03 | **[ÉLEVÉ]** | Tests | Aucun (0 %) | Vitest pour `lib/` et les routes API critiques ; Playwright pour 4–5 parcours (inscription, connexion, lecture + historique, commentaire, admin CRUD) |
| OPS-04 | **[ÉLEVÉ]** | Monitoring | `console.*` uniquement | Sentry (erreurs serveur et client) |
| OPS-05 | **[ÉLEVÉ]** | Emails | Aucun fournisseur | Resend (ou équivalent) : réinitialisation de mot de passe, vérification d'email |
| OPS-06 | **[ÉLEVÉ]** | Variables d'environnement | Non validées | `lib/env.ts` (Zod) chargé au démarrage via `instrumentation.ts` |
| OPS-07 | **[MOYEN]** | Environnement de préproduction | Absent | Projet Vercel « preview » + base Supabase séparée |
| OPS-08 | **[MOYEN]** | Sauvegardes de la base | Non documentées | Activer les sauvegardes Supabase (PITR si possible) et tester une restauration |
| OPS-09 | **[MOYEN]** | Scripts dangereux | `reset-passwords.ts`, seed sans garde-fou | Refus d'exécution en production |
| OPS-10 | **[FAIBLE]** | Scripts npm | `dev` sur `0.0.0.0` ; navigateurs `caniuse-lite` vieux de 7 mois | `npx update-browserslist-db@latest` |
| OPS-11 | **[FAIBLE]** | Analytics | Aucun | Plausible ou Vercel Analytics (respectueux du RGPD) |

---

## 15. Documentation vs réalité

| Document | Affirmation | Réalité |
|---|---|---|
| `CHANGELOG.md` | « 100 % — 13/13 tâches », « Prêt pour production » | ≈ 55 % ; non prêt |
| `CHANGELOG.md` | « 0 erreur TypeScript » | 8 erreurs, build cassé |
| `CHANGELOG.md` | « Server-side middleware blocking » | Middleware jamais exécuté |
| `CHANGELOG.md` | « JSON-LD 7 types » | Aucun injecté |
| `CHANGELOG.md` | « Score Lighthouse SEO attendu 90–100 » | Non mesuré ; nombreux manques |
| `CHANGELOG.md` | Checklists de tests cochées | Aucun test automatisé |
| `CHANGELOG.md` | Composant PDF « supprimé » | Toujours présent, en doublon |
| `CHANGELOG.md` | Identifiants de test en clair (`admin@joelyrics.bj` / `Admin@2024`) | À supprimer et à désactiver |
| `README.md` | Next.js 14 ; NextAuth et Zod « à implémenter » | Next 15 ; déjà en place. Fichier en UTF-16, 13 liens morts |
| `API_DOCUMENTATION.md` | 10 domaines documentés | Il manque playlists, notifications, recommandations, historique, paramètres, paroles, recherche, actualités ; une partie est obsolète |
| `.kiro/instruction.md` (cahier des charges) | Catalogue artistes paginé | Pas de pagination |
| `.kiro/instruction.md` | Réinitialisation du mot de passe | Factice |
| `.kiro/instruction.md` | Dashboard : historique d'écoute, commentaires | Cassés |
| `.kiro/instruction.md` | Phase 2 : synchronisation des paroles | ✅ déjà livrée (bonus) |
| `.kiro/instruction.md` | Phase 2 : accords, séparation audio, chorales | Absents (hors V1, à confirmer avec le client) |

---

## 16. Plan d'action sur 8 semaines

> Hypothèse : 1 développeur à temps plein. Avec 2 développeurs, les semaines 3 à 6 peuvent être menées en parallèle et laisser 1 à 2 semaines de marge.

### Semaine 1 — Réparer et sécuriser

- [ ] BLD-01 : supprimer la parenthèse en trop
- [ ] BLD-02 / BLD-03 : réparer `HorizontalScroller` et ses 3 utilisateurs
- [ ] BLD-04 / BLD-05 : aligner `@types/react` sur 18, ajouter ESLint
- [ ] SEC-01 : retirer `role` de l'inscription publique
- [ ] SEC-02 : `withAdmin` sur `PATCH /api/parametres/[cle]`
- [ ] SEC-03 : fermer le stockage en écriture anonyme, uploads via route API serveur
- [ ] SEC-04 : `middleware.ts` + vérification serveur dans le layout admin
- [ ] SEC-10 : sécuriser ou supprimer les scripts à mots de passe en dur ; changer les mots de passe existants
- [ ] OPS-02 : CI minimale (typecheck + lint + build)

### Semaine 2 — Réparer les parcours utilisateur

- [ ] BUG-01 : inscription
- [ ] BUG-02 : écoutes (+ enregistrement sur `playAlbum` / `nextTrack`, identifiant tiré de la session)
- [ ] BUG-03 : commentaires (lecture, écriture ; supprimer ou modéliser les réponses)
- [ ] BUG-04 / BUG-05 / BUG-09b : abonnements, retrait des favoris, bouton favori
- [ ] BUG-06 : `withAuth` / `withAdmin` qui transmettent la session
- [ ] BUG-07 / BUG-08 / BUG-09 : accueil, page événement, dashboard
- [ ] BUG-09c + ERR-08 : format de réponse API unique + helper `getApiError()`
- [ ] SEC-05 / SEC-06 / SEC-11 : identité tirée de la session, protéger `GET /api/ecoutes` et `/api/stats`
- [ ] Tests automatisés pour chaque bug corrigé

### Semaine 3 — Compte utilisateur et sécurité avancée

- [ ] FCT-01 : mot de passe oublié réel (Resend, jeton haché à usage unique, expiration 1 h, page de réinitialisation)
- [ ] Vérification d'email à l'inscription
- [ ] SEC-07 : limitation de débit (connexion, inscription, commentaires, recherche)
- [ ] SEC-08 : headers de sécurité
- [ ] SEC-09 : `npm audit`
- [ ] SEC-12 à SEC-19 : rôle relu en base, changement d'email sécurisé, schémas Zod bornés, upload DOCX, messages d'erreur
- [ ] OPS-06 : validation des variables d'environnement

### Semaine 4 — Base de données et performance

- [ ] DB-01 / DB-02 / DB-03 : pooling, `directUrl`, réconciliation des migrations, `postinstall`
- [ ] DB-04 / DB-05 : contraintes d'unicité et index (après dédoublonnage)
- [ ] DB-08 / DB-09 / DB-10 : listes allégées, N+1, plafonds
- [ ] DB-11 : index de recherche `pg_trgm`
- [ ] Pagination et tri sur les listes chansons, artistes, albums (exigence du cahier des charges)
- [ ] PERF-01 / PERF-03 : cache des pages détail et du sitemap

### Semaine 5 — Interface, responsive, accessibilité

- [ ] Composant `Modal` commun (rôle dialog, focus, Échap, scroll bloqué, `dvh`, z-index 80)
- [ ] UI-03 / UI-05 : padding du footer, zone sécurisée iOS
- [ ] UI-09 : finir l'alignement des breakpoints sur `lg:` ; tableau des événements
- [ ] UI-11 à UI-17 : mode sombre et couleurs en dur ; page « mot de passe oublié » en turquoise
- [ ] A11Y-02 / A11Y-03 / A11Y-05 : `aria-label`, contrastes, labels du formulaire
- [ ] Bouton principal unique (`.btn-primary`)
- [ ] BUG-10 à BUG-17 : lecteur audio et navigation sans rechargement

### Semaine 6 — Pages manquantes, SEO, légal

- [ ] UI-10 : `not-found.tsx`, `error.tsx`, `global-error.tsx`, `loading.tsx` en français
- [ ] LEG-02 à LEG-05 : mentions légales, confidentialité, CGU, contact, à propos, bandeau cookies
- [ ] Corriger les liens du footer et les icônes sociales
- [ ] SEO-01 à SEO-08 : `public/` (favicon, OG, logo), JSON-LD, URL du site unique, canonicals, `noindex`, titres
- [ ] Favori album réel ; dashboard admin sans chiffres en dur ; brancher ou retirer les paramètres du site
- [ ] LEG-01 : point d'étape avec le client sur les licences des paroles

### Semaine 7 — Qualité et observabilité

- [ ] OPS-03 : tests E2E Playwright sur les parcours critiques
- [ ] OPS-04 : Sentry
- [ ] Nettoyer les 181 `console.*` et le code mort (section 6.4)
- [ ] OPS-07 / OPS-08 : préproduction, sauvegardes testées
- [ ] Documentation : README en UTF-8 sans liens morts, `API_DOCUMENTATION.md` complété, CHANGELOG corrigé
- [ ] Audit Lighthouse (performance, accessibilité, SEO) sur la préproduction

### Semaine 8 — Recette et mise en production

- [ ] Recette complète sur la préproduction (mobile iOS / Android, tablette, desktop, clair / sombre)
- [ ] Correction des derniers bugs
- [ ] Checklist de mise en production (section 17)
- [ ] Mise en production + surveillance renforcée pendant 72 h

---

## 17. Checklist de mise en production

### Sécurité
- [ ] Aucune faille CRITIQUE ou ÉLEVÉE ouverte (section 4)
- [ ] `npm audit --omit=dev` sans vulnérabilité critique ni élevée
- [ ] Comptes et mots de passe de test supprimés de la base et de la documentation
- [ ] `NEXTAUTH_SECRET` fort et unique à la prod
- [ ] Règles d'accès Supabase Storage vérifiées avec un client anonyme

### Fonctionnel
- [ ] Inscription → email de vérification → connexion → mot de passe oublié testés
- [ ] Écoute d'une chanson visible dans l'historique et les statistiques
- [ ] Commentaire publié sur la bonne chanson
- [ ] Favori, playlist, abonnement : ajout et retrait
- [ ] CRUD admin de chaque entité sans erreur

### Technique
- [ ] `tsc --noEmit`, lint et build verts en CI
- [ ] Tests unitaires et E2E verts
- [ ] `prisma migrate status` propre sur la base de prod
- [ ] Variables d'environnement de prod validées au démarrage
- [ ] Sentry reçoit bien les erreurs
- [ ] Sauvegarde de la base testée (restauration)

### Interface
- [ ] Testé sur iPhone (Safari), Android (Chrome), tablette, desktop
- [ ] Modes clair et sombre vérifiés sur toutes les pages
- [ ] Aucun lien 404 (crawl complet)
- [ ] Pages 404 et erreur personnalisées

### SEO et légal
- [ ] Favicon, image OG et logo présents
- [ ] Sitemap et robots corrects, pages privées en `noindex`
- [ ] Google Search Console configurée
- [ ] Mentions légales, confidentialité, CGU, bandeau cookies en ligne
- [ ] Question des licences des paroles tranchée avec le client

---

## Annexe A — Fichiers les plus concernés

| Fichier | Nombre de constats | Sujets |
|---|---:|---|
| `components/providers/MusicPlayerProvider.tsx` | 10 | Écoutes, file d'attente, shuffle, performance |
| `components/modals/AddToPlaylistModal.tsx` | 7 | Build, N+1, erreurs silencieuses, double rendu |
| `lib/validations.ts` | 7 | Rôle, contrats d'API, plafonds |
| `components/player/GlobalMusicBar.tsx` | 7 | z-index, accessibilité, favoris, safe-area |
| `app/api/ecoutes/route.ts` | 6 | Fuite de données, usurpation, session |
| `components/layout/public/PublicFooter.tsx` | 3 | Liens morts, icônes sociales |
| `components/layout/public/PublicHeader.tsx` | 4 | Menu mobile, accessibilité |
| `app/(public)/page.tsx` | 4 | Accueil vide, `<main>` doublé, fetch interne |
| `proxy.ts` | 1 | Middleware inactif |
| `scripts/setup-supabase-policies.sql` | 1 | Stockage ouvert |

## Annexe B — Fichiers de taille notable

Aucun fichier ne dépasse 800 lignes. Les plus gros, candidats à un découpage : `StatsTab` (642), `HistoriqueTab` (579), `settings/page` (574), `ArtisteDetailClient` (560), `GlobalMusicBar` (542, JSX mobile et desktop dupliqué), `ChansonDetailClient` (531), `ParametresTab` (528), `dashboard/page` (521).

---

*Audit réalisé le 19 octobre 2026 sur le commit `7979b87`. Analyse statique du code ; les constats doivent être confirmés par des tests manuels après correction des erreurs de build.*
