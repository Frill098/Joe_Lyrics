# Documentation API Backend

## Base URL
`http://localhost:3000/api`

---

## 1. API Artistes

### GET /api/artistes
Liste tous les artistes avec filtres optionnels
- **Query params**: `limit`, `search`
- **Réponse**: Array d'artistes avec compteurs

### POST /api/artistes
Créer un nouvel artiste
- **Body**: `{ nom, slug, photo?, biographie?, liens_sociaux? }`
- **Réponse**: Artiste créé (201)

### GET /api/artistes/[slug]
Récupérer un artiste par slug avec albums et chansons
- **Réponse**: Artiste avec relations

### PUT /api/artistes/[slug]
Mettre à jour un artiste
- **Body**: Champs à modifier
- **Réponse**: Artiste mis à jour

### DELETE /api/artistes/[slug]
Supprimer un artiste
- **Réponse**: Message de confirmation

---

## 2. API Albums

### GET /api/albums
Liste tous les albums
- **Query params**: `limit`, `artiste_id`, `search`
- **Réponse**: Array d'albums avec artiste

### POST /api/albums
Créer un nouvel album
- **Body**: `{ id_artiste, titre, slug, annee_sortie, couverture?, description? }`
- **Réponse**: Album créé (201)

### GET /api/albums/[slug]
Récupérer un album par slug
- **Réponse**: Album avec artiste et chansons

### PUT /api/albums/[slug]
Mettre à jour un album
- **Body**: Champs à modifier
- **Réponse**: Album mis à jour

### DELETE /api/albums/[slug]
Supprimer un album
- **Réponse**: Message de confirmation

---

## 3. API Chansons

### GET /api/chansons
Liste toutes les chansons
- **Query params**: `limit`, `artiste_id`, `album_id`, `search`, `singles`
- **Réponse**: Array de chansons avec relations

### POST /api/chansons
Créer une nouvelle chanson
- **Body**: `{ id_artiste, titre, slug, id_album?, youtube_url?, lyrics_synchronises?, est_single? }`
- **Réponse**: Chanson créée (201)

### GET /api/chansons/[slug]
Récupérer une chanson par slug
- **Réponse**: Chanson avec artiste, album, commentaires

### PUT /api/chansons/[slug]
Mettre à jour une chanson
- **Body**: Champs à modifier
- **Réponse**: Chanson mise à jour

### DELETE /api/chansons/[slug]
Supprimer une chanson
- **Réponse**: Message de confirmation

---

## 4. API Utilisateurs

### GET /api/utilisateurs
Liste tous les utilisateurs (admin)
- **Query params**: `limit`
- **Réponse**: Array d'utilisateurs (sans mot de passe)

### POST /api/utilisateurs
Créer un utilisateur (inscription)
- **Body**: `{ nom, email, mot_de_passe }`
- **Réponse**: Utilisateur créé (201)
- **Note**: Hasher le mot de passe en production

### GET /api/utilisateurs/[id]
Récupérer un utilisateur par ID
- **Réponse**: Utilisateur avec commentaires, favoris, abonnements

### PUT /api/utilisateurs/[id]
Mettre à jour un utilisateur
- **Body**: `{ nom?, email?, mot_de_passe? }`
- **Réponse**: Utilisateur mis à jour

### DELETE /api/utilisateurs/[id]
Supprimer un utilisateur
- **Réponse**: Message de confirmation

---

## 5. API Articles

### GET /api/articles
Liste tous les articles
- **Query params**: `limit`, `search`
- **Réponse**: Array d'articles avec auteur

### POST /api/articles
Créer un nouvel article
- **Body**: `{ id_utilisateur, titre, slug, contenu }`
- **Réponse**: Article créé (201)

### GET /api/articles/[slug]
Récupérer un article par slug
- **Réponse**: Article avec auteur

### PUT /api/articles/[slug]
Mettre à jour un article
- **Body**: Champs à modifier
- **Réponse**: Article mis à jour

