# CLAUDE.md — Safaro Frontend

## Contexte du projet

Frontends de Safaro, plateforme de mobilité pour la Guinée (Conakry). Phase 1 (MVP) : courses
aéroport Gbessia ↔ ville à prix fixe garanti. Signature : « Wontanara — on voyage ensemble ».
Slogan : « Réservez. Suivez. Arrivez. »

Le cahier des charges v1.1 et les règles métier vivent dans le dépôt **safaro-backend**
(`cahier-des-charges-transport-guinee.md`, `CLAUDE.md`) : ils font foi pour toute décision
produit. Les identifiants RF-xx et S-xx y font référence.

## Applications et bibliothèques (un seul workspace Angular)

| Projet                                       | Rôle                                                               | Port dev |
| -------------------------------------------- | ------------------------------------------------------------------ | -------- |
| `projects/front-office`                      | App passager (PWA mobile d'abord) : réservation, suivi, historique | 4200     |
| `projects/back-office`                       | Outil opérateur/admin : supervision, assignation, KYC, litiges     | 4300     |
| `projects/core` (`@safaro/core`)             | Accès sécurisé à l'API, session, intercepteur                      | —        |
| `projects/ui` (`@safaro/ui`)                 | Design system : thème SCSS, couleurs, composants partagés          | —        |
| `projects/api-client` (`@safaro/api-client`) | Client typé **généré** depuis l'OpenAPI du backend                 | —        |

Les applications importent les bibliothèques par leurs alias (`@safaro/*`, résolus vers les
sources dans `tsconfig.json`) ; jamais de chemin relatif entre projets. Le back office et le
front office ne s'importent jamais l'un l'autre : tout code partagé va dans une bibliothèque.

## Stack (décisions tranchées)

- Angular 22, composants standalone, signals, zoneless, `ChangeDetectionStrategy.OnPush`.
- TypeScript `strict` + `strictTemplates`. Jamais de `any` (règle ESLint en erreur).
- SCSS + variables CSS `--sf-*` du thème Safaro. Pas de librairie UI lourde (Material,
  PrimeNG…) : budget < 300 Ko au premier chargement (cahier des charges §18, réseau 2G/3G).
  Angular CDK autorisé au besoin.
- Cartographie : OpenStreetMap + Leaflet (jamais Google Maps : coût, cahier §19).
- Tests : Vitest (`ng test`). Lint : angular-eslint. Format : Prettier.
- PWA d'abord, Capacitor (Android) ensuite.

## Identité visuelle (non négociable)

Couleurs du cahier des charges, définies dans `projects/ui/src/styles/_safaro-theme.scss` et
`projects/ui/src/lib/brand.ts` (toujours modifier les deux) :
Vert Nimba `#0B6E4F` (primaire), Or Safran `#F5A623` (CTA, texte `#412402` dessus — jamais de
blanc, contraste AA insuffisant), Nuit Conakry `#14213D` (sombre, back office, future app
chauffeur), Ivoire `#F8F7F2` (fond), Anthracite `#2B2D2F` (texte).

La maquette de référence (type « rider ») sert uniquement pour la **mise en page** (carte +
panneau en bas, liste de catégories, gros CTA). À ne PAS reprendre : ses couleurs, la
négociation de prix (± / « Raise fare » : contraire au prix verrouillé RF-03), les filtres
« Faster / Cheaper », l'écran chauffeur « Accept / Decline ».

## Règles de sécurité (non négociables)

- **Access token en mémoire uniquement** (`AuthSession`, signal). Jamais en localStorage,
  sessionStorage, IndexedDB ni cookie lisible.
- **Refresh token jamais manipulé par le JavaScript** : l'API le pose en cookie httpOnly
  `safaro_rt` (SameSite=Strict, Path=/auth) pour les clients navigateur. Les appels /auth/*
  partent avec `withCredentials` (géré par `authInterceptor`, ne pas le refaire ailleurs).
- Tout appel API passe par `HttpClient` + `authInterceptor` (fourni par `provideSafaroApi`).
  L'intercepteur n'ajoute le token qu'aux URL de l'API : ne jamais contourner ce garde-fou.
- Ne jamais afficher de prix calculé côté front : prix et disponibilités viennent de l'API
  (devis verrouillé RF-03).
- Pas de `innerHTML` / `bypassSecurityTrust*` sans justification écrite et revue.
- Aucun secret dans le front (tout ce qui est livré au navigateur est public).

## Contrat d'API

`projects/api-client/spec/openapi.json` est la copie de `GET /docs/openapi.json` du backend ;
`projects/api-client/src/lib/generated/` en est généré et **ne se modifie jamais à la main**.
Après un changement d'API côté backend : `npm run api:pull` (backend lancé en local) puis
commit de la spec et du code généré dans la même PR que la fonctionnalité qui en dépend.

## Conventions de travail

- Même workflow git que le backend :
  - une étape = une branche `feat/fXX-nom` → PR vers `develop` → merge uniquement si CI verte ;
  - ne jamais pousser directement sur `develop` ni sur `main` ;
  - ne jamais merger une PR soi-même : c'est toujours l'humain qui relit et merge.
- Commits conventionnels en anglais (`feat:`, `fix:`, `test:`, `chore:`). Code et identifiants
  en anglais ; commentaires, documentation et **textes affichés en français**.
- Structure d'une application : `core/` (garde, layout), `features/<domaine>/` (pages et
  composants d'une fonctionnalité, chargés en lazy loading), `shared/` (propre à l'app).
- Chaque étape livre ses tests. Accessibilité : contraste AA, cibles tactiles ≥ 48 px,
  `aria-*` sur les contrôles sans texte.
- **Dette technique assumée** : toute simplification délibérée est consignée dans
  `TODO-PRODUCTION.md` dans la PR qui l'introduit.
- Choix techniques de chaque étape résumés dans `docs/decisions/fXX-nom.md`.

## Plan de développement (front office d'abord)

1. **F1 — Scaffolding** : workspace, deux applications, bibliothèques, session sécurisée, thème,
   client API généré, CI.
2. **F2 — Design system** : composants de base reproduits de la maquette aux couleurs Safaro
   (bouton, carte de catégorie, panneau inférieur, champ, puce).
3. **F3 — Authentification** : téléphone → code OTP, garde de routes, déconnexion.
4. **F4 — Réservation** : carte OSM, destination (`/zones/resolve`), vol et date (RF-01), choix
   de catégorie avec prix garanti (`/fares/quote`), réservation pour autrui (RF-06),
   confirmation (`POST /rides`).
5. **F5 — Mes courses** : liste, détail, statut, annulation avec motif.
6. Ensuite : suivi temps réel (backend étape 7), paiement (étape 8), PWA hors ligne, Capacitor,
   puis le back office.

## Définition de « terminé » pour chaque étape

`npm run format:check`, `npm run lint`, `npm test` et `npm run build` verts (budgets de poids
respectés), textes en français, décisions dans `docs/decisions/`, dette dans
`TODO-PRODUCTION.md`.
