# Collector.shop — Front

Interface React (Vite) de Collector.shop : vitrine d'objets de collection avec catalogue, recherche, filtres par catégorie, fiche produit, panier et connexion simulée.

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

Puis ouvrir `.env` et renseigner l'adresse de l'API :

```env
VITE_API_URL=http://localhost:3000
```

> Si l'API ne répond pas, le site affiche automatiquement 6 produits de démonstration.
> Les variables `VITE_` sont visibles dans le navigateur : ne jamais y mettre de secret.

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
| `/catalogue`   | Tous les produits                          |
| `/produit/:id` | Détail d'un produit                        |
| `/panier`      | Panier et commande simulée                 |
| `/connexion`   | Connexion simulée (`demo@collector.shop` / `demo`) |
| `/concept`     | Présentation du concept                    |

## API attendue

Le front appelle `VITE_API_URL` + :

- `GET /api/products` : liste des produits au format
  `{ id, name, category, label, price, icon, description }`

## Structure du code

```
src/
├── api/          Appels à l'API
├── components/   Composants réutilisables (en-tête, carte produit, panier...)
├── context/      État global du panier
├── data/         Produits de démonstration et catégories
├── hooks/        Hooks React (useProducts, useCart)
├── pages/        Une page par fichier
├── utils/        Fonctions utilitaires (format des prix)
├── App.jsx       Routes de l'application
└── main.jsx      Point d'entrée
```
