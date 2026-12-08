# Collector.shop — Front

Interface React (Vite) de Collector.shop : vitrine d'objets de collection avec catalogue, recherche, filtres par catégorie, fiche produit, panier et authentification Keycloak.

## Prérequis

| Outil | Version minimale | Utilité |
| ----- | ---------------- | ------- |
| [Node.js](https://nodejs.org/) | 20.19 (branche 20) ou 22.13 (branche 22) ; 24 convient aussi | Lancer et compiler le front |
| npm | 10 (installé avec Node.js) | Installer les dépendances |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | Docker Compose 2 (commande `docker compose`) | Lancer Keycloak |

> Node.js 21 n'est pas compatible avec Vite 8.

Vérifier les versions :

```bash
node -v
npm -v
docker compose version
```

### Versions minimales des dépendances

Installées automatiquement par `npm install` (voir `package.json`) :

| Dépendance | Version minimale |
| ---------- | ---------------- |
| React | 19.3.1 |
| React Router | 7.18.7 |
| react-oidc-context | 3.3.1 |
| oidc-client-ts | 3.5.0 |
| Vite | 8.4.0 |
| Oxlint | 1.94.0 |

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

> Si l'API ne répond pas, le site affiche automatiquement 6 produits de démonstration.
> Les variables `VITE_` sont visibles dans le navigateur : ne jamais y mettre de secret.

## Lancer Keycloak

La connexion, l'inscription et la déconnexion passent par [Keycloak](https://www.keycloak.org), lancé avec Docker depuis le dépôt `bloc-3-back` :

```bash
cd ../bloc-3-back
docker compose up -d keycloak
```

Le premier démarrage télécharge l'image, puis Keycloak met environ 30 secondes à répondre sur http://localhost:8180. Le realm `collector-shop` et le client `collector-front` sont créés automatiquement : il n'y a rien à configurer à la main.

Pour créer un compte, utiliser le bouton « Créer un compte » du site. La console d'administration et la remise à zéro sont décrites dans le README de `bloc-3-back`.

> Le site doit tourner sur `http://localhost:5173`, seule adresse autorisée dans Keycloak. Pour une autre adresse, l'ajouter au client `collector-front` (*Valid redirect URIs*, *Valid post logout redirect URIs* et *Web origins*).
> Si Keycloak est arrêté, le catalogue reste consultable, mais la connexion et le panier sont indisponibles.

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

| Commande          | Rôle                                                   |
| ----------------- | ------------------------------------------------------ |
| `npm run dev`     | Lance le serveur de développement                      |
| `npm run build`   | Génère la version de production dans le dossier `dist` |
| `npm run preview` | Affiche localement la version de production (`dist`)   |
| `npm run lint`    | Vérifie le code avec Oxlint                            |

## Envoyer ses modifications sur GitHub

```bash
git add .
git commit -m "Description de la modification"
git push
```

## Pages

| Adresse        | Page                                       |
| -------------- | ------------------------------------------ |
| `/`            | Accueil : recherche et filtres par catégorie |
| `/catalogue`   | Tous les items                             |
| `/produit/:id` | Détail d'un item                           |
| `/panier`      | Panier et commande simulée (membres connectés) |
| `/connexion`   | Connexion et création de compte via Keycloak  |
| `/profil`      | Profil de l'utilisateur connecté (page protégée) |
| `/concept`     | Présentation du concept                    |

## Rôles

| Action                                   | Visiteur (non connecté) | Membre (connecté via Keycloak) |
| ---------------------------------------- | :---------------------: | :-------------------------: |
| Voir les items et le détail d'un item    | ✅                      | ✅                          |
| Voir son panier                          | ❌                      | ✅                          |
| Ajouter / retirer un item du panier      | ❌ (renvoie vers la connexion) | ✅                   |
| Simuler une commande                     | ❌                      | ✅                          |
| Voir son profil                          | ❌                      | ✅                          |

## API attendue

Le front appelle `VITE_API_URL` + les routes ci-dessous.
Format d'un item : `{ id, name, category, label, price, icon, description }`.

| Méthode  | Route               | Accès     | Rôle                                   |
| -------- | ------------------- | --------- | -------------------------------------- |
| `GET`    | `/api/items`        | Public    | Liste des items du magasin             |
| `GET`    | `/api/items/:id`    | Public    | Détail d'un item (404 s'il n'existe pas) |
| `GET`    | `/api/cart`         | Connecté  | Panier : `[{ id, item }]`              |
| `POST`   | `/api/cart`         | Connecté  | Ajoute un item, body `{ itemId }`, renvoie `{ id, item }` |
| `DELETE` | `/api/cart/:id`     | Connecté  | Retire une ligne du panier             |
| `DELETE` | `/api/cart`         | Connecté  | Vide le panier                         |

Les routes du panier reçoivent le jeton Keycloak dans l'en-tête `Authorization: Bearer <token>` : le back doit le vérifier (signature, émetteur `http://localhost:8180/realms/collector-shop` et audience `collector-api`) et répondre `401` sans jeton valide.

> Tant que l'API ne répond pas, le front reste testable : les items de démonstration sont affichés et le panier des membres connectés est simulé dans le navigateur.

## Structure du code

```
src/
├── api/          Appels à l'API
├── auth/         Configuration Keycloak et route protégée
├── components/   Composants réutilisables (en-tête, carte produit, panier...)
├── context/      État global du panier
├── data/         Produits de démonstration et catégories
├── hooks/        Hooks React (useItems, useCart, useAuth)
├── pages/        Une page par fichier
├── utils/        Fonctions utilitaires (format des prix)
├── App.jsx       Routes de l'application
└── main.jsx      Point d'entrée
```
