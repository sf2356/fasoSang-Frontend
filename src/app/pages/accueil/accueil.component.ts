import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LucideDroplet } from '@lucide/angular'; 


/**
 * Page d'accueil publique de FasoSang.
 */
@Component({
  selector: 'app-accueil',
  standalone: true,
  imports: [CommonModule, RouterLink,LucideDroplet],
  template: `
    <!-- ===== Barre de navigation publique ===== -->
    <header class="topnav">
  <!-- Logo avec icône Lucide -->
  <a class="logo" routerLink="/accueil">
<svg lucideDroplet [size]="28" class="logo-icon"></svg>
    <strong>FasoSang</strong>
  </a>

  <div class="spacer"></div>

  <ng-container *ngIf="!auth.isLoggedIn(); else espace">
    <a class="btn btn-ghost btn-sm" routerLink="/connexion">Se connecter</a>
    <a class="btn btn-sm" routerLink="/inscription">Devenir donneur</a>
  </ng-container>

  <ng-template #espace>
    <a class="btn btn-sm" [routerLink]="auth.homeFor(auth.role)">Mon espace →</a>
  </ng-template>
</header>

    <!-- ===== Héro ===== -->
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-texte">
          <span class="hero-tag">Plateforme nationale du don de sang · Burkina Faso</span>
          <h1>Votre sang peut <em>sauver 3 vies</em> aujourd'hui.</h1>
          <p>
            FasoSang connecte les donneurs volontaires aux banques de sang :
            alertes en cas de besoin urgent près de chez vous, campagnes de collecte,
            suivi de vos dons et de votre éligibilité — en quelques clics.
          </p>
          <div class="hero-actions">
            <a class="btn btn-grand" routerLink="/inscription">🩸 Je deviens donneur</a>
            <a class="btn btn-outline btn-grand" routerLink="/connexion">J'ai déjà un compte</a>
          </div>
          <div class="hero-preuves">
            <div><strong>1 don</strong><span>= jusqu'à 3 vies sauvées</span></div>
            <div><strong>10 min</strong><span>durée moyenne d'un prélèvement</span></div>
            <div><strong>3 mois</strong><span>entre deux dons, c'est tout</span></div>
          </div>
        </div>
        <div class="hero-visuel" aria-hidden="true">
          <div class="goutte">
            <svg viewBox="0 0 24 24" width="150" height="150">
              <path fill="#ffffff" d="M12 2C8 8 5 11.5 5 15a7 7 0 0 0 14 0c0-3.5-3-7-7-13z"/>
            </svg>
          </div>
          <div class="carte-flottante cf1">🚨 Besoin urgent O- · CHU Yalgado</div>
          <div class="carte-flottante cf2">📅 Campagne · Campus UJKZ</div>
          <div class="carte-flottante cf3">✅ Vous êtes éligible au don</div>
        </div>
      </div>
    </section>

    <!-- ===== Comment ça marche ===== -->
    <section class="section">
      <h2>Comment ça marche&nbsp;?</h2>
      <p class="section-sous">Trois étapes pour devenir un héros du quotidien.</p>
      <div class="etapes">
        <div class="etape">
          <div class="etape-num">1</div>
          <div class="etape-ic">📝</div>
          <h3>Je m'inscris</h3>
          <p>Je crée mon profil donneur : groupe sanguin, localité, position GPS. Deux minutes suffisent.</p>
        </div>
        <div class="etape">
          <div class="etape-num">2</div>
          <div class="etape-ic">🔔</div>
          <h3>Je suis alerté</h3>
          <p>Quand un centre a un besoin urgent compatible avec mon groupe, je reçois une notification et un email.</p>
        </div>
        <div class="etape">
          <div class="etape-num">3</div>
          <div class="etape-ic">🩸</div>
          <h3>Je donne, je sauve</h3>
          <p>Je me rends au centre ou à une campagne près de chez moi. Mon historique et ma prochaine date de don sont suivis automatiquement.</p>
        </div>
      </div>
    </section>

    <!-- ===== Qui peut donner ===== -->
    <section class="section section-alt">
      <div class="deux-col">
        <div>
          <h2>Qui peut donner&nbsp;?</h2>
          <ul class="criteres">
            <li>✅ Avoir entre <strong>18 et 65 ans</strong></li>
            <li>✅ Peser au moins <strong>50 kg</strong></li>
            <li>✅ Être en bonne santé le jour du don</li>
            <li>✅ Respecter un délai de <strong>3 mois</strong> depuis le dernier don</li>
          </ul>
          <p class="muted">L'équipe médicale du centre vérifie votre éligibilité avant chaque prélèvement (tension, hémoglobine…).</p>
        </div>
        <div>
          <h2>Compatibilité des groupes</h2>
          <div class="compat">
            <div class="compat-ligne entete"><span>Groupe</span><span>Peut donner à</span></div>
            <div class="compat-ligne"><span class="badge badge-sang">O-</span><span>Tous les groupes — donneur universel</span></div>
            <div class="compat-ligne"><span class="badge badge-sang">O+</span><span>O+, A+, B+, AB+</span></div>
            <div class="compat-ligne"><span class="badge badge-sang">A-</span><span>A±, AB±</span></div>
            <div class="compat-ligne"><span class="badge badge-sang">A+</span><span>A+, AB+</span></div>
            <div class="compat-ligne"><span class="badge badge-sang">B-</span><span>B±, AB±</span></div>
            <div class="compat-ligne"><span class="badge badge-sang">B+</span><span>B+, AB+</span></div>
            <div class="compat-ligne"><span class="badge badge-sang">AB-</span><span>AB±</span></div>
            <div class="compat-ligne"><span class="badge badge-sang">AB+</span><span>AB+ — receveur universel</span></div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== Pour les centres ===== -->
    <section class="section">
      <div class="bande-centres">
        <div>
          <h2>🏥 Vous êtes une banque de sang&nbsp;?</h2>
          <p>
            Gérez vos campagnes de collecte, publiez des besoins urgents qui alertent
            instantanément les donneurs compatibles, enregistrez les dons et suivez
            vos statistiques en temps réel.
          </p>
        </div>
        <a class="btn btn-grand" routerLink="/inscription">Créer un compte centre</a>
      </div>
    </section>

    <!-- ===== CTA final ===== -->
    <section class="cta-final">
      <h2>Prêt à sauver des vies&nbsp;?</h2>
      <p>Rejoignez la communauté des donneurs volontaires du Burkina Faso.</p>
      <a class="btn btn-blanc btn-grand" routerLink="/inscription">🩸 Je m'inscris maintenant</a>
    </section>

    <footer class="pied">
      <span>🩸 <strong>FasoSang</strong> — Conception et développement d'une plateforme numérique innovante pour une gestion intelligente des dons de sang.</span>
      <span class="muted">NAPS 2026 · Olympiades des métiers et des compétences</span>
    </footer>
  `,
  styles: [`
    :host { display: block; background: var(--surface-1); }

    /* --- Nav publique --- */
    .topnav {
      position: sticky; top: 0; z-index: 20;
      display: flex; align-items: center; gap: .6rem;
      background: rgba(255,255,255,.92); backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border); padding: .6rem 1.4rem;
    }
    .logo { font-size: 1.15rem; color: var(--rouge); text-decoration: none; }

    /* --- Héro --- */
    .hero {
      background:
        radial-gradient(1000px 500px at 85% -10%, rgba(193,18,31,.16), transparent 60%),
        linear-gradient(160deg, #fdecec 0%, #fcfcfb 55%);
      padding: 4rem 1.4rem 3.5rem;
    }
    .hero-inner {
      max-width: 1100px; margin: 0 auto;
      display: grid; grid-template-columns: 1.2fr .8fr; gap: 2rem; align-items: center;
    }
    .hero-tag {
      display: inline-block; background: #fff; border: 1px solid #f3c2c2;
      color: var(--rouge); font-weight: 700; font-size: .78rem;
      padding: .3rem .8rem; border-radius: 999px; margin-bottom: 1rem;
      text-transform: uppercase; letter-spacing: .05em;
    }
    .hero h1 { font-size: clamp(1.9rem, 4.5vw, 3rem); line-height: 1.15; margin: 0 0 1rem; }
    .hero h1 em { color: var(--rouge); font-style: normal; }
    .hero p { color: var(--text-secondary); font-size: 1.05rem; max-width: 32rem; }
    .hero-actions { display: flex; gap: .8rem; flex-wrap: wrap; margin: 1.4rem 0 1.8rem; }
    .btn-grand { padding: .8rem 1.5rem; font-size: 1rem; border-radius: 10px; }
    .hero-preuves { display: flex; gap: 2rem; flex-wrap: wrap; }
    .hero-preuves div { display: flex; flex-direction: column; }
    .hero-preuves strong { font-size: 1.35rem; color: var(--rouge); }
    .hero-preuves span { font-size: .82rem; color: var(--text-muted); }

    .hero-visuel { position: relative; display: flex; justify-content: center; }
    .goutte {
      width: 230px; height: 230px; border-radius: 50%;
      background: linear-gradient(160deg, var(--rouge) 0%, var(--rouge-fonce) 100%);
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 24px 60px rgba(193,18,31,.35);
      animation: flotte 5s ease-in-out infinite;
    }
    .carte-flottante {
      position: absolute; background: #fff; border: 1px solid var(--border);
      border-radius: 10px; padding: .5rem .8rem; font-size: .82rem; font-weight: 600;
      box-shadow: var(--shadow); white-space: nowrap;
    }
    .cf1 { top: 4%; right: 0; animation: flotte 6s ease-in-out infinite; }
    .cf2 { bottom: 12%; left: -4%; animation: flotte 7s ease-in-out infinite reverse; }
    .cf3 { bottom: -6%; right: 8%; animation: flotte 5.5s ease-in-out infinite; }
    @keyframes flotte { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }

    /* --- Sections --- */
    .section { max-width: 1100px; margin: 0 auto; padding: 3.2rem 1.4rem; }
    .section h2 { font-size: 1.6rem; }
    .section-sous { color: var(--text-muted); margin-top: -.2rem; }
    .section-alt {
      max-width: none; background: #fff;
      border-top: 1px solid var(--border); border-bottom: 1px solid var(--border);
    }
    .section-alt .deux-col { max-width: 1100px; margin: 0 auto; }

    .etapes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.2rem; margin-top: 1.6rem; }
    .etape {
      position: relative; background: #fff; border: 1px solid var(--border);
      border-radius: var(--radius); padding: 1.6rem 1.3rem 1.3rem; box-shadow: var(--shadow);
    }
    .etape-num {
      position: absolute; top: -14px; left: 1.2rem;
      background: var(--rouge); color: #fff; font-weight: 800;
      width: 28px; height: 28px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center; font-size: .85rem;
    }
    .etape-ic { font-size: 1.8rem; margin-bottom: .4rem; }
    .etape h3 { margin: 0 0 .35rem; }
    .etape p { color: var(--text-secondary); font-size: .92rem; margin: 0; }

    .deux-col { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; }
    .criteres { list-style: none; padding: 0; margin: 1rem 0; display: flex; flex-direction: column; gap: .55rem; font-size: 1rem; }
    .compat { border: 1px solid var(--border); border-radius: 10px; overflow: hidden; background: #fff; margin-top: 1rem; }
    .compat-ligne {
      display: grid; grid-template-columns: 80px 1fr; align-items: center; gap: .8rem;
      padding: .5rem .9rem; border-bottom: 1px solid var(--border); font-size: .9rem;
    }
    .compat-ligne:last-child { border-bottom: none; }
    .compat-ligne.entete { background: #faf9f7; font-weight: 700; font-size: .78rem; text-transform: uppercase; letter-spacing: .04em; color: var(--text-muted); }

    .bande-centres {
      display: flex; align-items: center; gap: 2rem; flex-wrap: wrap;
      background: #fff; border: 1px solid var(--border); border-radius: var(--radius);
      padding: 1.8rem 2rem; box-shadow: var(--shadow);
    }
    .bande-centres div { flex: 1; min-width: 260px; }
    .bande-centres p { color: var(--text-secondary); margin-bottom: 0; }

    .cta-final {
      background: linear-gradient(135deg, var(--rouge) 0%, var(--rouge-fonce) 100%);
      color: #fff; text-align: center; padding: 3.2rem 1.4rem;
    }
    .cta-final h2 { font-size: 1.8rem; margin-bottom: .4rem; }
    .cta-final p { opacity: .9; margin-bottom: 1.4rem; }
    .btn-blanc { background: #fff; color: var(--rouge); }
    .btn-blanc:hover { background: #fdecec; }

    .pied {
      display: flex; flex-direction: column; gap: .3rem; align-items: center; text-align: center;
      padding: 1.6rem 1.4rem; font-size: .85rem; color: var(--text-secondary);
      background: var(--surface-1);
    }

    @media (max-width: 900px) {
      .hero-inner { grid-template-columns: 1fr; }
      .hero-visuel { margin-top: 2rem; }
      .etapes { grid-template-columns: 1fr; }
      .deux-col { grid-template-columns: 1fr; gap: 1.6rem; }
    }
  `]
})
export class AccueilComponent {
  constructor(public auth: AuthService) {}
}
