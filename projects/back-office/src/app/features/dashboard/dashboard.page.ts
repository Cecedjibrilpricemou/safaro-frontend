import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Tableau de bord provisoire du back office. Le contenu (supervision des
 * courses, assignation des chauffeurs, KYC, litiges) arrivera par étapes,
 * réservé aux rôles OPERATOR et ADMIN.
 */
@Component({
  selector: 'sbo-dashboard-page',
  template: `
    <main class="dashboard">
      <header class="dashboard__bar">
        <p class="dashboard__logo">safaro <span>back office</span></p>
      </header>
      <section class="dashboard__content">
        <h1>Supervision des opérations</h1>
        <p>Espace réservé aux opérateurs et administrateurs Safaro.</p>
      </section>
    </main>
  `,
  styles: `
    .dashboard {
      min-height: 100dvh;
    }
    .dashboard__bar {
      padding: var(--sf-space-4) var(--sf-space-5);
      background: var(--sf-color-night);
      color: #ffffff;
    }
    .dashboard__logo {
      margin: 0;
      font-weight: 800;
    }
    .dashboard__logo span {
      font-weight: 400;
      opacity: 0.75;
    }
    .dashboard__content {
      padding: var(--sf-space-5);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {}
