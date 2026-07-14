import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-hero compact"><div class="container"><span class="eyebrow">Your selections</span><h1>Cart</h1></div></section>
    <section class="section"><div class="container narrow">
      @if (!cart.items.length) { <div class="state-card"><h2>Your cart is waiting.</h2><p>Discover a piece and make it your own.</p><a routerLink="/shop" class="button primary">Browse the collection</a></div> }
      @else {
        <div class="cart-layout"><div class="cart-list">
          @for (item of cart.items; track item.key) { <article class="cart-item">
            <div class="cart-thumb">@if (item.product.images[0]) { <img [src]="item.product.images[0].url" [alt]="item.product.name"> } @else { <span>MBS</span> }</div>
            <div class="cart-copy"><h2>{{ item.product.name }}</h2><p>@for (selection of item.selections; track selection.groupId) { <span>{{ selection.groupName }}: {{ selection.value.label }}</span> }</p>@if (item.customizationNote) { <small>“{{ item.customizationNote }}”</small> }<button class="link-button danger" (click)="cart.remove(item.key)">Remove</button></div>
            <div class="cart-price"><strong>{{ cart.unitPrice(item) * item.quantity / 100 | currency:'EUR' }}</strong><label>Qty <input type="number" min="1" max="20" [value]="item.quantity" (change)="update(item.key, $event)"></label></div>
          </article> }
        </div><aside class="summary-card"><h2>Summary</h2><div><span>Subtotal</span><strong>{{ cart.subtotal / 100 | currency:'EUR' }}</strong></div><div><span>Shipping</span><span>Calculated at checkout</span></div><div class="summary-total"><span>Estimated total</span><strong>{{ cart.subtotal / 100 | currency:'EUR' }}</strong></div><a routerLink="/checkout" class="button primary full">Continue to checkout</a></aside></div>
      }
    </div></section>
  `,
})
export class CartPage {
  readonly cart = inject(CartService);
  update(key: string, event: Event): void { this.cart.update(key, Number((event.target as HTMLInputElement).value)); }
}

