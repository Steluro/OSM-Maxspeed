# Base de données PostgreSQL

Cette base de données permet de stocker les limitations de
vitesse des routes OSM ainsi que l'historique des contributions
des utilisateurs.

## Prérequis

- Docker
- Docker Compose

## Lancement de la base de données

Depuis la racine de ce dossier, exécuter :

```bash
docker compose up -d
```

Le fichier `init.sql` permet de créer automatiquement les
tables lors de la première initialisation de la base.

## Connexion à PostgreSQL

```bash
docker compose exec db psql -U postgres -d osm_maxspeed
```

## Structure de la base de données

La base contient deux tables :

- `route` : informations sur les routes et leurs limitations
  de vitesse.
- `contribution` : historique des modifications des limitations
  de vitesse effectuées par les utilisateurs.

Une route peut être associée à plusieurs contributions.

## Commandes utiles

Afficher les tables :

```sql
\dt
```

Afficher la structure des tables :

```sql
\d route
\d contribution
```

Afficher les routes :

```sql
SELECT * FROM route;
```

Afficher les contributions :

```sql
SELECT * FROM contribution;
```

## Exemples d'utilisation

### Ajouter une route

```sql
INSERT INTO route (id, maxspeed, source_maxspeed, highway)
VALUES (12345, '50', 'FR:urban', 'residential');
```

### Ajouter une contribution

```sql
INSERT INTO contribution (
    route_id, user_id, maxspeed_avant, maxspeed_apres
)
VALUES (12345, 'user1', '50', '30');
```

### Modifier la limitation de vitesse d'une route

```sql
UPDATE route
SET maxspeed = '30'
WHERE id = 12345;
```

## Arrêter la base de données

```bash
docker compose down
```

Les données sont conservées dans le volume Docker.

## Réinitialiser la base de données

```bash
docker compose down -v
docker compose up -d
```

Attention : cette opération supprime toutes les données
existantes et réexécute le fichier `init.sql`.