### DELETE /api/articles/[slug]
Supprimer un article
- **Réponse**: Message de confirmation

---

## 6. API Commentaires

### GET /api/commentaires
Liste tous les commentaires
- **Query params**: `chanson_id`, `utilisateur_id`, `limit`
- **Réponse**: Array de commentaires

### POST /api/commentaires
Créer un commentaire
- **Body**: `{ id_utilisateur, id_chanson, contenu }`
- **Réponse**: Commentaire créé (201)

### GET /api/commentaires/[id]
Récupérer un commentaire par ID
- **Réponse**: Commentaire avec utilisateur et chanson

### PUT /api/commentaires/[id]
Mettre à jour un commentaire
- **Body**: `{ contenu }`
- **Réponse**: Commentaire mis à jour

### DELETE /api/commentaires/[id]
Supprimer un commentaire
- **Réponse**: Message de confirmation

---

## 7. API Favoris

### GET /api/favoris
Liste les favoris d'un utilisateur
- **Query params**: `utilisateur_id` (requis), `type_cible`
- **Réponse**: Array de favoris enrichis

### POST /api/favoris
Ajouter un favori
- **Body**: `{ id_utilisateur, id_cible, type_cible }` (chanson|artiste)
- **Réponse**: Favori créé (201)

### DELETE /api/favoris
Supprimer un favori
- **Query params**: `utilisateur_id`, `id_cible`, `type_cible`
- **Réponse**: Message de confirmation

---

## 8. API Abonnements

### GET /api/abonnements
Liste les abonnements
- **Query params**: `utilisateur_id`, `artiste_id`
- **Réponse**: Array d'abonnements

### POST /api/abonnements
S'abonner à un artiste
- **Body**: `{ id_utilisateur, id_artiste }`
- **Réponse**: Abonnement créé (201)

### DELETE /api/abonnements
Se désabonner d'un artiste
- **Query params**: `utilisateur_id`, `artiste_id`
- **Réponse**: Message de confirmation

---

## 9. API Écoutes & Statistiques

### GET /api/ecoutes
Liste les écoutes
- **Query params**: `utilisateur_id`, `chanson_id`, `limit`
- **Réponse**: Array d'écoutes

### POST /api/ecoutes
Enregistrer une écoute
- **Body**: `{ id_utilisateur, id_chanson }`
- **Réponse**: Écoute créée (201)

### GET /api/stats
Statistiques de la plateforme
- **Query params**: 
  - `type=global` : Stats globales + top 10
  - `type=artiste&id=X` : Stats d'un artiste
  - `type=chanson&id=X` : Stats d'une chanson
- **Réponse**: Objet de statistiques

---

## 10. API Événements

### GET /api/evenements
Liste tous les événements
- **Query params**: `limit`, `artiste_id`, `a_venir`
- **Réponse**: Array d'événements avec artistes

### POST /api/evenements
Créer un événement
- **Body**: `{ titre, date_evenement, lieu, description?, affiche?, artiste_ids? }`
- **Réponse**: Événement créé (201)

### GET /api/evenements/[id]
Récupérer un événement par ID
- **Réponse**: Événement avec artistes

### PUT /api/evenements/[id]
Mettre à jour un événement
- **Body**: Champs à modifier
- **Réponse**: Événement mis à jour

### DELETE /api/evenements/[id]
Supprimer un événement
- **Réponse**: Message de confirmation

---

## Codes d'erreur

- **400**: Requête invalide (paramètres manquants)
- **404**: Ressource non trouvée
- **409**: Conflit (doublon, slug existant)
- **500**: Erreur serveur

## Notes importantes

1. **Sécurité**: Implémenter l'authentification JWT/NextAuth
2. **Validation**: Ajouter Zod pour valider les données
3. **Pagination**: Implémenter la pagination complète
4. **Rate limiting**: Ajouter des limites de requêtes
5. **CORS**: Configurer selon vos besoins
6. **Hashing**: Utiliser bcrypt pour les mots de passe
