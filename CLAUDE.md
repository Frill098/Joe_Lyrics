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
