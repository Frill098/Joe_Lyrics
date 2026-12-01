# Prompts Claude Code — Correction de l'audit JoeLyrics

## Mise en place (une seule fois)

1. Copier dans le dépôt :
   - l'audit → `docs/audit/AUDIT_PROD_2026-10-19.md`
   - le plan → `docs/PLAN_CORRECTION.md`
2. Ajouter le bloc **« Règles permanentes »** ci-dessous à la fin du `CLAUDE.md` à la racine du dépôt (le créer s'il n'existe pas). Claude Code le relit à chaque session.
3. Commiter ces fichiers sur `main` : `docs: ajoute audit et plan de correction`.
4. Ensuite, **une session Claude Code par lot** : coller le prompt de démarrage, puis le prompt du lot.

> Astuce : démarrer chaque lot en **mode plan** (Shift+Tab deux fois dans Claude Code) pour valider l'approche avant que les fichiers soient modifiés. Faire `/clear` entre deux lots.

---

## 1. Bloc à ajouter dans `CLAUDE.md` — Règles permanentes

```markdown
## Correction de l'audit de production

Le projet est en cours de correction suite à l'audit `docs/audit/AUDIT_PROD_2026-10-19.md`.
Le plan de travail et son suivi sont dans `docs/PLAN_CORRECTION.md` : c'est la source de vérité.

### Règles
- Travailler uniquement sur le lot demandé. Ne pas anticiper les autres lots, ne pas ajouter de fonctionnalités.
  Si un problème hors lot est découvert : le noter dans le Journal du plan, ne pas le corriger.
- Avant chaque correction, VÉRIFIER dans le code que le constat existe toujours
  (l'audit date du commit 7979b87 ; les numéros de ligne sont indicatifs). S'il est déjà corrigé : `[-]` + note.
- Corriger la cause. Interdits : `as any`, `@ts-ignore`, `eslint-disable` global, `catch {}` vide,
  désactiver un test pour le faire passer.
- Chaque correction touchant `lib/` ou `app/api/` a un test Vitest (écrit pour échouer avant le correctif).
- Avant chaque commit : `npm run typecheck && npm run lint && npm test && npm run build` doivent passer.
- Un commit par référence d'audit (ou petit groupe cohérent), message en français :
  `fix(SEC-01): retire le champ role de l'inscription publique`
  Types : fix, feat, refactor, test, chore, docs, perf, security.
- Une branche par lot : `audit/lot-<n>-<nom>`. Ne jamais pousser directement sur `main`.
- Cocher les cases de `docs/PLAN_CORRECTION.md` au fur et à mesure et ajouter une entrée au Journal en fin de session.

