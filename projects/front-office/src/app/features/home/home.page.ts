import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SAFARO_SIGNATURE, SAFARO_SLOGAN } from '@safaro/ui';

/**
 * Accueil provisoire (étape F1). Remplacé à l'étape F4 par l'écran de
 * réservation : carte OpenStreetMap + panneau « Où allez-vous ? ».
 */
@Component({
  selector: 'sfo-home-page',
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly signature = SAFARO_SIGNATURE;
  protected readonly slogan = SAFARO_SLOGAN;
}
