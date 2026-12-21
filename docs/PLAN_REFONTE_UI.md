# Plan de refonte UI/UX — JoeLyrics

> Chantier séparé de la correction de l'audit (`docs/PLAN_CORRECTION.md`).
> Ne commence qu'après accord explicite. Branches dédiées : `refonte/lot-<n>-<nom>`.
> Date de rédaction : 8 décembre 2026.

## Objectif

Faire passer JoeLyrics d'un site « passable » à une app de paroles gospel qui tient la comparaison avec Boomplay, Audiomack, Spotify ou Apple Music, sur mobile comme sur PC :
- **fluide** (chargements instantanés, aucun saut de mise en page, retour visuel au toucher) ;
- **belle** (identité visuelle propre, plus d'aspect « template ») ;
- **jamais vide** (l'accueil a toujours du contenu) ;
- **centrée sur les paroles**, ce qui la distingue des autres apps.

---

## 1. Diagnostic (constaté dans le code)

### 1.1 Accueil = site vitrine, pas une app
- `app/(public)/page.tsx` : gros titre « JoeLyrics » centré, deux boutons, compteurs animés, section « Explorez la louange » qui décrit les fonctionnalités, carte « Prêt à chanter ? ».
- Les sections utiles (`PopularSongs`, `FeaturedArtists`, `RecentAlbums`) ne s'affichent que si la base renvoie des données.
- Catalogue maigre ou base lente → page quasi vide.

### 1.2 Couleurs sans identité
- Turquoise `#40E0D0` + or + corail, fond bleu nuit `#0A0E27` en dégradé vers le noir, cartes `#1F2937` / `#374151` (gris Tailwind par défaut).
- Dégradé `linear-gradient(135deg, #40E0D0, #0D9488)` écrit en dur dans plusieurs composants (`LyricsDisplay`, `ChansonCard`…), en contradiction avec la convention « tokens `theme-*` uniquement ».
- Classes Tailwind en dur (`bg-teal-500`, `text-teal-600`, `border-teal-600/20`…).
- Typo Montserrat + Inter : correct, mais générique.

### 1.3 Manque de fluidité
| Cause | Fichier | Effet |
|---|---|---|
| `export const dynamic = 'force-dynamic'` | `app/(public)/page.tsx` | Requête base à chaque visite, aucun cache → accueil lent |
| `backdrop-filter: blur()` sur header et `.glass-card` | `app/globals.css` | Saccades sur Android d'entrée de gamme |
| `transition` sur `background-color` du `body` | `app/globals.css` | Repaint coûteux |
| Spinner plein écran au chargement d'une chanson | `ChansonDetailClient.tsx` | Écran blanc + rond qui tourne au lieu de la page |
| Chargement de la chanson côté client (`fetch`) | `ChansonDetailClient.tsx` | Double chargement |
| Paroles dans un bloc `max-h-[560px] overflow-y-auto` | `LyricsDisplay.tsx` | Défilement dans le défilement sur mobile |
| `scale-105` sur la ligne active | `LyricsDisplay.tsx` | La mise en page saute à chaque ligne |
| Lecteur YouTube chargé d'office | `GlobalMusicBar.tsx` / `react-player` | Poids de page important |

### 1.4 Navigation mobile
- 5 onglets (Accueil, Rechercher, Chansons, Bibliothèque, Profil) : « Chansons » fait doublon avec la recherche.
- Pas de lecteur plein écran avec paroles accessible depuis la barre du lecteur.

---

## 2. Propositions

### 2.1 Nouvelle page d'accueil « app »
Ordre des sections (mobile et PC) :
1. **En-tête** : salutation selon l'heure (« Bonjour / Bonsoir {prénom} », ou « Bienvenue » si non connecté) + barre de recherche.
2. **Reprendre** : dernières chansons ouvertes (historique existant). Masqué si non connecté ou historique vide.
3. **Verset / chant du jour** : carte mise en avant, choisie depuis l'admin (repli : chanson aléatoire du catalogue).
4. **Tendances** : chansons les plus écoutées (requête actuelle).
5. **Nouveautés** : derniers ajouts.
6. **Collections par moment** : Louange, Adoration, Culte du dimanche, Mariage, Veillée, Obsèques.
7. **Collections par langue** : Fon, Goun, Yoruba, Mina, Français, Anglais.
8. **Artistes** : cercles défilants.
9. **Albums récents**.

Règles :
- Suppression des sections marketing (« Explorez la louange », « Prêt à chanter ? », compteurs) pour l'utilisateur de l'app. Elles peuvent survivre sur une page « À propos ».
- **Jamais d'écran vide** : si une section n'a rien, elle disparaît ; si tout est vide, afficher les derniers ajouts ou la sélection de l'admin.
- Nécessite des champs en base pour les **moments** et la **langue** des chansons (migration en dev uniquement, accord requis pour la prod).

### 2.2 Expérience paroles (le point fort)
- **Mode plein écran** des paroles (style Apple Music) : gros texte, ligne active nette et lumineuse, autres lignes atténuées (opacité), **sans zoom** (`scale`).
- Les paroles **défilent avec la page**, plus de bloc à hauteur fixe.
- Défilement automatique doux qui se met en pause quand l'utilisateur fait défiler lui-même, avec un bouton « Revenir à la ligne en cours ».
- **Taille de texte réglable** (A− / A+), mémorisée.
- **Écran toujours allumé** pendant la lecture (API Wake Lock, avec repli silencieux si non supportée).
- **Mode chorale / projection** : très gros texte, plein écran, adapté au paysage, pour chanter à l'église ou projeter.
- Paroles non synchronisées : affichage lisible et aéré, sans surbrillance.
- Plus tard (lot optionnel) : traduction ligne par ligne (ex. fon → français).

### 2.3 Nouvelle identité de couleurs
**Une seule couleur d'accent**, définie en tokens CSS, jamais en dur.

| Direction | Fond | Surface / cartes | Accent | Ambiance |
|---|---|---|---|---|
| **A. Nuit d'adoration** (sombre par défaut) | `#0E0B14` | `#1A1622` | `#F2B544` or ambré | Premium, spirituel, « veillée » |
| **B. Terre & lumière** (clair par défaut) | `#FAF6EF` | `#FFFFFF` | `#C2512B` terre cuite + `#1F4D3A` vert profond | Chaleureux, africain, lisible en plein soleil |
| **C. Turquoise assagi** | `#0B1416` | `#132226` | `#14B8A6` | Garde l'identité actuelle, en plus mûr |

> **Décision à prendre :** choisir A, B ou C (ou un mélange) après les maquettes. Chaque direction aura un mode clair et un mode sombre.

Compléments :
- **Couleur de la pochette** : sur la page chanson et le lecteur plein écran, fond teinté par la couleur dominante de la pochette (calculée à l'upload et stockée en base, pour ne rien calculer côté client).
- Remplacer tous les dégradés et couleurs Tailwind en dur par des tokens (`--accent`, `--accent-contrast`, `--bg-elevated`…).
- Contrastes WCAG AA vérifiés pour chaque token texte.
- Typo : garder Inter pour le texte ; étudier une police de titres plus caractérielle (à valider sur maquette).

### 2.4 Fluidité et performance
- **Cache** : remplacer `force-dynamic` par une revalidation (ex. 60 s) ou `unstable_cache` avec invalidation lors des modifications admin.
- **Squelettes** : un `loading.tsx` par route principale (accueil, chanson, artiste, album, recherche, bibliothèque) qui reproduit la forme de la page. Plus de spinner plein écran.
- **Page chanson chargée côté serveur** : `ChansonDetailClient` reçoit toujours les données, suppression du `fetch` client de secours.
- **Flou** : supprimé sur mobile (fond opaque), conservé éventuellement sur PC.
- **Pas de transition** sur `body`.
- **Retour au toucher** : léger enfoncement (`scale(0.97)`) sur cartes et boutons, transitions 150–200 ms.
- **YouTube** : chargement différé (image de prévisualisation jusqu'au premier « lecture »).
- **Images** : `next/image` avec `sizes` adaptés et placeholders flous.
- **Préchargement** des pages au survol / à l'affichage des liens (comportement natif Next `Link`, à vérifier).
- Respect de `prefers-reduced-motion`.

### 2.5 App installable et hors ligne (PWA)
- Manifeste + icônes : l'app s'installe sur l'écran d'accueil du téléphone et s'ouvre sans barre de navigateur.
- Service worker : pages et ressources statiques en cache.
- **Paroles des favoris disponibles hors ligne.**
- Indicateur « Hors ligne » discret.

### 2.6 Navigation
- **Mobile** : 4 onglets — Accueil, Rechercher, Bibliothèque, Profil.
- **Mini-lecteur** collé au-dessus des onglets (pochette, titre, lecture/pause, progression fine).
- Toucher le mini-lecteur → **lecteur plein écran** (glisser vers le bas pour fermer) avec onglets « Paroles » / « À suivre ».
- **PC** : barre latérale gauche (Accueil, Rechercher, Bibliothèque, Playlists) + lecteur en bas, à la façon de Spotify. Bascule au breakpoint `lg:` uniquement (convention du projet).

---

## 3. Découpage en lots

| Lot | Nom | Contenu | Dépend de |
|---|---|---|---|
| 0 | Maquettes | Maquettes mobile + PC de l'accueil et de la page paroles dans 2 directions de couleurs → choix final | — |
| 1 | Fondations visuelles | Nouveaux tokens couleurs/typo, suppression des couleurs en dur, composants de base (bouton, carte, section défilante, squelette) | Lot 0 |
| 2 | Performance | Cache accueil, squelettes par route, page chanson serveur, flou mobile, YouTube différé, images | Lot 1 |
| 3 | Navigation & lecteur | 4 onglets, mini-lecteur, lecteur plein écran, barre latérale PC | Lot 1 |
| 4 | Nouvel accueil | Sections 2.1, champs « moment » et « langue », sélection admin du chant du jour | Lots 1, 2 |
| 5 | Expérience paroles | Section 2.2 complète + couleur de pochette | Lots 1, 3 |
| 6 | PWA & hors ligne | Section 2.5 | Lot 2 |
| 7 (option) | Traductions | Paroles traduites ligne par ligne | Lot 5 |

---

## 4. Règles du chantier
Reprises de `CLAUDE.md`, adaptées :
- Une branche par lot : `refonte/lot-<n>-<nom>`. Jamais de push direct sur `main`.
- Commits en français : `feat(UI-xx): …`, `perf(UI-xx): …`, `refactor(UI-xx): …`.
- Avant chaque commit : `npm run typecheck && npm run lint && npm test && npm run build`.
- Interface en français ; couleurs uniquement via tokens ; bascule mobile/PC en `lg:`.
- Toute nouvelle dépendance (PWA, extraction de couleur, animations) : **demander d'abord**.
- Toute migration Prisma : en dev uniquement ; la prod seulement avec accord explicite.
- Pas de régression d'accessibilité : focus visible, `aria-*`, contrastes AA, navigation clavier.

## 5. Critères d'acceptation globaux
- Accueil affiché (contenu visible) en **moins de 1,5 s** sur un Android moyen en 4G ; score Lighthouse mobile Performance ≥ 85, Accessibilité ≥ 95.
- **Aucun écran vide** sur l'accueil, quel que soit l'état du catalogue.
- **Aucun spinner plein écran** : squelettes partout.
- **Aucun saut de mise en page** pendant la lecture des paroles (CLS ≈ 0).
- **Aucune couleur en dur** dans `components/` et `app/` (vérifiable par recherche `#[0-9A-Fa-f]{6}` et `bg-teal-`, `text-teal-`…).
- App installable sur Android et iOS ; paroles des favoris consultables hors ligne.
- Validation visuelle par Godpeace sur téléphone réel avant fusion de chaque lot.

## 6. Décisions en attente
- [x] Direction de couleurs : **B pour le mode clair, A pour le mode sombre** (décidé le 9 décembre 2026)
- [x] Police des titres : **Fraunces** (texte courant : Inter)
- [x] Langues : **français uniquement** pour l'instant → pas de champ « langue » ni de section « Par langue » au Lot 4
- [x] Moments : **Louange, Adoration, Culte du dimanche, Mariage, Veillée, Obsèques** (liste provisoire, révisable)
- [ ] Ordre de priorité des lots 3 à 6

## 7. Suivi

| Lot | État | Branche |
|---|---|---|
| 0 — Maquettes | [x] fait (canevas de maquettes, décisions §6) | — |
| 1 — Fondations visuelles | [x] fait, couleurs validées sur Vercel | `refonte/lot-1-fondations` |
| 2 — Performance | [x] fait, déployé en préproduction, **validation sur téléphone à faire** | `refonte/lot-2-performance` |
| 3 — Navigation & lecteur | [x] fait, déployé en préproduction, **validation sur téléphone à faire** | `refonte/lot-3-navigation` |
| 4 — Nouvel accueil | [x] fait, migration appliquée en préproduction, déployé, **validation sur téléphone à faire** | `refonte/lot-4-accueil` |
| 5 — Expérience paroles | [x] fait et déployé (paroles : `refonte/lot-5-paroles` ; couleur de pochette : `refonte/lot-5-couleur`), **validation sur téléphone à faire** | `refonte/lot-5-couleur` |
| 6 — PWA & hors ligne | [x] fait, **validation sur téléphone à faire** (manifeste : `refonte/lot-6-pwa` ; hors ligne : `refonte/lot-6-pwa-sw`) | `refonte/lot-6-pwa-sw` |
| 7 (option) — Traductions | à faire | — |

Lot 1 :
- [x] **UI-01** tokens de couleur (B clair, A sombre), palette de référence `lib/theme-colors.ts`, contrastes AA testés
- [x] **UI-02** titres en Fraunces (`next/font`), Inter complétée, Montserrat retirée
- [x] **UI-03** plus aucune couleur en dur dans `app/` et `components/` (test garde-fou `tests/ui/no-hardcoded-colors.test.ts`)
- [x] **UI-04** composants de base : `Button`, `Card` (option `interactive`), `Skeleton` / `SkeletonScroller`, section défilante

Lot 2 :
- [x] **UI-05** accueil en cache 60 s (`unstable_cache`, étiquette `catalogue`), vidé par les 9 routes admin du catalogue
- [x] **UI-06** pages chanson, album, artiste : plus de chargement client de secours ni de spinner plein écran
- [x] **UI-07** `loading.tsx` pour 9 routes, calqués sur la mise en page mobile ; spinners plein écran remplacés (notifications, playlist, paramètres, recherche)
- [x] **UI-08** pas de flou sur mobile (en-tête, verre, modales), plus de transition sur `body`
- [x] **UI-09** barre de lecture et `react-player` chargés à la première lecture (gain modeste : ~28 kB non compressés)
- [x] **UI-10** `next/image` (composant `OptimizedImage`, `sizes` par usage) ; sources hors domaines autorisés servies telles quelles

Lot 3 :
- [x] **UI-11** 4 onglets mobiles (Accueil, Rechercher, Bibliothèque, Profil) ; Chansons / Albums / Artistes dans le menu ☰ ; page Recherche avec champ (corrige le squelette infini sans `?q`) ; bouton de thème en double retiré
- [x] **UI-12** barre latérale gauche sur PC (navigation + Explorer), en-tête PC de 64 px
- [x] **UI-13** lecteur découpé : mini-lecteur mobile, plein écran Paroles / À suivre (glisser vers le bas pour fermer), barre de lecture PC pleine largeur

Lot 4 :
- [x] **UI-14** champ `chanson.moments` (enum `Moment`), migration `20261209000000_chanson_moments` (non appliquée), validation, API, cases dans le formulaire admin
- [x] **UI-15** nouvel accueil : salutation, Reprendre, chant du jour, Tendances, Nouveautés, moments, artistes, albums ; sections marketing retirées
- [x] **UI-16** pages `/moments/[slug]`, étoile « chant du jour » dans l'admin

Lot 5 :
- [x] **UI-17** briques : taille du texte mémorisée, suivi de la ligne en cours avec pause, écran allumé (Wake Lock), strophes
- [x] **UI-18** page chanson : paroles qui défilent avec la page, ligne en cours sans zoom, A− / A+
- [x] **UI-19** paroles en plein écran
- [x] **UI-20** mode chorale / projection (plein écran, paysage, ligne en cours ou strophe par strophe)
- [x] **UI-21** paroles du lecteur plein écran alignées
- [x] **UI-22** couleur dominante des couvertures d'album (sharp, migration `20261210000000_couleur_dominante`), calculée à l'enregistrement
- [x] **UI-23** fond teinté (page chanson, lecteur plein écran, paroles en plein écran), lisibilité garantie en OKLCH
- [x] **UI-24** script de rattrapage `scripts/backfill-cover-colors.ts` (simulation par défaut, `--apply`)

Lot 6 :
- [x] **UI-25** manifeste (`standalone`, portée `/`, couleurs de la palette) et icônes `/pwa-icon/[taille]` (180 / 192 / 512, variante maskable), métadonnées iPhone
- [x] **UI-26** service worker `public/sw.js` : coquille et statiques en cache, page de secours `/hors-ligne`, aucune donnée personnelle enregistrée (13 routes exclues), règles pures dans `lib/offline-cache.ts`
- [x] **UI-27** paroles des favoris gardées sur l'appareil, enregistrement automatique à chaque ouverture ; pochettes en cache, plafonnées à 120
- [x] **UI-28** indicateur « Hors ligne » discret (`OfflineProvider`, `role="status"`)

## 8. Journal

### 2026-12-09 — Lots 0 et 1
- Lot 0 : maquettes (accueil et paroles, mobile et PC, directions A et B) ; décisions du §6 prises.
- Branche `refonte/lot-1-fondations` créée depuis `audit/lot-4-compte-securite` (et non `main`, resté à `7979b87` sans les lots d'audit).
  Le journal de préproduction non commité de `docs/PLAN_CORRECTION.md` (branche `feat/verification-telephone`) a été mis de côté :
  `git stash list` → « journal preprod (PLAN_CORRECTION) » ; le récupérer avec `git stash pop` sur cette branche.
- Méthode UI-03 : conversion par scripts (palette Tailwind → tokens, puis analyse JSX pour le texte posé sur un fond), relue à la main ; ~940 occurrences dans 68 fichiers.
- Vérifié : `typecheck`, `lint` (0 erreur, avertissements préexistants), 246 tests, `build`.
- **Non vérifié** : rendu à l'écran. Aucun contrôle visuel n'a été fait ; à valider par Godpeace sur téléphone, en mode clair et sombre (accueil, chanson, recherche, bibliothèque, admin).
- Hors lot, noté (non corrigé) :
  - `npm run build` exige `NEXT_PUBLIC_SITE_URL` (OPS-06) : l'ajouter au `.env` local (`http://localhost:3000`) ; les builds de vérification l'ont passée en ligne de commande.
  - Lot 2 : transition sur `body`, flou du header et de `.glass-card` toujours présents.
  - Lot 5 : la ligne active des paroles garde son zoom `scale-105` (désormais sur fond accent).
  - `AlbumDetailClient` : bloc d'arrière-plan vide (ancien dégradé sombre) à supprimer lors de la refonte de la page.
  - `PLAN_REFONTE_UI.md` en double à la racine du dépôt (non suivi par git, différent de `docs/`).

### 2026-12-09 — Lot 2 (branche refonte/lot-2-performance)
- Branche créée depuis `refonte/lot-1-fondations`. Déployée sur la préproduction par `vercel deploy --prod` (dossier relié au projet `joe-lyrics-preprod`, `.vercelignore` excluant tous les `.env`).
- Le push GitHub de la branche Lot 1 a été fait avec un jeton collé par l'utilisateur dans la conversation : **jeton à révoquer**. Le compte `Deo-gratias-refuge` n'a pas le droit d'écrire sur `Frill098/Joe_Lyrics` (403) ; la branche Lot 2 n'est pas poussée.
- Vérifié en ligne : accueil et page chanson rendus ; images Supabase servies telles quelles en préproduction (elles pointent vers le stockage `erzyxlywfahzjemeovdq`, autre projet que la base `gbllrhfesooluocchawi` : garde de sécurité de UI-10) ; deux miniatures YouTube introuvables chez YouTube (vidéos `dI3stCojBTs`, `pJnBm3QS1oE` supprimées ou privées) → icône de repli.
- Vérifié : typecheck, lint (0 erreur, 291 avertissements préexistants), 277 tests, build.
- Non vérifié : rendu sur téléphone réel.
- Hors lot, noté (non corrigé) :
  - Lot 3 : `GlobalChrome` affiche un second bouton de thème, non positionné, en bas de chaque page (doublon de celui de l'en-tête).
  - Pages album et artiste : bascule mobile/PC à `md:` (768 px) au lieu de `lg:` (convention) ; les squelettes reprennent volontairement ces `md:`.
  - Modale de connexion : tout échec est affiché « Email ou mot de passe incorrect » (y compris « Trop de tentatives » et les erreurs serveur) ; la page `/auth/login` distingue ces cas.
  - Données : 2 chansons avec une vidéo YouTube supprimée ; pochettes de la préproduction stockées dans un autre projet Supabase que sa base.
  - Spinners restants dans deux modales (ajout à une playlist, historique) : non plein écran.

### 2026-12-09 — Lot 3 (branche refonte/lot-3-navigation)
- Branche créée depuis `refonte/lot-2-performance`, déployée sur la préproduction (`vercel deploy --prod`). Non poussée sur GitHub (droits).
- Vérifié : typecheck, lint (0 erreur, 281 avertissements préexistants), 303 tests, build ; en ligne : `/`, `/search`, `/search?q=…`, `/chansons` répondent 200 avec onglets et barre latérale.
- Non vérifié : rendu et gestes (glissement) sur téléphone réel.
- Décisions prises dans le lot :
  - Bibliothèque et Playlists toujours visibles dans la barre latérale ; les pages redirigent vers la connexion si besoin.
  - L'en-tête admin reçoit un bouton de thème (il n'avait que le bouton non positionné supprimé).
  - Paroles du lecteur plein écran : version simple (ligne active, défilement automatique). La pause du défilement quand l'utilisateur fait défiler, la taille réglable et le mode chorale relèvent du Lot 5.
- Hors lot, noté (non corrigé) :
  - Favoris du lecteur : requête `/api/favoris?utilisateur_id=…` (identifiant envoyé par le client, contraire à la convention « session.user.id côté serveur ») ; logique reprise telle quelle.
  - Le volume n'est réglable que sur PC (sur mobile, boutons du téléphone).

### 2026-12-09 — Lot 4 (branche refonte/lot-4-accueil)
- Branche créée depuis `refonte/lot-3-navigation`. Non poussée (droits GitHub).
- Migration `20261209000000_chanson_moments` générée **hors base** (`prisma migrate diff` entre deux schémas) : création du type `Moment` + colonne `chanson.moments` (liste vide par défaut). Ajout seul, aucune donnée modifiée. **Non appliquée** (ni base locale, ni préproduction) : accord de l'utilisateur requis. Tant qu'elle ne l'est pas, le Lot 4 ne peut pas être déployé (requêtes sur une colonne absente).
- Chant du jour : paramètre `chant_du_jour` (table `parametre`, sans migration) ; sans choix, tirage stable par jour (minuit heure du Bénin) parmi les chants avec paroles.
- Vérifié : typecheck, lint (0 erreur), 340 tests, build.
- Corrigé dans le lot : la liste admin des chansons ne renvoyait pas `moments` (le formulaire les aurait effacés à chaque modification).
- Erreur de méthode : UI-14 a été commité avec une erreur de typecheck dans un test (commande non enchaînée) ; corrigée au commit suivant, vérifications désormais enchaînées avec `&&`.
- Hors lot, noté (non corrigé) :
  - Zod 4 : `chansonUpdateSchema = chansonSchema.partial()` réapplique `est_single: false` quand le champ est absent d'une modification. Sans effet aujourd'hui (le formulaire envoie tout), mais toute modification partielle future remettrait `est_single` à faux. Même risque pour les autres schémas `.partial()` ayant des valeurs par défaut.
  - `/chansons` ignore `?sort=` dans l'adresse (pas de lien « Tout voir » pour les Tendances).
  - `ChansonCard` variante compacte : bouton lecture (32 px) imbriqué dans un lien (HTML invalide, cible tactile petite).
  - Pages `/moments/*` absentes du sitemap.
- Suite (même jour), accord de l'utilisateur (« migre la préprod ») :
  - `prisma migrate deploy` sur la **préproduction uniquement** (`gbllrhfesooluocchawi`), après contrôle que `DATABASE_URL` et `DIRECT_URL` visent ce projet ; variables chargées depuis `.env.preprod.local` sans affichage. Migration passée par la connexion directe (port 5432) : le pooler de transactions (6543) bloque le moteur de schéma et le schéma ne déclare pas de `directUrl`. Résultat : 10 migrations sur 10, « Database schema is up to date ».
  - Base locale et production : **non migrées**.
  - Déployé ; en ligne : accueil (salutation, chant du jour, tendances, nouveautés, artistes, albums) et `/moments/louange` répondent 200. « Pour chaque moment » absent tant qu'aucune chanson n'a de moment coché (normal).
  - Constaté : une adresse inexistante (`/moments/inconnu`, et de même chanson / album / artiste depuis les `loading.tsx` du Lot 2) répond **200** avec la page « introuvable » et `<meta name="robots" content="noindex">`, au lieu d'un statut 404 (comportement de Next.js quand l'affichage progressif a commencé). Non corrigé ; à décider si un vrai 404 est exigé (retirer le squelette de ces routes ou vérifier l'existence avant le rendu progressif).

### 2026-12-09 — Lot 5 (branche refonte/lot-5-paroles)
- Branche créée depuis `refonte/lot-4-accueil`. Déployée en préproduction (aucune migration). Non poussée (droits GitHub).
- Vérifié : typecheck, lint (0 erreur), 359 tests, build ; en ligne, page chanson avec A− / A+, Plein écran, Mode chorale, sans cadre à hauteur fixe ni zoom sur les paroles.
- Non vérifié : sur téléphone réel (Wake Lock, plein écran et verrou paysage du mode chorale dépendent du navigateur ; sur iPhone, pas de plein écran d'élément : surimpression).
- Test du lecteur (UI-13) adapté : `aria-current` lu sur la ligne `<li>` de `LyricsLines` (même vérification).
- Limite connue : la taille choisie en plein écran est mémorisée mais la page ne se met à jour qu'au rechargement (deux instances du réglage).
- Reste du lot : couleur de la pochette (fond teinté de la page chanson et du lecteur), en attente d'accord sur la dépendance et la migration.

### 2026-12-10 — Lot 5, couleur de pochette (branche refonte/lot-5-couleur)
- Décision de l'utilisateur : option A (calcul à l'enregistrement, stockage en base), avec la dépendance `sharp` (0.35.6, déjà présente via Next), la migration et le rattrapage en préproduction.
- Colonne seulement sur `album` : la pochette affichée d'une chanson est toujours celle de son album (voir ci-dessous : `image_url` de chanson ignoré par l'API).
- Téléchargement côté serveur verrouillé (SSRF) : https, stockage public `*.supabase.co` ou `i.ytimg.com`, sans redirection, 5 s, 5 Mo.
- Teinte : OKLCH relatif (luminosité fixée par le thème, saturation ≤ 0,06), testée sur 12 pochettes extrêmes × 2 modes × 4 couleurs de texte ; navigateurs sans couleurs relatives : fond du thème.
- Préproduction (accord : option A) : migration appliquée (11/11) ; rattrapage simulé puis appliqué : 5 albums, 2 couleurs enregistrées (« Rythmes de Foi », « Siyin », même image envoyée deux fois → même couleur, vérifié), 3 échecs.
- Vérifié : typecheck, lint, 410 tests, build ; déployé. **Non vérifié en ligne** : aucune chanson de la préproduction n'appartient aux deux albums colorés, la teinte n'apparaît donc sur aucune page pour l'instant.
- Données de préproduction à corriger (hors lot) :
  - Albums avec chansons sans couverture exploitable : « Hallelujah Challenge » et « Way Maker » (miniatures YouTube de vidéos supprimées), « Toujours Disponible » (image enregistrée en `data:` dans la base). Renvoyer une couverture depuis l'admin calculera la couleur.
  - « Rythmes de Foi » et « Siyin » n'ont aucune chanson.
- Bug hors lot, noté : `chansonSchema` ne contient pas `image_url` ; l'image saisie dans le formulaire de chanson est ignorée par l'API (Zod retire le champ).

### 2026-12-21 — Lot 6, PWA et hors ligne (branches refonte/lot-6-pwa, refonte/lot-6-pwa-sw)
- **UI-25** (commit précédent) : manifeste et icônes générées. Le site s'installe sur l'écran d'accueil et s'ouvre sans barre de navigateur.
- **UI-26 / UI-27 / UI-28** : service worker écrit à la main (aucune dépendance ajoutée : `next-pwa` / `serwist` n'étaient pas prévus par le plan).
  - Décisions prises avec l'utilisateur : enregistrement **automatique** des paroles des favoris à chaque ouverture (sans action de sa part) ; étendue = coquille + statiques + favoris, pochettes comprises.
  - Les pages chanson étant en `force-dynamic`, c'est la **réponse de l'API publique** `/api/chansons/[slug]` qui est gardée, pas le HTML.
  - Sécurité : les 13 routes personnelles ou authentifiées ne sont jamais mises en cache, et aucune écriture ne l'est. Un test exige une protection **nommée** pour chacune : sans cela, retirer une route de la liste serait passé inaperçu (elle restait couverte par le défaut des routes inconnues) — vérifié en cassant volontairement la règle.
  - Le service worker recopie les règles de `lib/offline-cache.ts` (il est servi comme fichier statique et ne peut pas importer un module compilé) ; `tests/lib/sw-coherence.test.ts` empêche les deux fichiers de diverger.
  - `sw.js` servi en `no-cache` : sans cet en-tête, une version corrigée pouvait mettre jusqu'à 24 h à remplacer celle déjà installée.
- Vérifié : `typecheck`, `lint` (0 erreur, avertissements préexistants), **492 tests**, `build` (avec `NEXT_PUBLIC_SITE_URL` passée en ligne de commande, cf. OPS-06 déjà noté).
- Au passage : les 4 fichiers d'UI-25 avaient été supprimés dans la copie de travail (le commit, lui, était intact) ; restaurés depuis `5478dcb`.
- **À valider sur téléphone** : installation sur l'écran d'accueil, puis mode avion → ouvrir un favori et vérifier que les paroles s'affichent.
- **Non vérifié** : le comportement hors ligne réel. Rien n'a été testé dans un navigateur ni sur un téléphone ; un service worker ne s'exécute pas dans les tests Vitest.
- Hors lot, signalé par Godpeace et **corrigé** le 21 décembre 2026 (branche `fix/image-chanson`) :
  - **Formulaire de chanson : l'image saisie était ignorée.** Le champ était perdu à **deux** endroits, pas un seul : `chansonSchema` ne le déclarait pas (Zod strict → `.parse()` retirait la valeur sans message), **et** le POST de `app/api/chansons/route.ts` construisait l'objet de création champ par champ sans reprendre `image_url`. Corriger le seul schéma n'aurait donc rien changé à la création. Le PUT, qui passe le corps validé en bloc, est réparé par l'ajout au schéma. Une adresse invalide est maintenant refusée (400) au lieu d'être ignorée. Tests : schéma + route, ce dernier vérifié en remettant le bug.

### 2026-12-21 — Déploiement du Lot 6 en préproduction
- Déployé `fix/image-chanson` (lots 1 à 6 + correction de l'image) sur `joe-lyrics-preprod` par `vercel deploy --prod`. Aucune migration : le Lot 6 ne touche pas à la base.
- **Vérifié en ligne** (le code du Lot 6 fonctionne) : `/sw.js` servi en `application/javascript` avec `Cache-Control: no-cache, must-revalidate`, et **identique au fichier local** ; `/manifest.webmanifest` complet (`standalone`, portée `/`, 3 icônes) ; `/hors-ligne` en 200 ; icônes 180 / 192 / 512 en PNG ; `/pwa-icon/64` refusée (404) ; `worker-src 'self'` présent dans le CSP ; `/api/favoris` refuse sans session (401).
- **BLOQUANT — la base de données de préproduction ne répond plus.** Toutes les pages qui lisent des données renvoient une erreur : `PrismaClientInitializationError … FATAL: (ENOTFOUND) tenant/user postgres.gbllrhfesooluocchawi not found`. L'accueil s'affiche vide et `/api/chansons` renvoie 500.
  - **Ce n'est pas une régression du Lot 6** : vérifié en interrogeant le déploiement du Lot 5 (11 jours, antérieur à ces commits), qui renvoie exactement la même erreur.
  - Les domaines Supabase résolvent correctement (ce n'est pas un problème DNS) : `tenant/user not found` indique un projet Supabase **en pause ou supprimé** (mise en veille d'un projet gratuit après inactivité).
  - À faire par Godpeace, dans la console Supabase : réactiver le projet `gbllrhfesooluocchawi` (ou recréer la base et réappliquer les 11 migrations). Hors de ce qu'un agent peut faire sans accès.
- **La validation sur téléphone des lots 2 à 6 reste donc en attente** : l'installation et les icônes sont vérifiables dès maintenant, mais tout ce qui affiche des données (accueil, chanson, paroles, favoris hors ligne) exige la base.

### 2026-12-21 — Validation sur téléphone et pull requests vers `main`
- Base de préproduction rétablie ; **Lot 6 validé sur téléphone** par Godpeace (installation sur l'écran d'accueil, hors ligne, paroles des favoris).
- Les 64 commits du chantier formaient une chaîne **strictement linéaire** depuis `main` (vérifié branche par branche avec `git merge-base --is-ancestor`). Choix retenu : **2 pull requests** plutôt qu'une seule (revue impossible) ou quatorze (trop longues à enchaîner pour un résultat identique).
  - **#10** — `audit/lot-4-compte-securite` → `main` : chantier d'audit, lots 0 à 4 (24 commits).
  - **#11** — `fix/image-chanson` → `audit/lot-4-compte-securite` : refonte UI lots 1 à 6 + correction de l'image (40 commits). Cible la branche d'audit et non `main`, pour n'afficher que ses propres changements ; GitHub la rebasera sur `main` après la fusion de #10.
  - Les deux sont `MERGEABLE` (aucun conflit) et la CI `verify` passe sur les deux. **Ordre de fusion : #10 puis #11.**
- Vérifié sur chaque branche avant d'ouvrir sa PR : #10 → 210 tests, #11 → 504 tests ; `typecheck`, `lint` (0 erreur) et `build` passent des deux côtés.
- Piège d'environnement rencontré : après un changement de branche, `node_modules` et `.next/types` restaient ceux de la refonte, ce qui faisait échouer le typecheck de la branche d'audit sur des dépendances et des pages inexistantes. Résolu par `npm ci` + `rm -rf .next` ; **ce n'était pas un défaut du code**.
- Reste à faire après fusion : le plan d'audit `docs/PLAN_CORRECTION.md` compte encore **87 cases** (lots 5 à 10, dont des P0 : index et unicité en base, pagination du catalogue, BUG-10 du lecteur, SEO et mentions légales, observabilité, recette).
