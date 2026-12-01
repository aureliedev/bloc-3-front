# Collector.shop — Front

Interface React (Vite) de Collector.shop : vitrine d'objets de collection avec catalogue, recherche, filtres par catégorie, fiche produit, panier et authentification Auth0.

## Prérequis

- [Node.js](https://nodejs.org/) 20 ou plus récent
- npm (installé avec Node.js)

Vérifier les versions :

```bash
node -v
npm -v
```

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

Puis ouvrir `.env` et renseigner les valeurs :

```env
VITE_API_URL=http://localhost:3000
VITE_AUTH0_DOMAIN=votre-tenant.eu.auth0.com
VITE_AUTH0_CLIENT_ID=votre-client-id
VITE_AUTH0_AUDIENCE=
```

> Si l'API ne répond pas, le site affiche automatiquement 6 produits de démonstration.
> Les variables `VITE_` sont visibles dans le navigateur : ne jamais y mettre de secret.

## Configurer Auth0

L'authentification (connexion, inscription, déconnexion) passe par [Auth0](https://auth0.com).

1. Créer un compte gratuit sur https://auth0.com.
2. Dans le Dashboard : **Applications > Applications > Create Application**, choisir **Single Page Web Applications**.
3. Dans l'onglet **Settings** de l'application, renseigner :
   - **Allowed Callback URLs** : `http://localhost:5173`
   - **Allowed Logout URLs** : `http://localhost:5173`
   - **Allowed Web Origins** : `http://localhost:5173`

   Puis cliquer sur **Save Changes**.
4. Copier **Domain** et **Client ID** dans `.env` (`VITE_AUTH0_DOMAIN` et `VITE_AUTH0_CLIENT_ID`).
5. *(Optionnel, pour sécuriser l'API plus tard)* : **Applications > APIs > Create API**, puis copier l'**Identifier** dans `VITE_AUTH0_AUDIENCE`.
6. Relancer `npm run dev`.

> Sans configuration Auth0, le site fonctionne en mode déconnecté : catalogue et panier restent utilisables, mais la connexion et la commande sont désactivées.
> En production, ajouter aussi l'URL du site déployé dans les trois champs de l'étape 3.

## Lancer le projet en développement

```bash
npm run dev
```

Puis ouvrir http://localhost:5173 dans le navigateur.
Après une modification du fichier `.env`, arrêter le serveur (`Ctrl + C`) et relancer `npm run dev`.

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
| `/connexion`   | Connexion et création de compte via Auth0  |
| `/profil`      | Profil de l'utilisateur connecté (page protégée) |
| `/concept`     | Présentation du concept                    |

## Rôles

| Action                                   | Visiteur (non connecté) | Membre (connecté via Auth0) |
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

Les routes du panier reçoivent le jeton Auth0 dans l'en-tête `Authorization: Bearer <token>` : le back doit le vérifier (avec `VITE_AUTH0_AUDIENCE` renseigné) et répondre `401` sans jeton valide.

> Tant que l'API ne répond pas, le front reste testable : les items de démonstration sont affichés et le panier des membres connectés est simulé dans le navigateur.

## Structure du code

```
src/
├── api/          Appels à l'API
├── auth/         Configuration Auth0 et route protégée
├── components/   Composants réutilisables (en-tête, carte produit, panier...)
├── context/      État global du panier
├── data/         Produits de démonstration et catégories
├── hooks/        Hooks React (useItems, useCart, useAuth)
├── pages/        Une page par fichier
├── utils/        Fonctions utilitaires (format des prix)
├── App.jsx       Routes de l'application
└── main.jsx      Point d'entrée
```
