import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { apiErrorMessage } from '../core/errors';
import { Order } from '../core/models';

@Component({
  standalone: true, imports: [ReactiveFormsModule, RouterLink],
  template: `<section class="section"><div class="container account-grid"><nav class="account-nav"><a routerLink="/account">Profile</a><a routerLink="/account/orders">Orders</a></nav><div class="panel"><span class="eyebrow">Your account</span><h1>Profile</h1><form [formGroup]="form" (ngSubmit)="save()"><label class="field"><span>Display name</span><input formControlName="display_name"></label><label class="field"><span>Email</span><input [value]="auth.user?.email" disabled></label>@if (message) { <p class="form-message" [class.error]="error">{{ message }}</p> }<button class="button primary" [disabled]="form.invalid || busy">Save profile</button></form></div></div></section>`,
})
export class ProfilePage {
  readonly auth = inject(AuthService); private readonly fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({ display_name: [this.auth.user?.display_name ?? '', [Validators.required, Validators.minLength(2)]] }); busy = false; message = ''; error = false;
  save(): void { if (this.form.invalid) return; this.busy = true; this.auth.updateProfile(this.form.getRawValue().display_name).subscribe({ next: () => { this.message = 'Profile updated.'; this.error = false; this.busy = false; }, error: (error) => { this.message = apiErrorMessage(error); this.error = true; this.busy = false; } }); }
}

@Component({
  standalone: true, imports: [CommonModule, RouterLink],
  template: `<section class="section"><div class="container account-grid"><nav class="account-nav"><a routerLink="/account">Profile</a><a routerLink="/account/orders" class="active">Orders</a></nav><div><span class="eyebrow">Your creations</span><h1>Order history</h1>@if (loading) { <div class="state-card">Loading orders…</div> } @else if (error) { <div class="state-card error">{{ error }}</div> } @else if (!orders.length) { <div class="state-card"><h2>No orders yet.</h2><a routerLink="/shop" class="button primary">Browse products</a></div> } @else { <div class="order-list">@for (order of orders; track order.id) { <a [routerLink]="['/account/orders', order.id]" class="order-row"><div><span>{{ order.order_number }}</span><small>{{ order.created_at | date:'mediumDate' }} · {{ order.items.length }} item(s)</small></div><strong>{{ order.total_cents / 100 | currency:'EUR' }}</strong><span class="status" [attr.data-status]="order.status">{{ label(order.status) }}</span><b>→</b></a> }</div> }</div></div></section>`,
})
export class OrdersPage implements OnInit {
  private readonly api = inject(ApiService); orders: Order[] = []; loading = true; error = '';
  ngOnInit(): void { this.api.orders().subscribe({ next: (page) => { this.orders = page.items; this.loading = false; }, error: (error) => { this.error = apiErrorMessage(error); this.loading = false; } }); }
  label(status: string): string { return status.replaceAll('_', ' '); }
}

@Component({
  standalone: true, imports: [CommonModule, RouterLink],
  template: `<section class="section"><div class="container narrow"><a routerLink="/account/orders" class="back-link">← All orders</a>@if (paid) { <div class="success-banner"><strong>Payment successful.</strong> Sindy has received your order.</div> }@if (loading) { <div class="state-card">Loading order…</div> } @else if (error) { <div class="state-card error">{{ error }}</div> } @else if (order) { <div class="order-heading"><div><span class="eyebrow">{{ order.created_at | date:'mediumDate' }}</span><h1>{{ order.order_number }}</h1></div><span class="status large" [attr.data-status]="order.status">{{ order.status.replaceAll('_', ' ') }}</span></div><div class="order-detail-grid"><div class="panel"><h2>Your items</h2>@for (item of order.items; track item.id) { <article class="order-item"><div class="cart-thumb">@if (item.product_image_url) { <img [src]="item.product_image_url" [alt]="item.product_name"> } @else { MBS }</div><div><strong>{{ item.quantity }} × {{ item.product_name }}</strong><small>{{ item.product_sku }}</small>@for (option of item.selected_options; track option.group_name) { <span>{{ option.group_name }}: {{ option.value_label }}</span> }@if (item.customization_note) { <p>“{{ item.customization_note }}”</p> }</div><b>{{ item.unit_price_cents * item.quantity / 100 | currency:'EUR' }}</b></article> }</div><aside class="summary-card"><h2>Summary</h2><div><span>Subtotal</span><strong>{{ order.subtotal_cents / 100 | currency:'EUR' }}</strong></div><div><span>Shipping</span><strong>{{ order.shipping_cents / 100 | currency:'EUR' }}</strong></div><div class="summary-total"><span>Total</span><strong>{{ order.total_cents / 100 | currency:'EUR' }}</strong></div><hr><h3>Delivery address</h3><address>{{ order.shipping_address.name }}<br>{{ order.shipping_address.line1 }}<br>@if (order.shipping_address.line2) { {{ order.shipping_address.line2 }}<br> }{{ order.shipping_address.postal_code }} {{ order.shipping_address.city }}<br>{{ order.shipping_address.country_code }}</address></aside></div> }</div></section>`,
})
export class OrderDetailPage implements OnInit {
  private readonly api = inject(ApiService); private readonly route = inject(ActivatedRoute); order: Order | null = null; loading = true; error = ''; paid = false;
  ngOnInit(): void { this.paid = this.route.snapshot.queryParamMap.get('paid') === 'true'; this.api.order(Number(this.route.snapshot.paramMap.get('id'))).subscribe({ next: (order) => { this.order = order; this.loading = false; }, error: (error) => { this.error = apiErrorMessage(error); this.loading = false; } }); }
}

