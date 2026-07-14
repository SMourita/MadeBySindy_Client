import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { CartService } from '../core/cart.service';
import { apiErrorMessage } from '../core/errors';
import { CartSelection, OptionGroup, Product } from '../core/models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="section"><div class="container">
      <a routerLink="/shop" class="back-link">← Back to collection</a>
      @if (loading) { <div class="state-card">Loading product…</div> }
      @else if (error) { <div class="state-card error">{{ error }}</div> }
      @else if (product) {
        <div class="product-detail">
          <div class="detail-media">
            @if (product.images.length) { <img [src]="activeImage || product.images[0].url" [alt]="product.name"> }
            @else { <div class="image-placeholder large">Made by Sindy</div> }
            @if (product.images.length > 1) { <div class="thumbnails">@for (image of product.images; track image.id) { <button (click)="activeImage = image.url"><img [src]="image.url" [alt]="image.alt_text"></button> }</div> }
          </div>
          <div class="detail-copy">
            <span class="eyebrow">{{ product.category.name }}</span><h1>{{ product.name }}</h1>
            <div class="detail-price">{{ price / 100 | currency:'EUR' }} <small>Tax included</small></div>
            <p class="description">{{ product.description }}</p>
            @if (product.inventory_mode === 'stock_tracked') { <p class="stock" [class.low]="(product.stock_quantity ?? 0) < 5">{{ product.stock_quantity }} available</p> }
            @for (group of product.option_groups; track group.id) {
              <fieldset class="option-group"><legend>{{ group.name }} @if (group.is_required) { <span>*</span> }</legend>
                <div class="option-list">@for (value of group.values; track value.id) { <label [class.selected]="selected[group.id] === value.id"><input type="radio" [name]="'group-' + group.id" [value]="value.id" [(ngModel)]="selected[group.id]" (change)="recalculate()"><span>{{ value.label }}</span>@if (value.price_delta_cents) { <small>+{{ value.price_delta_cents / 100 | currency:'EUR' }}</small> }</label> }</div>
              </fieldset>
            }
            <label class="field"><span>Personalisation notes</span><textarea [(ngModel)]="note" maxlength="2000" rows="4" placeholder="Names, wording, or anything Sindy should know…"></textarea><small>{{ note.length }}/2000</small></label>
            <div class="purchase-row"><label class="quantity"><span>Qty</span><input type="number" [(ngModel)]="quantity" min="1" max="20"></label><button class="button primary grow" (click)="addToCart()" [disabled]="adding || unavailable">{{ adding ? 'Added!' : 'Add to cart' }}</button></div>
            @if (message) { <p class="form-message" [class.error]="messageError">{{ message }}</p> }
          </div>
        </div>
      }
    </div></section>
  `,
})
export class ProductPage implements OnInit {
  private readonly api = inject(ApiService); private readonly route = inject(ActivatedRoute); private readonly cart = inject(CartService);
  product: Product | null = null; selected: Record<number, number> = {}; note = ''; quantity = 1; price = 0; activeImage = ''; loading = true; error = ''; message = ''; messageError = false; adding = false;
  get unavailable(): boolean { return this.product?.inventory_mode === 'stock_tracked' && (this.product.stock_quantity ?? 0) < 1; }
  ngOnInit(): void { this.api.product(this.route.snapshot.paramMap.get('slug') ?? '').subscribe({ next: (product) => { this.product = product; this.price = product.base_price_cents; this.loading = false; }, error: (error) => { this.error = apiErrorMessage(error); this.loading = false; } }); }
  recalculate(): void { if (!this.product) return; this.price = this.product.base_price_cents + this.product.option_groups.flatMap((group) => group.values).filter((value) => Object.values(this.selected).includes(value.id)).reduce((sum, value) => sum + value.price_delta_cents, 0); }
  addToCart(): void {
    if (!this.product) return;
    const missing = this.product.option_groups.filter((group) => group.is_required && !this.selected[group.id]);
    if (missing.length) { this.message = `Choose ${missing.map((group) => group.name).join(', ')}.`; this.messageError = true; return; }
    const selections: CartSelection[] = this.product.option_groups.filter((group) => this.selected[group.id]).map((group) => ({ groupId: group.id, groupName: group.name, value: group.values.find((value) => value.id === this.selected[group.id])! }));
    this.cart.add(this.product, Math.max(1, Math.min(20, this.quantity)), selections, this.note);
    this.adding = true; this.message = 'Added to your cart.'; this.messageError = false; setTimeout(() => this.adding = false, 1200);
  }
}

