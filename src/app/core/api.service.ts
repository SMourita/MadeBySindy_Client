import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Address, Category, Order, Page, PaymentAttempt, Product,
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/v1';

  categories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.base}/categories`);
  }

  products(options: { page?: number; search?: string; category?: string } = {}): Observable<Page<Product>> {
    let params = new HttpParams().set('page', options.page ?? 1);
    if (options.search) params = params.set('search', options.search);
    if (options.category) params = params.set('category', options.category);
    return this.http.get<Page<Product>>(`${this.base}/products`, { params });
  }

  product(slug: string): Observable<Product> {
    return this.http.get<Product>(`${this.base}/products/${slug}`);
  }

  createOrder(items: Array<{
    product_id: number; quantity: number; selected_option_value_ids: number[]; customization_note: string;
  }>, shipping_address: Address): Observable<Order> {
    return this.http.post<Order>(`${this.base}/orders`, { items, shipping_address });
  }

  orders(): Observable<Page<Order>> {
    return this.http.get<Page<Order>>(`${this.base}/orders`);
  }

  order(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.base}/orders/${id}`);
  }

  pay(orderId: number, body: object, idempotencyKey: string): Observable<{ payment: PaymentAttempt; order: Order }> {
    return this.http.post<{ payment: PaymentAttempt; order: Order }>(
      `${this.base}/orders/${orderId}/payments/mock`, body, { headers: { 'Idempotency-Key': idempotencyKey } },
    );
  }

}
