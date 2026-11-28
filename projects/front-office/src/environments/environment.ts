// Production. L'URL de l'API doit être sur le même site que le front
// (cookie du refresh token SameSite=Strict) : cf. TODO-PRODUCTION.md.
export const environment = {
  production: true,
  apiBaseUrl: 'https://api.safaro.gn',
};
