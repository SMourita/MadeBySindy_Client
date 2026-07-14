import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { apiErrorMessage } from '../core/errors';

@Component({
  standalone: true, imports: [ReactiveFormsModule, RouterLink],
  template: `<section class="auth-page"><div class="auth-card"><span class="eyebrow">Welcome back</span><h1>Sign in</h1><p>Continue customising and keep track of your orders.</p><form [formGroup]="form" (ngSubmit)="submit()"><label class="field"><span>Email</span><input type="email" formControlName="email" autocomplete="email"></label><label class="field"><span>Password</span><input type="password" formControlName="password" autocomplete="current-password"></label>@if (error) { <p class="form-message error">{{ error }}</p> }<button class="button primary full" [disabled]="form.invalid || busy">{{ busy ? 'Signing in…' : 'Sign in' }}</button></form><p class="auth-switch">New here? <a routerLink="/register">Create an account</a></p></div></section>`,
})
export class LoginPage {
  private readonly fb = inject(FormBuilder); private readonly auth = inject(AuthService); private readonly router = inject(Router); private readonly route = inject(ActivatedRoute);
  form = this.fb.nonNullable.group({ email: ['', [Validators.required, Validators.email]], password: ['', Validators.required] }); error = ''; busy = false;
  submit(): void { if (this.form.invalid) return; this.busy = true; this.error = ''; this.auth.login(this.form.getRawValue()).subscribe({ next: () => void this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') ?? '/account/orders'), error: (error) => { this.error = apiErrorMessage(error); this.busy = false; } }); }
}

@Component({
  standalone: true, imports: [ReactiveFormsModule, RouterLink],
  template: `<section class="auth-page"><div class="auth-card"><span class="eyebrow">Join Made by Sindy</span><h1>Create your account</h1><p>Save your details and follow every custom order.</p><form [formGroup]="form" (ngSubmit)="submit()"><label class="field"><span>Your name</span><input formControlName="display_name" autocomplete="name"></label><label class="field"><span>Email</span><input type="email" formControlName="email" autocomplete="email"></label><label class="field"><span>Password</span><input type="password" formControlName="password" autocomplete="new-password"><small>At least 8 characters</small></label>@if (error) { <p class="form-message error">{{ error }}</p> }<button class="button primary full" [disabled]="form.invalid || busy">{{ busy ? 'Creating account…' : 'Create account' }}</button></form><p class="auth-switch">Already have an account? <a routerLink="/login">Sign in</a></p></div></section>`,
})
export class RegisterPage {
  private readonly fb = inject(FormBuilder); private readonly auth = inject(AuthService); private readonly router = inject(Router);
  form = this.fb.nonNullable.group({ display_name: ['', [Validators.required, Validators.minLength(2)]], email: ['', [Validators.required, Validators.email]], password: ['', [Validators.required, Validators.minLength(8)]] }); error = ''; busy = false;
  submit(): void { if (this.form.invalid) return; this.busy = true; this.error = ''; this.auth.register(this.form.getRawValue()).subscribe({ next: () => void this.router.navigate(['/shop']), error: (error) => { this.error = apiErrorMessage(error); this.busy = false; } }); }
}

