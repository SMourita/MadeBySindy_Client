import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { CartService } from '../core/cart.service';
import { apiErrorMessage } from '../core/errors';
import { Address, Order } from '../core/models';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="page-hero compact"><div class="container"><span class="eyebrow">Secure mock checkout</span><h1>{{ order ? 'Payment' : 'Delivery details' }}</h1></div></section>
    <section class="section"><div class="container checkout-layout">
      <div class="checkout-main">
        @if (!cart.items.length && !order) { <div class="state-card"><h2>Your cart is empty.</h2><a routerLink="/shop" class="button primary">Go shopping</a></div> }
        @else if (!order) {
          <form class="panel form-grid" [formGroup]="addressForm" (ngSubmit)="createOrder()">
            <div class="panel-heading"><span>1</span><div><h2>Where should we send it?</h2><p>We’ll save this address with this order.</p></div></div>
            <label class="field span-2"><span>Recipient name</span><input formControlName="name" autocomplete="name"></label>
            <label class="field span-2"><span>Phone</span><input formControlName="phone" autocomplete="tel"></label>
            <label class="field span-2"><span>Address line 1</span><input formControlName="line1" autocomplete="address-line1"></label>
            <label class="field span-2"><span>Address line 2 <small>Optional</small></span><input formControlName="line2" autocomplete="address-line2"></label>
            <label class="field"><span>City</span><input formControlName="city" autocomplete="address-level2"></label>
            <label class="field"><span>Postal code</span><input formControlName="postal_code" autocomplete="postal-code"></label>
            <label class="field span-2"><span>Country code</span><input formControlName="country_code" maxlength="2" placeholder="PT"></label>
            @if (error) { <p class="form-message error span-2">{{ error }}</p> }
            <button class="button primary span-2" [disabled]="addressForm.invalid || busy">{{ busy ? 'Checking your order…' : 'Continue to payment' }}</button>
          </form>
        } @else {
          <form class="panel form-grid" [formGroup]="paymentForm" (ngSubmit)="pay()">
            <div class="panel-heading span-2"><span>2</span><div><h2>Mock payment</h2><p>No real payment is processed or stored.</p></div></div>
            <div class="test-card span-2"><strong>Test cards</strong><span><code>4242 4242 4242 4242</code> succeeds</span><span><code>4000 0000 0000 0002</code> declines</span></div>
            <label class="field span-2"><span>Cardholder</span><input formControlName="cardholder_name" autocomplete="cc-name"></label>
            <label class="field span-2"><span>Card number</span><input formControlName="card_number" inputmode="numeric" autocomplete="cc-number"></label>
            <label class="field"><span>Expiry</span><input formControlName="expiry" placeholder="MM/YY" autocomplete="cc-exp"></label>
            <label class="field"><span>CVC</span><input formControlName="cvc" inputmode="numeric" autocomplete="cc-csc"></label>
            @if (error) { <p class="form-message error span-2">{{ error }}</p> }
            <button class="button primary span-2" [disabled]="paymentForm.invalid || busy">{{ busy ? 'Processing…' : 'Pay ' + (order.total_cents / 100 | currency:'EUR') }}</button>
          </form>
        }
      </div>
      @if (cart.items.length || order) { <aside class="summary-card"><h2>Order summary</h2>@for (item of cart.items; track item.key) { <div><span>{{ item.quantity }} × {{ item.product.name }}</span><strong>{{ cart.unitPrice(item) * item.quantity / 100 | currency:'EUR' }}</strong></div> }<hr><div><span>Subtotal</span><strong>{{ (order?.subtotal_cents ?? cart.subtotal) / 100 | currency:'EUR' }}</strong></div><div><span>Flat shipping</span><strong>{{ (order?.shipping_cents ?? 500) / 100 | currency:'EUR' }}</strong></div><div class="summary-total"><span>Total</span><strong>{{ (order?.total_cents ?? cart.subtotal + 500) / 100 | currency:'EUR' }}</strong></div></aside> }
    </div></section>
  `,
})
export class CheckoutPage implements OnInit {
  private readonly fb = inject(FormBuilder); private readonly api = inject(ApiService); private readonly auth = inject(AuthService); private readonly router = inject(Router);
  readonly cart = inject(CartService); order: Order | null = null; busy = false; error = '';
  addressForm = this.fb.nonNullable.group({ name: ['', [Validators.required, Validators.minLength(2)]], phone: ['', [Validators.required, Validators.minLength(5)]], line1: ['', [Validators.required, Validators.minLength(3)]], line2: [''], city: ['', [Validators.required, Validators.minLength(2)]], postal_code: ['', [Validators.required, Validators.minLength(2)]], country_code: ['PT', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]] });
  paymentForm = this.fb.nonNullable.group({ cardholder_name: ['', [Validators.required, Validators.minLength(2)]], card_number: ['4242424242424242', [Validators.required, Validators.minLength(12)]], expiry: ['12/30', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]], cvc: ['123', [Validators.required, Validators.pattern(/^\d{3,4}$/)]] });
  ngOnInit(): void { const user = this.auth.user; if (user) this.addressForm.patchValue({ name: user.display_name }); }
  createOrder(): void { if (this.addressForm.invalid || !this.cart.items.length) return; this.busy = true; this.error = ''; const items = this.cart.items.map((item) => ({ product_id: item.product.id, quantity: item.quantity, selected_option_value_ids: item.selections.map((selection) => selection.value.id), customization_note: item.customizationNote })); this.api.createOrder(items, this.addressForm.getRawValue() as Address).subscribe({ next: (order) => { this.order = order; this.busy = false; }, error: (error) => { this.error = apiErrorMessage(error); this.busy = false; } }); }
  pay(): void { if (!this.order || this.paymentForm.invalid) return; this.busy = true; this.error = ''; const idempotencyKey = crypto.randomUUID(); this.api.pay(this.order.id, this.paymentForm.getRawValue(), idempotencyKey).subscribe({ next: (response) => { this.order = response.order; this.busy = false; if (response.payment.status === 'succeeded') { this.cart.clear(); void this.router.navigate(['/account/orders', response.order.id], { queryParams: { paid: 'true' } }); } else { this.error = 'The test card was declined. Try the successful test card.'; } }, error: (error) => { this.error = apiErrorMessage(error); this.busy = false; } }); }
}

