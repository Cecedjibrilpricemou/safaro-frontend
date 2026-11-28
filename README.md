# Safaro — Frontend

Front office passager et back office opérateur de **Safaro**, plateforme de mobilité de Conakry.
« Réservez. Suivez. Arrivez. » — _Wontanara, on voyage ensemble._

## Prérequis

- Node.js 22+ et npm 11
- [safaro-backend](https://github.com/Cecedjibrilpricemou/safaro-backend) lancé en local sur le
  port 3000, avec `CORS_ALLOWED_ORIGINS=http://localhost:4200,http://localhost:4300` dans son `.env`

## Démarrage

```bash
npm ci
npm start                  # front office  → http://localhost:4200
npm run start:back-office  # back office   → http://localhost:4300
```

## Scripts

| Commande               | Rôle                                                                  |
| ---------------------- | --------------------------------------------------------------------- |
| `npm test`             | Tests unitaires (Vitest) des bibliothèques et des deux applications   |
| `npm run lint`         | ESLint (angular-eslint) sur tous les projets                          |
| `npm run format:check` | Vérification Prettier                                                 |
| `npm run build`        | Build de production des deux applications (budgets de poids vérifiés) |
| `npm run api:pull`     | Récupère l'OpenAPI du backend local et régénère `@safaro/api-client`  |
| `npm run api:generate` | Régénère `@safaro/api-client` depuis la spec déjà enregistrée         |

## Organisation

```
projects/
├── front-office/   application passager (PWA)
├── back-office/    application opérateur / admin
├── core/           @safaro/core        — session sécurisée, intercepteur HTTP
├── ui/             @safaro/ui          — thème et composants Safaro
└── api-client/     @safaro/api-client  — client généré depuis l'OpenAPI du backend
```

## Sécurité de la session

L'access token reste en mémoire ; le refresh token vit dans un cookie httpOnly posé par l'API
et n'est jamais accessible au JavaScript. Détails : `CLAUDE.md` et
`docs/decisions/f01-scaffolding.md`.
