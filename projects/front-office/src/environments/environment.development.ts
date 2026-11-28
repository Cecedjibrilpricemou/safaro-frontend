// Développement local : API safaro-backend sur le port 3000 (http://localhost:4200
// doit figurer dans CORS_ALLOWED_ORIGINS côté backend, c'est le cas dans .env.example).
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000',
};
