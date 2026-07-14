import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { apiErrorMessage } from '../core/errors';
import { Category, Product } from '../core/models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="page-hero compact"><div class="container"><span class="eyebrow">The collection</span><h1>Made to mean more.</h1><p>Choose a design, then personalise the details.</p></div></section>
    <section class="section"><div class="container">
      <div class="catalog-tools">
        <label class="search-field"><span>Search</span><input [(ngModel)]="search" (keyup.enter)="load()" placeholder="Search products"></label>
        <div class="chips"><button [class.active]="!category" (click)="chooseCategory('')">All</button>@for (item of categories; track item.id) { <button [class.active]="category === item.slug" (click)="chooseCategory(item.slug)">{{ item.name }}</button> }</div>
      </div>
      @if (loading) { <div class="state-card">Loading the collection…</div> }
      @else if (error) { <div class="state-card error">{{ error }} <button (click)="load()">Try again</button></div> }
      @else if (!products.length) { <div class="state-card">No pieces matched your search.</div> }
      @else {
        <div class="product-grid">
          @for (product of products; track product.id) {
            <article class="product-card">
              <a [routerLink]="['/products', product.slug]" class="product-image">
                @if (product.images[0]) { <img [src]="product.images[0].url" [alt]="product.images[0].alt_text || product.name"> }
                @else { <span class="image-placeholder">MBS</span> }
              </a>
              <div class="product-info"><span class="muted">{{ product.category.name }}</span><h2><a [routerLink]="['/products', product.slug]">{{ product.name }}</a></h2><div class="price-row"><strong>From {{ product.base_price_cents / 100 | currency:'EUR' }}</strong><a [routerLink]="['/products', product.slug]">Customise →</a></div></div>
            </article>
          }
        </div>
        @if (pages > 1) { <div class="pagination"><button [disabled]="page === 1" (click)="go(page - 1)">Previous</button><span>Page {{ page }} of {{ pages }}</span><button [disabled]="page === pages" (click)="go(page + 1)">Next</button></div> }
      }
    </div></section>
  `,
})
export class CatalogPage implements OnInit {
  private readonly api = inject(ApiService);
  products: Product[] = []; categories: Category[] = [];
  search = ''; category = ''; page = 1; pages = 0; loading = true; error = '';
  ngOnInit(): void { this.api.categories().subscribe({ next: (items) => this.categories = items }); this.load(); }
  load(): void { this.loading = true; this.error = ''; this.api.products({ page: this.page, search: this.search, category: this.category }).subscribe({ next: (result) => { this.products = result.items; this.pages = result.pages; this.loading = false; }, error: (error) => { this.error = apiErrorMessage(error); this.loading = false; } }); }
  chooseCategory(slug: string): void { this.category = slug; this.page = 1; this.load(); }
  go(page: number): void { this.page = page; this.load(); }
}

