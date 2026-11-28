# TODO avant mise en production

Dettes techniques et simplifications assumées pendant le développement, à régler avant toute
mise en production. Chaque entrée dit quoi, pourquoi c'est temporaire, et ce qu'il faut faire à
la place.

## Configuration

- **URL de l'API de production provisoire** — `projects/*/src/environments/environment.ts`
  (étape F1). `https://api.safaro.gn` est une hypothèse : les domaines ne sont pas encore
  réservés (cahier des charges §24). Le front et l'API doivent être servis sur le **même site**
  (ex. `app.safaro.gn` + `api.safaro.gn`), sinon le cookie `SameSite=Strict` du refresh token
  n'est pas envoyé et la session ne peut pas être renouvelée. À fixer avec le choix des
  domaines et de l'hébergement.

## Application

- **Pas encore de PWA (service worker, manifeste, mode hors ligne)** — `projects/front-office`
  (étape F1). Le cahier des charges impose une PWA (§19) utilisable en réseau dégradé (§18). À
  ajouter (`@angular/service-worker`, manifeste aux couleurs Safaro, stratégie de cache des
  données critiques) avant le pilote, une fois les écrans de réservation livrés.
- **Accueil et tableau de bord provisoires** — `features/home` (front office) et
  `features/dashboard` (back office), étape F1. Pages vitrines sans fonctionnalité, remplacées
  par la réservation (F4) et la supervision opérateur.
- **Icônes par défaut d'Angular** — `projects/*/public/favicon.ico` (étape F1). À remplacer par
  le logo Safaro (favicon, icônes PWA 192/512 px) dès que les fichiers de marque définitifs sont
  disponibles.
