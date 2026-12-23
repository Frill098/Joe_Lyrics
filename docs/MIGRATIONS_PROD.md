# Migrations de la base de production — procédure (DB-02)

La base de production n'a jamais été migrée proprement par `prisma migrate deploy` :
les migrations de mai 2026 y ont été appliquées à la main (ancien script
`apply-migrations.ps1`, avec des horodatages artificiels `20260502000001` à `…003`),
et l'audit signale une dérive sur `artiste.genres` (`NOT NULL`). Lancer directement
`migrate deploy` risquerait de rejouer des migrations déjà présentes et d'échouer à mi-chemin.

Chaque étape ci-dessous est à exécuter dans l'ordre. Les étapes 1 à 4 ne modifient rien.

---

## 0. Préalable de sécurité (incident du 23 décembre 2026)

`apply-migrations.ps1` contenait **le mot de passe de la base** du projet
`erzyxlywfahzjemeovdq`, publié sur un dépôt GitHub public depuis le 5 mai 2026.
Supprimer le fichier ne l'efface pas de l'historique git : **seul un changement de mot
de passe neutralise la fuite.**

> ✅ **Fait le 23 décembre 2026** : mot de passe réinitialisé par Godpeace, variables de la
> production mises à jour. Reste à contrôler les journaux (point 3).

1. Supabase → projet `erzyxlywfahzjemeovdq` → *Project Settings* → *Database* →
   *Reset database password*.
2. Mettre à jour `DATABASE_URL` et `DIRECT_URL` partout où elles sont utilisées
   (variables du projet Vercel de production, postes de développement).
3. Vérifier dans les journaux Supabase (*Logs* → *Postgres*) qu'aucune connexion
   inconnue n'a eu lieu.

## 1. Sauvegarde (OPS-08)

Supabase → *Database* → *Backups* : vérifier qu'une sauvegarde récente existe, ou en
déclencher une. Idéalement, tester une restauration sur la préproduction avant de continuer.

## 2. Fichier d'environnement local

Créer `.env.prod.local` à la racine (ignoré par git, vérifié) :

```
DATABASE_URL="postgresql://postgres.<projet>:<mot-de-passe>@aws-1-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres.<projet>:<mot-de-passe>@aws-1-eu-west-1.pooler.supabase.com:5432/postgres"
```

Toutes les commandes suivantes chargent ce fichier dans un sous-shell, sans afficher les valeurs :

```bash
( set -a; . ./.env.prod.local; set +a; <commande> )
```

## 3. Vérifier la cible

```bash
( set -a; . ./.env.prod.local; set +a
  node -e "const u=new URL(process.env.DIRECT_URL);console.log(u.hostname+':'+u.port, u.username.split('.')[1])" )
```

Le projet affiché doit être celui de la production. **Ne pas continuer sinon.**

## 4. État des migrations (lecture seule)

```bash
( set -a; . ./.env.prod.local; set +a; npx prisma migrate status )
( set -a; . ./.env.prod.local; set +a
  npx prisma migrate diff --from-url "$DIRECT_URL" --to-schema-datamodel prisma/schema.prisma --script )
```

Noter la liste des migrations « not yet applied » et le SQL de différence (ce qu'il
faudrait pour aligner la base sur le schéma actuel ; rien n'est exécuté).

## 5. Réconcilier les migrations appliquées à la main

Pour chaque migration annoncée comme non appliquée **alors que ses tables ou colonnes
existent déjà** (au minimum `20260502000001_add_historique_modifications`,
`20260502000002_add_parametres`, `20260502000003_add_notifications`) :

```bash
( set -a; . ./.env.prod.local; set +a; npx prisma migrate resolve --applied <nom_de_la_migration> )
```

Ne marquer comme appliquée **que** ce qui est réellement présent en base (vérifier dans
Supabase → *Table editor*). Une migration absente doit rester en attente : `deploy` l'appliquera.

## 6. Corriger la dérive `genres`

Si l'étape 4 montre que `artiste.genres` diffère du schéma (`String[] @default([])`),
appliquer la correction indiquée par `migrate diff` dans l'éditeur SQL de Supabase, puis
relancer `migrate status` : il ne doit plus signaler de dérive.

## 7. Compter les doublons (lecture seule)

La migration `20261221000000_unicite_favoris_abonnements` **supprime** les favoris et
abonnements en double (elle garde le plus ancien). Compter avant :

```sql
SELECT COALESCE(SUM(n - 1), 0) AS favoris_supprimes
FROM (SELECT COUNT(*) n FROM favori GROUP BY id_utilisateur, type_cible, id_cible HAVING COUNT(*) > 1) t;

SELECT COALESCE(SUM(n - 1), 0) AS abonnements_supprimes
FROM (SELECT COUNT(*) n FROM abonnement GROUP BY id_utilisateur, id_artiste HAVING COUNT(*) > 1) t;
```

## 8. Appliquer

```bash
( set -a; . ./.env.prod.local; set +a; npx prisma migrate deploy )
```

## 9. Vérifier

```bash
( set -a; . ./.env.prod.local; set +a; npx prisma migrate status )   # « Database schema is up to date »
```

```sql
-- Contraintes uniques (2 attendues)
SELECT indexname FROM pg_indexes WHERE indexname IN
  ('favori_id_utilisateur_type_cible_id_cible_key', 'abonnement_id_utilisateur_id_artiste_key');
-- Index trigrammes (3 attendus) et extension
SELECT indexname FROM pg_indexes WHERE indexname LIKE '%trgm_idx';
SELECT extname FROM pg_extension WHERE extname = 'pg_trgm';
```

Puis contrôler que le site de production répond (`/api/chansons?limit=2` → 200).

---

Référence : la préproduction (`gbllrhfesooluocchawi`) a été migrée selon les étapes 3, 4,
7, 8 et 9 le 23 décembre 2026 — elle n'avait pas besoin des étapes 5 et 6.
