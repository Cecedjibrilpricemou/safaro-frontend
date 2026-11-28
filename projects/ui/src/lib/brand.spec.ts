import { SAFARO_COLORS } from './brand';

// Luminance relative et rapport de contraste WCAG 2.1.
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(foreground: string, background: string): number {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

// Cahier des charges §18 : contrastes AA (4,5:1 pour le texte courant).
describe('palette Safaro — accessibilité AA', () => {
  it('texte principal anthracite sur fond ivoire', () => {
    expect(contrast(SAFARO_COLORS.anthracite, SAFARO_COLORS.ivory)).toBeGreaterThanOrEqual(4.5);
  });

  it('texte blanc sur Vert Nimba (boutons primaires, en-têtes)', () => {
    expect(contrast('#ffffff', SAFARO_COLORS.nimba)).toBeGreaterThanOrEqual(4.5);
  });

  it('texte foncé sur Or Safran (CTA)', () => {
    expect(contrast(SAFARO_COLORS.saffronInk, SAFARO_COLORS.saffron)).toBeGreaterThanOrEqual(4.5);
  });

  it('le blanc sur Or Safran est insuffisant : à ne jamais utiliser pour un CTA', () => {
    expect(contrast('#ffffff', SAFARO_COLORS.saffron)).toBeLessThan(4.5);
  });
});
