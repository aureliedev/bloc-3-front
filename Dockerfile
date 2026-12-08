# Étape 1 : compilation du site avec Node.js
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Les variables VITE_ sont intégrées au code pendant la compilation : pour les changer,
# reconstruire l'image avec --build-arg. Ne jamais y mettre de secret.
ARG VITE_API_URL=http://localhost:3000
ARG VITE_KEYCLOAK_URL=http://localhost:8180
ARG VITE_KEYCLOAK_REALM=collector-shop
ARG VITE_KEYCLOAK_CLIENT_ID=collector-front
RUN npm run build

# Étape 2 : seuls les fichiers compilés sont gardés, servis par nginx (sans droits root)
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
