import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-copy">
          <span class="eyebrow">Made for your story</span>
          <h1>Ideas, shaped into something <em>uniquely yours.</em></h1>
          <p>Thoughtful 3D-printed pieces customised in the colours, sizes, and words that matter to you.</p>
          <div class="button-row">
            <a routerLink="/shop" class="button primary">Shop custom pieces</a>
            <a href="#process" class="button ghost">How it works</a>
          </div>
        </div>
        <div class="hero-art" aria-label="Decorative 3D forms">
          <div class="orb orb-one"></div><div class="orb orb-two"></div>
          <div class="display-card"><span>Designed with care</span><strong>Made for you.</strong></div>
        </div>
      </div>
    </section>
    <section class="section" id="process">
      <div class="container">
        <div class="section-heading"><span class="eyebrow">Simple by design</span><h2>Your idea, in three steps</h2></div>
        <div class="feature-grid">
          <article class="feature-card"><span>01</span><h3>Choose your piece</h3><p>Browse designs created for personalisation.</p></article>
          <article class="feature-card"><span>02</span><h3>Make it yours</h3><p>Select your options and leave the details for Sindy.</p></article>
          <article class="feature-card"><span>03</span><h3>We bring it to life</h3><p>Your order is carefully produced and prepared for delivery.</p></article>
        </div>
      </div>
    </section>
    <section class="section warm-band">
      <div class="container callout"><div><span class="eyebrow">Start creating</span><h2>Find your next one-of-a-kind piece.</h2></div><a routerLink="/shop" class="button dark">View the collection</a></div>
    </section>
  `,
})
export class HomePage {}