### Interdits sans accord explicite de l'utilisateur
- Toute commande Prisma visant la base de PRODUCTION : `migrate deploy`, `migrate resolve`, `migrate reset`, `db push`, scripts de seed.
- Toute modification de la console Supabase / Vercel / DNS, toute création de compte externe.
- Lire ou afficher le contenu de `.env` / `.env.local` (utiliser `.env.example`).
- Supprimer des données, réécrire l'historique git (`push --force`, `rebase` de branches partagées).
- Ajouter une dépendance lourde non prévue par le plan (demander d'abord).

### Conventions du projet
- Langue de l'interface et des messages d'erreur : français.
- Couleurs : utiliser les tokens `theme-*` et les classes communes, jamais de couleurs Tailwind en dur (`bg-white`, `text-gray-900`, `bg-blue-*`).
- Breakpoint mobile/desktop : `lg:` (1024 px). Ne pas introduire de `md:` pour la bascule de navigation.
- Réponses API : format unique de `lib/api-response.ts` ; côté client, `apiFetch` / `getApiError` de `lib/api-client.ts` (dès le Lot 2).
- Identité de l'utilisateur : toujours `session.user.id` côté serveur, jamais un id envoyé par le client.
```

---

## 2. Prompt de démarrage (à coller au début de chaque session)

```text
Tu travailles sur JoeLyrics (Next.js 15 App Router, React 18, TypeScript, Prisma + PostgreSQL Supabase,
NextAuth v4, Supabase Storage). Objectif : mise en production mi-décembre 2026.

Lis dans cet ordre :
1. CLAUDE.md (règles permanentes — à respecter strictement)
2. docs/PLAN_CORRECTION.md (plan, priorités P0/P1/P2, état des cases, Journal)
3. Dans docs/audit/AUDIT_PROD_2026-10-19.md, uniquement les sections citées par les tâches du lot demandé.

Puis :
- `git status` et `git log --oneline -15` pour connaître l'état du dépôt ;
- crée la branche du lot depuis main à jour (ou reprends-la si elle existe) ;
- fais-moi un résumé en 5 lignes maximum : tâches du lot, tâches déjà faites, dépendances, actions humaines 👤 nécessaires.

Ne modifie aucun fichier avant que je valide ton plan.
```

---

## 3. Prompts par lot

Coller après le prompt de démarrage. Chaque prompt suppose que le lot précédent est fusionné dans `main`.

### Lot 0 — Build

```text
Lot 0 du plan : remettre le projet en état de compiler.
Commence par la tâche « Préalable » : liste ce qui a changé depuis 7979b87 et indique, pour chaque
référence de l'audit, si elle semble déjà corrigée.
Puis traite BLD-01 à BLD-05, OPS-01, le socle Vitest (OPS-03), OPS-02 et le postinstall Prisma (DB-03).
Contrainte : à la fin, `npm run typecheck`, `lint`, `test` et `build` passent en local, et le workflow CI
est prêt. Liste dans le Journal les avertissements ESLint restants, regroupés par règle et par lot concerné.
Vérifie le rendu de la page d'accueil (test de rendu ou `npm run build && npm start` + requête sur /).
```

### Lot 1 — Sécurité critique

```text
Lot 1 du plan : SEC-01, SEC-02, SEC-03, SEC-04, SEC-10/OPS-09.
Pour chaque faille :
1. écris d'abord un test qui reproduit l'exploitation décrite dans l'audit (il doit échouer) ;
2. corrige ;
3. le test passe.
Pour SEC-03 : propose-moi l'architecture (route d'upload, client service_role server-only, validation magic bytes,
liste des appels navigateur à migrer) AVANT de coder. Le SQL des règles Storage est un fichier à part que
j'appliquerai moi-même : n'essaie pas de te connecter à Supabase.
Pour SEC-10 : liste toutes les occurrences de mots de passe en dur (grep) avant de supprimer quoi que ce soit.
À la fin : donne-moi la liste exacte des actions 👤 à faire (ordre, commandes, où cliquer).
```

### Lot 2 — Socle API

```text
Lot 2 du plan : BUG-06, ERR-08 + BUG-09c, SEC-05, SEC-06, SEC-11, SEC-14/DB-10, SEC-17.
Commence par BUG-06 et ERR-08 : ce sont des changements transverses.
- Fais l'inventaire de toutes les routes utilisant withAuth/withAdmin et de tous les composants qui lisent
  `data.message` ou `data.error` ; montre-moi le tableau avant de migrer.
