import { TestBed } from '@angular/core/testing';

import { HomePage } from './home.page';

describe('HomePage', () => {
  it('affiche la marque, la question d’accueil et le slogan en français', async () => {
    await TestBed.configureTestingModule({ imports: [HomePage] }).compileComponents();
    const fixture = TestBed.createComponent(HomePage);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.home__logo')?.textContent).toBe('safaro');
    expect(element.querySelector('h1')?.textContent).toContain('Où allez-vous ?');
    expect(element.textContent).toContain('Réservez. Suivez. Arrivez.');
    expect(element.textContent).toContain('Wontanara — on voyage ensemble');
  });
});
