import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CartItem, CartSelection, Product } from './models';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly storageKey = 'made-by-sindy-cart';
  private readonly itemsSubject = new BehaviorSubject<CartItem[]>(this.read());
  readonly items$ = this.itemsSubject.asObservable();

  get items(): CartItem[] { return this.itemsSubject.value; }
  get count(): number { return this.items.reduce((total, item) => total + item.quantity, 0); }
  get subtotal(): number {
    return this.items.reduce((total, item) => total + this.unitPrice(item) * item.quantity, 0);
  }

  add(product: Product, quantity: number, selections: CartSelection[], customizationNote: string): void {
    const selectionKey = selections.map((item) => item.value.id).sort((a, b) => a - b).join('-');
    const key = `${product.id}:${selectionKey}:${customizationNote.trim()}`;
    const items = [...this.items];
    const existing = items.find((item) => item.key === key);
    if (existing) existing.quantity += quantity;
    else items.push({ key, product, quantity, selections, customizationNote: customizationNote.trim() });
    this.save(items);
  }

  update(key: string, quantity: number): void {
    if (quantity < 1) return this.remove(key);
    this.save(this.items.map((item) => item.key === key ? { ...item, quantity } : item));
  }

  remove(key: string): void { this.save(this.items.filter((item) => item.key !== key)); }
  clear(): void { this.save([]); }
  unitPrice(item: CartItem): number {
    return item.product.base_price_cents + item.selections.reduce((sum, item) => sum + item.value.price_delta_cents, 0);
  }

  private save(items: CartItem[]): void {
    this.itemsSubject.next(items);
    localStorage.setItem(this.storageKey, JSON.stringify(items));
  }

  private read(): CartItem[] {
    try { return JSON.parse(localStorage.getItem(this.storageKey) ?? '[]') as CartItem[]; }
    catch { return []; }
  }
}

