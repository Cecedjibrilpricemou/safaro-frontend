/**
 * Palette Safaro pour le code TypeScript (couleurs de tracés et marqueurs de
 * carte, méta `theme-color`…). Doit rester identique aux variables CSS de
 * `styles/_safaro-theme.scss` : toute modification se fait dans les deux
 * fichiers. Les contrastes AA de la palette sont vérifiés par brand.spec.ts.
 */
export const SAFARO_COLORS = {
  nimba: '#0b6e4f',
  nimbaStrong: '#085041',
  nimbaSoft: '#e1f5ee',
  saffron: '#f5a623',
  saffronInk: '#412402',
  night: '#14213d',
  ivory: '#f8f7f2',
  anthracite: '#2b2d2f',
} as const;

export type SafaroColor = keyof typeof SAFARO_COLORS;

export const SAFARO_SIGNATURE = 'Wontanara — on voyage ensemble';
export const SAFARO_SLOGAN = 'Réservez. Suivez. Arrivez.';