- Propose UN format de réponse API (le plus proche de l'existant) et attends ma validation.
Puis migre tout, sans laisser de double format. Tests unitaires sur les wrappers d'auth, le format de réponse
et `apiFetch`/`getApiError`.
```

### Lot 3 — Parcours utilisateur

```text
Lot 3 du plan : BUG-01, 02, 03, 04, 05, 07, 08, 09, 09b, les liens de la section 7.2, puis les P1 du lot.
Méthode pour chaque bug : test de la route API qui échoue → correctif client ET serveur → test vert.
Les contrats client ↔ API sont la cause principale : pour chaque correctif, vérifie le nom ET le type de
chaque champ des deux côtés (schéma Zod, appel fetch, lecture de la réponse).
Pour BUG-02, liste d'abord toutes les fonctions du MusicPlayerProvider qui démarrent une piste.
Pour BUG-03, les réponses aux commentaires (id_parent) sont retirées de l'UI en V1.
À la fin, donne-moi une procédure de test manuel de 10 minutes couvrant les 5 parcours.
```

### Lot 4 — Compte, emails, sécurité avancée

```text
Lot 4 du plan. Ordre imposé : OPS-06/ERR-01 (lib/env.ts) → SEO-03 (lib/site-url.ts) → OPS-05 + FCT-01
(mot de passe oublié) → SEC-07 → SEC-08 → SEC-09 → SEC-20 → les P1 (SEC-12, 13, 15, 16, 18, 19, 21, 22,
vérification d'email) → préférences factices.
Mot de passe oublié : jeton aléatoire 32 octets stocké haché (SHA-256), usage unique, expiration 1 h,
réponse identique que l'email existe ou non, rate limit. Tests unitaires de toute la mécanique de jeton.
Le schéma Prisma change : génère la migration en local (base de dev) uniquement, et montre-moi le SQL.
SEC-09 : montre-moi le résultat de `npm audit --omit=dev` et ton plan avant toute montée de version majeure.
Je fournirai les clés Resend et Upstash : utilise des variables d'env documentées dans .env.example.
```

### Lot 5 — Base de données et performance

```text
Lot 5 du plan. RAPPEL : aucune commande Prisma sur la base de production.
1. DB-01 : configuration pooler/directUrl, suppression de la surcharge dans lib/prisma.ts.
2. DB-02 : rédige docs/MIGRATIONS_PROD.md (procédure pas à pas que j'exécuterai, avec sauvegarde préalable
   et commandes de vérification). Ne l'exécute pas.
3. DB-04 : migration en deux temps (dédoublonnage SQL puis @@unique) + gestion de P2002 dans les routes.
   Montre-moi le SQL de dédoublonnage avant de l'écrire dans la migration.
4. DB-05 (index), DB-08 (select sans paroles), DB-09 (N+1), pagination du catalogue (exigence du cahier
   des charges), UI-18.
5. Puis les P1 : DB-11, DB-12, DB-13, DB-06, PERF-01, PERF-03, PERF-04.
Pour PERF-01, les fonctions de données vont dans lib/data/*.ts, partagées entre generateMetadata et la page
via cache() de React, avec revalidation depuis les routes admin.
Mesure avant/après la taille de la réponse de GET /api/chansons et note-la dans le Journal.
```

### Lot 6 — Lecteur audio et état client

```text
Lot 6 du plan.
Étape 1 : extrais la logique de file d'attente de MusicPlayerProvider dans un module pur lib/player/queue.ts
(aucune dépendance React) et écris ses tests AVANT de corriger : lecture d'un titre seul, suivant/précédent,
répéter un/tout avec un seul titre, shuffle (Fisher-Yates, pas de répétition, fin de file), retrait avant/après
le titre courant, doublons.
Étape 2 : corrige BUG-10 à BUG-13 dans ce module, puis rebranche le provider.
Étape 3 : BUG-14 (séparer état et progression), BUG-14b, BUG-17 (plus aucun window.location.href interne).
Étape 4 : les P1 (BUG-15, 16, 18 à 24, ERR-02 à ERR-05).
Ne modifie pas le comportement visible du lecteur au-delà des bugs listés.
```

### Lot 7 — Interface, responsive, accessibilité

```text
Lot 7 du plan.
1. Échelle de z-index dans tailwind.config, puis composant Modal commun (Radix Dialog, déjà disponible via shadcn) :
   role dialog, aria-modal, aria-labelledby, piège de focus, Échap, scroll bloqué, 90dvh, variante bottom sheet
   sous lg. Montre-moi l'API du composant avant de migrer les modales, puis migre-les toutes (liste dans le plan).
2. UI-03, UI-04, UI-05 (safe-area iOS), UI-09b, UI-11, UI-12, A11Y-02, A11Y-03, A11Y-05.
3. Les P1 du lot.
Pour A11Y-03, calcule les ratios de contraste (petit script ou test) et donne-moi les valeurs avant/après.
Pour chaque écran modifié, vérifie à 375 px, 768 px, 1024 px et 1440 px, en clair et en sombre
(Playwright avec captures si disponible) et signale ce que tu n'as pas pu vérifier.
```

### Lot 8 — Pages manquantes, SEO, légal

```text
Lot 8 du plan.
- Pages d'erreur (UI-10) et pages légales/institutionnelles : pour le contenu juridique, écris des GABARITS avec
  des champs [À COMPLÉTER : …] ; n'invente aucune information (éditeur, hébergeur, adresse, durée de conservation).
  Donne-moi à la fin la liste de tous les champs à compléter.
- Footer, sitemap, robots, noindex, canonicals, JSON-LD (vérifie que SEC-20 est fait avant de brancher).
- public/ : crée des visuels provisoires simples (nom JoeLyrics, turquoise du thème) en attendant les visuels définitifs.
- Dashboard admin sans chiffres en dur, paramètres du site (maintenance, nom, liens sociaux uniquement).
- LEG-01 : uniquement le mécanisme (champs de crédits sur Chanson, affichage, lien de signalement). Ne retire
  pas le téléchargement des paroles sans mon accord.
Vérifie le résultat avec le validateur de données structurées (sortie JSON-LD d'une page de chaque type dans le Journal).
```

### Lot 9 — Qualité et observabilité

```text
Lot 9 du plan.
1. Sentry (@sentry/nextjs) client + serveur, sans envoyer de données personnelles (emails, mots de passe, tokens).
2. lib/logger.ts puis remplacement des console.* (app/api d'abord), règle ESLint no-console en warn.
3. Tests E2E Playwright des 5 parcours critiques (email intercepté pour le mot de passe oublié).
4. Code mort (section 6.4) : vérifie chaque fichier avec une recherche d'imports (ou knip) avant suppression ;
   pour les deux pdf-generator, identifie celui qui est réellement résolu et teste le PDF généré.
5. Documentation : README en UTF-8, API_DOCUMENTATION.md complété, CHANGELOG corrigé (pas d'affirmation non vérifiée).
À la fin : mets à jour le tableau d'avancement du plan et donne-moi la liste des P0 restants s'il y en a.
```

### Lot 10 — Avant la mise en production

```text
Lot 10. Ne modifie pas le code sauf pour corriger un bug bloquant que je te signale.
1. Reprends la checklist de la section 17 de l'audit et indique pour chaque point : ✅ vérifié (comment),
   ❌ non conforme (pourquoi), 👤 à vérifier par moi.
2. Lance typecheck, lint, tests unitaires, E2E, build, `npm audit --omit=dev` et donne-moi les résultats.
3. Liste toutes les tâches P0 non cochées du plan.
4. Rédige docs/MISE_EN_PRODUCTION.md : étapes de déploiement, variables d'env à renseigner, ordre des migrations,
   vérifications post-déploiement, procédure de retour arrière.
```

---

## 4. Prompts utiles en cours de route

**Reprendre un lot interrompu**
```text
Reprends le lot en cours. Lis la dernière entrée du Journal dans docs/PLAN_CORRECTION.md, fais `git status`
et `git log --oneline -10`, puis dis-moi où on en est et la prochaine tâche avant de continuer.
```

**Fin de session**
```text
On s'arrête là. Vérifie que typecheck, lint, tests et build passent, commite ce qui est terminé,
coche les cases correspondantes, ajoute l'entrée du Journal (fait / écarts / bloqué / prochaine étape)
et donne-moi le résumé en 5 lignes.
```

**Revue avant fusion d'un lot**
```text
Fais une revue de la branche courante par rapport à main, comme un relecteur exigeant :
régressions possibles, tests manquants, règles de CLAUDE.md non respectées, tâches du lot cochées sans
que le critère ✅ soit réellement vérifié. Ne corrige rien : liste les problèmes par gravité.
```

**Si Claude Code part hors périmètre**
```text
Stop. Ce changement n'est pas dans le lot en cours. Annule-le (git restore / revert du commit),
note le constat dans le Journal, et reviens à la tâche <REF>.
```
