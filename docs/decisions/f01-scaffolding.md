# Étape F1 — Scaffolding du frontend

Date : 2026-11-28
Branche : `feat/f01-scaffolding`

## Périmètre

Workspace Angular unique contenant le front office (passager) et le back office (opérateur),
trois bibliothèques partagées, session sécurisée avec l'API, thème Safaro, client API généré,
CI. Aucun écran fonctionnel : les pages d'accueil sont provisoires (cf. `TODO-PRODUCTION.md`).

## Un seul dépôt, un seul workspace

Front office et back office partagent le thème, la session et le client API. Un workspace
Angular CLI multi-projets (sans Nx) suffit : moins d'outillage, même CLI que d'habitude. Les
bibliothèques sont importées par alias `@safaro/*` résolus vers leurs **sources**
(`tsconfig.json` → `projects/*/src/public-api.ts`) plutôt que vers `dist/` : pas de build de
bibliothèque préalable, rechargement immédiat en développement.

## Versions

Angular 22.2 (stable), TypeScript 6.0, Vitest 5.1, angular-eslint 22.6. Toutes les dépendances
sont épinglées en version exacte (même règle que le backend), avec des versions publiées depuis
au moins deux semaines.

## Session sécurisée (`@safaro/core`)

Côté backend (branche `feat/frontend-secure-integration`) : CORS à liste blanche, refresh token
en cookie httpOnly `SameSite=Strict` limité à `/auth`, garde d'origine anti-CSRF.

Côté front :

- `AuthSession` garde l'access token **en mémoire** (signal). Une faille XSS ne peut pas le
  retrouver dans un stockage persistant, et il expire en 15 minutes.
- `authInterceptor` :
  - n'agit que sur les URL qui commencent exactement par `baseUrl/` (un domaine qui « prolonge »
    l'URL de l'API, comme `api.safaro.gn.evil.example`, est rejeté) : le token ne part jamais
    vers un tiers (tuiles de carte, CDN) ;
  - n'active `withCredentials` que sur `/auth/*`, seules routes qui lisent le cookie ;
  - sur un 401 hors `/auth/*`, renouvelle le token une fois puis rejoue la requête ; en cas
    d'échec, la session est vidée et l'erreur remonte.
- `TokenRefresher` mutualise les renouvellements simultanés : la rotation des refresh tokens
  côté API révoque l'ancien token à chaque usage, et réutiliser un token révoqué déclenche la
  détection de vol (révocation de **toutes** les sessions). Dix 401 simultanés doivent donc
  produire un seul appel `/auth/refresh`.
- `provideSessionRestore()` reconstruit la session au démarrage depuis le cookie, avec un
  délai maximal de 5 secondes pour ne pas bloquer l'affichage en 2G.

## Client API généré (`@safaro/api-client`)

`ng-openapi-gen` 1.1 génère des fonctions typées par opération (`authRefreshPost`, …) et les
modèles depuis `spec/openapi.json`, copie de `GET /docs/openapi.json` du backend (route ajoutée
côté backend, désactivée en production). Le code généré est versionné : le build ne dépend pas
d'un backend lancé. `npm run api:pull` récupère la spec du backend local et régénère.

## Thème (`@safaro/ui`)

Couleurs du cahier des charges (et non celles de la maquette, qui ne sert que pour la mise en
page), exposées en variables CSS `--sf-*` avec des rôles sémantiques. Police système (aucune
police téléchargée, pour le budget de poids). Un test vérifie les contrastes AA : il établit
notamment que le blanc sur Or Safran ne passe pas (2,0:1), d'où le texte `#412402` sur les CTA.

## Budgets

Front office et back office : 250 Ko d'avertissement / 300 Ko d'erreur au premier chargement
(cahier §18). État à la livraison : environ 229 Ko bruts, 64 Ko transférés.

## Vérifications effectuées

`npm run format:check`, `npm run lint`, `npm test` (core 15, ui 4, front office 2, back office 2) et `npm run build` : ✅.
