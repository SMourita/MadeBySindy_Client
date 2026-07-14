import { AsyncPipe, CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { CartService } from './core/cart.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, AsyncPipe, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header class="site-header">
      <div class="container header-inner">
        <a routerLink="/" class="brand" aria-label="Made by Sindy home">
          <span class="brand-mark">S</span>
          <span><strong>Made by Sindy</strong><small>Custom 3D creations</small></span>
        </a>
        <nav aria-label="Main navigation">
          <a routerLink="/shop" routerLinkActive="active">Shop</a>
          @if (auth.user$ | async; as user) {
            <a routerLink="/account/orders" routerLinkActive="active">Orders</a>
            <button class="link-button" (click)="logout()">Sign out</button>
          } @else {
            <a routerLink="/login" routerLinkActive="active">Sign in</a>
          }
          <a routerLink="/cart" class="cart-link" aria-label="Cart">
            Cart <span class="count">{{ cart.count }}</span>
          </a>
        </nav>
      </div>
    </header>
    <main><router-outlet /></main>
    <footer class="site-footer">
      <div class="container footer-inner">
        <div><strong>Made by Sindy</strong><p>Small-batch 3D pieces, personalised for you.</p></div>
        <a routerLink="/shop">Explore the collection</a>
      </div>
    </footer>
  `,
})
export class AppComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  private readonly router = inject(Router);

  ngOnInit(): void { this.auth.ensureUser().subscribe(); }
  logout(): void { this.auth.logout(); void this.router.navigate(['/']); }
}
