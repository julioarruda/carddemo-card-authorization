import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

/**
 * Application shell: top navigation + routed content. Keep this component
 * free of business logic — it only provides layout.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="shell-header">
      <span class="shell-brand">Program name here</span>
      <nav>
        <a routerLink="/customers" routerLinkActive="active">Customers</a>
      </nav>
    </header>
    <main class="shell-content">
      <router-outlet />
    </main>
  `,
  styles: `
    .shell-header {
      display: flex;
      align-items: center;
      gap: 2rem;
      padding: 0.75rem 1.5rem;
      background: var(--color-surface);
      border-bottom: 1px solid var(--color-border);
    }

    .shell-brand {
      font-weight: 700;
    }

    nav a {
      margin-right: 1rem;
      color: var(--color-muted);

      &.active {
        color: var(--color-primary);
        font-weight: 600;
      }
    }

    .shell-content {
      max-width: 960px;
      margin: 0 auto;
      padding: 1.5rem;
    }
  `,
})
export class AppComponent {}
