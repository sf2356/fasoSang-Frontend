import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * Racine de l'application.
 * La navigation est portée par :
 *  - la page d'accueil publique (topnav propre),
 *  - le ShellComponent (sidebar + topbar) pour les espaces connectés.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet />`
})
export class AppComponent {}
