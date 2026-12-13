import { Component, ElementRef, Input, NgZone, OnDestroy, AfterViewInit, ViewEncapsulation, inject, signal } from '@angular/core';
import { startDots } from './dots';

/** Full-screen point-cloud hero. Loads the GLB from the URL inside dots.ts (falls back to a procedural bust). */
@Component({
  selector: 'app-dots-hero',
  encapsulation: ViewEncapsulation.None,
  styleUrl: './dots-hero.css',
  template: `
  <section class="dots" data-phase="loading" [class.menu-open]="menuOpen()" (keydown.escape)="closeMenu()">
    <div class="d-stage" aria-hidden="true"></div>
    <div class="d-loader" role="progressbar" aria-label="Loading the dots" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
      <svg class="d-ring" viewBox="-110 -110 220 220"></svg><span class="d-count">000</span><span class="d-label">66,000 dots</span>
    </div>
    <a class="d-logo" href="#">{{ logo }}</a>
    <button class="d-menu-toggle" type="button" [attr.aria-expanded]="menuOpen()" aria-controls="hero-navigation" [attr.aria-label]="menuOpen() ? 'Close navigation menu' : 'Open navigation menu'" (click)="toggleMenu()">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
    </button>
    <nav id="hero-navigation" class="d-nav" [class.d-nav-open]="menuOpen()" (click)="closeMenu()"><a href="#about">About</a><a href="#experience">Experience</a><a href="#price">Skills</a><a href="#projects">Projects</a><a href="#achievements">Achievements</a><a href="#contact">Contact</a></nav>
    <h1 class="d-name">{{ name }}</h1>
    <p class="d-tag">{{ tagline }}</p>
    <p class="d-hint">Move the light</p>
  </section>`,
})
export class DotsHero implements AfterViewInit, OnDestroy {
  @Input() logo = 'DN 10';
  @Input() name = 'Diwas Neupane';
  @Input() tagline = 'Software Engineer and AI Enthusiast';
  menuOpen = signal(false);
  private host = inject(ElementRef).nativeElement as HTMLElement;
  private zone = inject(NgZone);
  private stop?: () => void;
  private dead = false;

  toggleMenu() { this.menuOpen.update(open => !open); }
  closeMenu() { this.menuOpen.set(false); }

  ngAfterViewInit() {
    // keep the render loop and pointer listeners out of Angular change detection
    this.zone.runOutsideAngular(async () => {
      const root = this.host.querySelector('.dots') as HTMLElement;
      try {
        const stop = await startDots(root);
        this.dead ? stop() : (this.stop = stop);
      } catch (e) {
        // no WebGL / init failure: drop the loader and still show the text
        console.error(e);
        root.dataset['phase'] = 'ready';
      }
    });
  }
  ngOnDestroy() { this.dead = true; this.stop?.(); }
}