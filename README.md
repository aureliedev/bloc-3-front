# Collector.shop — Front

Interface React (Vite) de Collector.shop : vitrine d'objets de collection avec catalogue, recherche, filtres par catégorie, fiche produit, espace vendeur (création, modification et suppression d'items) et authentification Keycloak.

## Prérequis

| Outil                                                             | Version minimale                                             | Utilité                     |
| ----------------------------------------------------------------- | ------------------------------------------------------------ | --------------------------- |
| [Node.js](https://nodejs.org/)                                    | 20.19 (branche 20) ou 22.13 (branche 22) ; 24 convient aussi | Lancer et compiler le front |
| npm                                                               | 10 (installé avec Node.js)                                   | Installer les dépendances   |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | Docker Compose 2 (commande `docker compose`)                 | Lancer Keycloak             |

> Node.js 21 n'est pas compatible avec Vite 8.

Vérifier les versions :

```bash
node -v
npm -v
docker compose version
```

### Versions minimales des dépendances

Installées automatiquement par `npm install` (voir `package.json`) :

| Dépendance         | Version minimale |
| ------------------ | ---------------- |
| React              | 19.3.1           |
| React Router       | 7.18.7           |
| react-oidc-context | 3.3.1            |
| oidc-client-ts     | 3.5.0            |
| Vite               | 8.4.0            |
| Oxlint             | 1.94.0           |

Keycloak est fixé à la version 26.8.2 dans le `docker-compose.yml` de `bloc-3-back`.

## Installation

```bash
# 1. Cloner le dépôt
git clone https://github.com/aureliedev/bloc-3-front.git
cd bloc-3-front

# 2. Installer les dépendances
npm install

# 3. Créer le fichier d'environnement à partir du modèle
cp .env.example .env
```

Les valeurs par défaut conviennent en local :

```env
VITE_API_URL=http://localhost:3000
VITE_KEYCLOAK_URL=http://localhost:8180
VITE_KEYCLOAK_REALM=collector-shop
VITE_KEYCLOAK_CLIENT_ID=collector-front
```

> Si l'API ne répond pas, le catalogue affiche « Catalogue indisponible » et les actions vendeur un message d'erreur.
> Les variables `VITE_` sont visibles dans le navigateur : ne jamais y mettre de secret.

## Lancer Keycloak

La connexion, l'inscription et la déconnexion passent par [Keycloak](https://www.keycloak.org), lancé avec Docker depuis le dépôt `bloc-3-back` :

```bash
cd ../bloc-3-back
docker compose up -d keycloak
```

Le premier démarrage télécharge l'image, puis Keycloak met environ 30 secondes à répondre sur http://localhost:8180. Le realm `collector-shop` et le client `collector-front` sont créés automatiquement : il n'y a rien à configurer à la main.

Pour créer un compte, utiliser le bouton « Créer un compte » du site : il reçoit le rôle par défaut `acheteur`. Pour tester l'espace vendeur, se connecter avec le compte de démonstration `vendeur` (mot de passe `KEYCLOAK_SELLER_PASSWORD` du `.env` du back). La console d'administration et la remise à zéro sont décrites dans le README de `bloc-3-back`.

> Le site doit tourner sur `http://localhost:5173`, seule adresse autorisée dans Keycloak. Pour une autre adresse, l'ajouter au client `collector-front` (_Valid redirect URIs_, _Valid post logout redirect URIs_ et _Web origins_).
> Si Keycloak est arrêté, le catalogue reste consultable, mais la connexion et l'espace vendeur sont indisponibles.

## Lancer le projet en développement

```bash
npm run dev
```

Puis ouvrir http://localhost:5173 dans le navigateur.
Après une modification du fichier `.env`, arrêter le serveur (`Ctrl + C`) et relancer `npm run dev`.

## Lancer le front avec Docker

Alternative à `npm run dev`, avec la version de production servie par nginx (Node.js n'est pas nécessaire) :

```bash
docker build -t collector-front .
docker run -d --name collector-front -p 127.0.0.1:5173:8080 collector-front
```

Puis ouvrir http://localhost:5173. Garder le port 5173, seul autorisé dans Keycloak, et arrêter `npm run dev` avant.

```bash
docker rm -f collector-front    # arrêter et supprimer le conteneur
```

L'image n'utilise pas le fichier `.env` : les valeurs par défaut sont dans le `Dockerfile`. Pour en changer une, reconstruire l'image :

```bash
docker build --build-arg VITE_API_URL=https://api.exemple.fr -t collector-front .
```

## Autres commandes

| Commande          | Rôle                                                     |
| ----------------- | -------------------------------------------------------- |
| `npm run dev`     | Lance le serveur de développement                        |
| `npm run build`   | Génère la version de production dans le dossier `dist`   |
| `npm run preview` | Affiche localement la version de production (`dist`)     |
| `npm run lint`    | Vérifie le code avec Oxlint                              |
| `npm run sonar`   | Analyse le code avec SonarQube Cloud (utilisé par la CI) |
| `npm run test:e2e` | Lance les tests E2E Playwright (voir « Tests E2E »)     |

## Tests E2E

Les tests [Playwright](https://playwright.dev) du dossier `e2e/` couvrent la gestion des items par un vendeur :

- un vendeur modifie le prix d'un item (le `PUT` envoie l'item complet) et voit la nouvelle valeur ;
- un vendeur crée un item puis le supprime ;
- une saisie invalide (prix vide, négatif, plus de deux décimales ou texte, nom vide, icône trop longue) est refusée champ par champ sans appel à l'API, et un refus `403` de l'API est affiché clairement ;
- un vendeur ne voit ni « Modifier » ni « Supprimer » sur l'item d'un autre vendeur ; un admin peut modifier et supprimer cet item, et créer des items ;
- un acheteur ne voit pas les actions et obtient « Accès réservé aux vendeurs » en ouvrant directement les pages ; un visiteur est envoyé vers la connexion.

```bash
npx playwright install chromium   # une seule fois : télécharge le navigateur
npm run test:e2e
```

Les tests lancent leur propre serveur Vite sur le port 4174 et n'ont besoin ni du back ni de Keycloak : la connexion Keycloak et l'API sont simulées dans le navigateur (`e2e/mocks.js`), avec les mêmes règles de validation et de rôle que le back.

## CI - Intégration continue (GitHub Actions)

Le workflow `.github/workflows/ci.yml` se lance à chaque `push` et `pull request` :

1. **Validate frontend** : `npm ci`, lint (Oxlint), build Vite et construction de l'image Docker.
2. **End-to-end tests** : tests Playwright (voir « Tests E2E »). En cas d'échec, le rapport est disponible dans les artefacts du workflow.
3. **SonarQube analysis** : analyse du code avec SonarQube Cloud, lancée seulement si les deux jobs précédents réussissent.

L'analyse SonarQube nécessite, dans _Settings → Secrets and variables → Actions_ du dépôt GitHub :

| Nom                  | Type     | Valeur                                                      |
| -------------------- | -------- | ----------------------------------------------------------- |
| `SONAR_ORGANIZATION` | Variable | Clé de l'organisation SonarQube Cloud (pas son nom affiché) |
| `SONAR_TOKEN`        | Secret   | Jeton généré dans SonarQube Cloud                           |

Sans ces deux valeurs, l'analyse est ignorée et la CI reste verte. Le projet SonarQube (`aureliedev_bloc-3-front`, voir `sonar-project.properties`) doit exister et avoir l'analyse automatique désactivée.

## Envoyer ses modifications sur GitHub

```bash
git add .
git commit -m "Description de la modification"
git push
```

## Pages

| Adresse                      | Page                                                  |
| ---------------------------- | ----------------------------------------------------- |
| `/`                          | Accueil : recherche et filtres par catégorie          |
| `/catalogue`                 | Tous les items (bouton « Ajouter un item » si vendeur) |
| `/produit/:id`               | Détail d'un item (modifier / supprimer si vendeur)    |
| `/connexion`                 | Connexion et création de compte via Keycloak          |
| `/profil`                    | Profil de l'utilisateur connecté (page protégée)      |
| `/vendeur/items/nouveau`     | Création d'un item (rôle `vendeur`)                   |
| `/vendeur/items/:id/modifier` | Modification d'un item, prix compris (rôle `vendeur`) |
| `/concept`                   | Présentation du concept                               |

## Rôles

| Action                                | Visiteur | Acheteur (rôle par défaut) |     Vendeur (rôle `vendeur`)      | Admin (rôle `admin`) |
| ------------------------------------- | :------: | :------------------------: | :-------------------------------: | :------------------: |
| Voir les items et le détail d'un item |    ✅    |             ✅             |                ✅                 |          ✅          |
| Voir son profil                       |    ❌    |             ✅             |                ✅                 |          ✅          |
| Créer un item                         |    ❌    |             ❌             |                ✅                 |          ✅          |
| Modifier un item (dont son prix)      |    ❌    |             ❌             | ✅ ses propres items uniquement   |  ✅ tous les items   |
| Supprimer un item                     |    ❌    |             ❌             | ✅ ses propres items uniquement   |  ✅ tous les items   |

Ces règles sont celles de l'API (`bloc-3-back`, PR #10). Les rôles sont lus dans le jeton d'accès Keycloak (`realm_access.roles`) et le propriétaire d'un item est l'identifiant Keycloak (`sub`) du compte qui l'a créé. Les pages `/vendeur/...` sont ouvertes aux rôles `vendeur` et `admin`. Le front ne s'en sert que pour l'affichage (`src/utils/permissions.js`) : il masque les boutons « Modifier l'item » et « Supprimer » quand l'action n'est pas permise. C'est l'API qui refuse réellement l'action : `403` sans le rôle nécessaire, `404` quand un vendeur vise l'item d'un autre vendeur.

> Pour savoir à qui appartient un item, le front lit le champ `owner_id` renvoyé par `GET /api/items` (`null` pour un item sans propriétaire, que seul un admin peut alors modifier ou supprimer). Si ce champ est absent, le front affiche les actions à tous les vendeurs et laisse l'API refuser celles qui portent sur l'item d'un autre.

Un compte peut avoir plusieurs rôles : le compte de démonstration `admin` a `acheteur` et `admin`, le compte `vendeur` a `acheteur` et `vendeur` (voir le README de `bloc-3-back`).

## API attendue

Le front appelle `VITE_API_URL` + les routes ci-dessous (passerelle de `bloc-3-back`).
Format d'un item : `{ id, name, category, label, price, icon, description }`.

| Méthode  | Route            | Accès   | Rôle                                                                 |
| -------- | ---------------- | ------- | -------------------------------------------------------------------- |
| `GET`    | `/api/items`     | Public  | Liste des items du magasin                                           |
| `GET`    | `/api/items/:id` | Public  | Détail d'un item (`404` s'il n'existe pas)                           |
| `POST`   | `/api/items`     | Vendeur ou admin | Crée un item à partir de l'item complet en JSON ; son créateur en devient propriétaire ; renvoie `201` et l'item |
| `PUT`    | `/api/items/:id` | Admin, ou vendeur propriétaire | Remplace tous les champs de l'item (JSON complet) ; renvoie `200` et l'item, `404` si l'item appartient à un autre vendeur |
| `DELETE` | `/api/items/:id` | Admin, ou vendeur propriétaire | Supprime l'item ; renvoie `204`, `404` si un vendeur vise l'item d'un autre |

Le corps de `POST` et `PUT` contient tous les champs : `name` (≤ 120 caractères), `category` (≤ 40), `label` (≤ 80), `price` (nombre ≥ 0, deux décimales au plus), `icon` (≤ 8 caractères) et `description`. Un champ manquant ou invalide donne `400` ; le formulaire du front applique les mêmes règles avant l'envoi. Si le prix change, le back publie un événement Kafka `item.price-changed`.

Les routes d'écriture reçoivent le jeton Keycloak dans l'en-tête `Authorization: Bearer <token>` : la passerelle vérifie sa signature, son émetteur (`http://localhost:8180/realms/collector-shop`) et son audience (`collector-api`), puis répond `401` sans jeton valide et `403` sans le rôle `vendeur` ou `admin`.

## Structure du code

```
src/
├── api/          Appels à l'API
├── auth/         Configuration Keycloak, route protégée et route vendeur
├── components/   Composants réutilisables (en-tête, carte produit, formulaire d'item...)
├── context/      Notification partagée (toast)
├── data/         Catégories des filtres
├── hooks/        Hooks React (useItems, useAuth, useToast)
├── pages/        Une page par fichier
├── utils/        Fonctions utilitaires (format des prix, validation des items, messages d'erreur)
├── App.jsx       Routes de l'application
└── main.jsx      Point d'entrée
```
