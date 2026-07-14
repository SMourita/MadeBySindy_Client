import { Routes } from '@angular/router';
import { authGuard } from './core/guards';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home.page').then((m) => m.HomePage), title: 'Made by Sindy' },
  { path: 'shop', loadComponent: () => import('./pages/catalog.page').then((m) => m.CatalogPage), title: 'Shop | Made by Sindy' },
  { path: 'products/:slug', loadComponent: () => import('./pages/product.page').then((m) => m.ProductPage), title: 'Product | Made by Sindy' },
  { path: 'cart', loadComponent: () => import('./pages/cart.page').then((m) => m.CartPage), title: 'Your cart | Made by Sindy' },
  { path: 'login', loadComponent: () => import('./pages/auth.pages').then((m) => m.LoginPage), title: 'Sign in | Made by Sindy' },
  { path: 'register', loadComponent: () => import('./pages/auth.pages').then((m) => m.RegisterPage), title: 'Create account | Made by Sindy' },
  { path: 'checkout', canActivate: [authGuard], loadComponent: () => import('./pages/checkout.page').then((m) => m.CheckoutPage), title: 'Checkout | Made by Sindy' },
  { path: 'account', canActivate: [authGuard], loadComponent: () => import('./pages/account.pages').then((m) => m.ProfilePage), title: 'My profile | Made by Sindy' },
  { path: 'account/orders', canActivate: [authGuard], loadComponent: () => import('./pages/account.pages').then((m) => m.OrdersPage), title: 'My orders | Made by Sindy' },
  { path: 'account/orders/:id', canActivate: [authGuard], loadComponent: () => import('./pages/account.pages').then((m) => m.OrderDetailPage), title: 'Order | Made by Sindy' },
  { path: '**', redirectTo: '' },
];
