import { Component, Directive, ElementRef, HostListener, Input, OnDestroy, OnInit, AfterViewInit, inject, signal } from '@angular/core';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Scroll-in fade (replaces Framer Motion whileInView). Usage: [appFade]="0.15" */
@Directive({ selector: '[appFade]' })
export class FadeDirective implements OnInit, OnDestroy {
  @Input() appFade: string | number = 0;
  private el = inject(ElementRef).nativeElement as HTMLElement;
  private io?: IntersectionObserver;
  ngOnInit() {
    this.el.classList.add('fade');
    this.el.style.transitionDelay = `${+this.appFade || 0}s`;
    this.io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { this.el.classList.add('in'); this.io?.disconnect(); }
    }, { rootMargin: '50px' });
    this.io.observe(this.el);
  }
  ngOnDestroy() { this.io?.disconnect(); }
}

/** Magnetic hover. Put on the element that should move; its parent defines the hit area. */
@Directive({ selector: '[appMagnet]' })
export class MagnetDirective {
  @Input() padding = 150;
  @Input() strength = 3;
  private el = inject(ElementRef).nativeElement as HTMLElement;
  @HostListener('window:mousemove', ['$event'])
  move(e: MouseEvent) {
    const r = this.el.parentElement!.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const near = Math.abs(cx - e.clientX) < r.width / 2 + this.padding && Math.abs(cy - e.clientY) < r.height / 2 + this.padding;
    this.el.style.transition = near ? 'transform .3s ease-out' : 'transform .6s ease-in-out';
    this.el.style.transform = near ? `translate3d(${(e.clientX - cx) / this.strength}px,${(e.clientY - cy) / this.strength}px,0)` : 'translate3d(0,0,0)';
  }
}

/** Image slot: shows a placeholder until /images/<file> exists. Projected content replaces the label. */
@Component({
  selector: 'app-img',
  template: `
    <div #ph class="ph" [style.background]="bg"><ng-content>{{ label }}</ng-content></div>
    <img [src]="src" [alt]="alt || label" loading="lazy"
         (load)="ph.style.display = 'none'" (error)="$any($event.target).style.display = 'none'">`,
})
export class AppImg {
  @Input() src = '';
  @Input() alt = '';
  @Input() label = '';
  @Input() hue = 270;
  get bg() { return 'linear-gradient(135deg,var(--color-night,#0f110d),var(--color-tech,#7fa8a3))'; }
}

@Component({ selector: 'app-contact', template: `<a class="cta" href="mailto:dewasneupane10@gmail.com">Contact Me</a>` })
export class ContactButton { }

/** Character-by-character scroll reveal. */
@Component({
  selector: 'app-animated-text',
  template: `<p class="rev">@for (w of words; track $index) {<span class="w">@for (c of w; track $index) {<span [style.opacity]="op(c.i)">{{ c.c }}</span>}</span>}</p>`,
})
export class AnimatedText implements AfterViewInit {
  @Input() set text(t: string) {
    let i = 0;
    this.total = t.length;
    this.words = t.split(' ').map(w => { const o = [...w].map(c => ({ c, i: i++ })); i++; return o; });
  }
  words: { c: string; i: number }[][] = [];
  total = 1;
  progress = signal(0);
  private el = inject(ElementRef).nativeElement as HTMLElement;
  op(i: number) { return 0.2 + 0.8 * clamp(this.progress() * this.total - i); }
  @HostListener('window:scroll') @HostListener('window:resize')
  update() {
    const r = this.el.getBoundingClientRect(), vh = innerHeight;
    this.progress.set(clamp((vh * 0.8 - r.top) / (r.height + vh * 0.6)));
  }
  ngAfterViewInit() { this.update(); }
}
