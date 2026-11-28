import { TestBed } from '@angular/core/testing';

import { DashboardPage } from './dashboard.page';

describe('DashboardPage', () => {
  it('affiche l’en-tête du back office', async () => {
    await TestBed.configureTestingModule({ imports: [DashboardPage] }).compileComponents();
    const fixture = TestBed.createComponent(DashboardPage);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent).toContain(
      'Supervision des opérations',
    );
  });
});
