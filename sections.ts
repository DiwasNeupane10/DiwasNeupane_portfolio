import { Component } from '@angular/core';
import { AnimatedText, AppImg, ContactButton, FadeDirective } from './shared';
import { ABOUT, EXPERIENCES, MARQUEE_1, MARQUEE_2, PROJECTS, SERVICES } from './data';

const pad = (i: number) => String(i + 1).padStart(2, '0');

@Component({
  selector: 'app-marquee',
  template: `
  <section class="marq">
    <div class="row row-left">
      @for (t of row1; track $index) {
        <div class="tile">
          @if (logoFor(t); as logo) { <img class="tile-logo" [class.tile-art]="isWideLogo(t)" [src]="logo" [alt]="t" loading="lazy" /> }
          <span>{{ t }}</span>
        </div>
      }
    </div>
    <div class="row row-right">
      @for (t of row2; track $index) {
        <div class="tile">
          @if (logoFor(t); as logo) { <img class="tile-logo" [class.tile-art]="isWideLogo(t)" [src]="logo" [alt]="t" loading="lazy" /> }
          <span>{{ t }}</span>
        </div>
      }
    </div>
  </section>`,
})
export class MarqueeSection {
  row1 = [...MARQUEE_1, ...MARQUEE_1, ...MARQUEE_1];
  row2 = [...MARQUEE_2, ...MARQUEE_2, ...MARQUEE_2];
  private readonly logos: Record<string, string> = {
    Python: 'assests/python.png',
    FastAPI: 'assests/fastapi.svg',
    Angular: 'assests/angular.svg',
    PostgreSQL: 'assests/postgre.png',
    RAG: 'assests/rag.jpg',
    GraphRAG: 'assests/graph%20rag.jpg',
    LangChain: 'assests/langchain.svg',
    PyTorch: 'assests/pytorch.svg',
    PySpark: 'assests/apachespark.svg',
    Playwright: 'assests/playwright.png',
    Selenium: 'assests/selenium.svg',
    Docker: 'assests/docker.png',
    Bruno: 'assests/bruno.svg',
    'Apache JMeter': 'assests/apachejmeter.svg',
    Ollama: 'assests/ollama.svg',
    Flask: 'assests/flask.svg',
    HuggingFace: 'assests/huggingface.svg',
    Unsloth: 'assests/unsloth.jpg',
    Streamlit: 'assests/streamlit.svg',
    Pandas: 'assests/pandas.svg',
    'Scikit-learn': 'assests/scikitlearn.svg',
    ChromaDB: 'assests/chroma.jpg',
    'AWS Cloud': 'assests/aws.png',
  };
  logoFor(label: string) { return this.logos[label] ?? ''; }
  isWideLogo(label: string) { return ['RAG', 'GraphRAG', 'AWS Cloud'].includes(label); }
}

@Component({
  selector: 'app-about',
  imports: [AppImg, AnimatedText, ContactButton, FadeDirective],
  template: `
  <section class="about" id="about">
    <app-img class="deco" style="top:4%;left:2%;width:clamp(100px,15vw,210px)" src="assests/moon_icon.11395d36.png" label="Moon" alt="Decorative moon" />
    <app-img class="deco" style="top:4%;right:2%;width:clamp(100px,15vw,210px);animation-delay:-2s" src="assests/lego_icon-1.703bb594.png" label="Lego" alt="Decorative Lego block" />
    <app-img class="deco" style="bottom:8%;left:5%;width:clamp(90px,13vw,180px);animation-delay:-4s" src="assests/p59_1.4659672e.png" label="Orb" alt="Decorative round icon" />
    <app-img class="deco" style="bottom:8%;right:5%;width:clamp(100px,15vw,220px);animation-delay:-1s" src="assests/Group_134-1.2e04f3ce.png" label="Geometric icon" alt="Decorative geometric icon" />
    <div class="t">
      <h2 class="big hg" [appFade]="0">About me</h2>
      <app-animated-text [text]="about" />
    </div>
    <app-contact />
  </section>`,
})
export class AboutSection { about = ABOUT; }

@Component({
  selector: 'app-experience',
  imports: [FadeDirective],
  template: `
  <section class="exp" id="experience">
    <h2 class="big hg" [appFade]="0">Experience</h2>
    <div class="experience-list">
      @for (experience of experiences; track experience.company) {
        <article class="experience-entry" [appFade]="$index * 0.12">
          <div class="experience-meta">
            <p class="experience-period">{{ experience.period }}</p>
            <h3>{{ experience.company }}</h3>
            <p class="experience-title">{{ experience.title }}</p>
            @if (experience.location) { <small>{{ experience.location }}</small> }
          </div>
          <div class="experience-details">
            <ul>@for (item of experience.items; track item) { <li>{{ item }}</li> }</ul>
            <div class="chips">@for (chip of experience.chips; track chip) { <span>{{ chip }}</span> }</div>
          </div>
        </article>
      }
    </div>
  </section>`,
})
export class ExperienceSection { experiences = EXPERIENCES; }

@Component({
  selector: 'app-services',
  imports: [FadeDirective],
  template: `
  <section class="svc" id="price">
    <h2 class="big">Skills</h2>
    <div class="list">
      @for (s of services; track s[0]) {
        <div class="it" [appFade]="$index * 0.1">
          <span class="num">{{ pad($index) }}</span>
          <div><h3>{{ s[0] }}</h3><p>{{ s[1] }}</p></div>
        </div>
      }
    </div>
  </section>`,
})
export class ServicesSection { services = SERVICES; pad = pad; }

@Component({
  selector: 'app-projects',
  imports: [FadeDirective],
  template: `
  <section class="proj" id="projects">
    <div class="project-heading" [appFade]="0">
      <p class="section-kicker">Selected work</p>
      <h2 class="big hg">Featured<br>Projects</h2>
    </div>
    <div class="project-list">
      @for (project of projects; track project.name; let i = $index) {
        <article class="project-entry" [appFade]="$index * 0.08">
          <span class="project-index">{{ pad(i) }}</span>
          <div class="project-main">
            <div class="project-topline">
              <h3>{{ project.name }}</h3>
              <a class="project-link" [href]="project.url" target="_blank" rel="noopener noreferrer">
                {{ project.linkText }} <span aria-hidden="true">↗</span>
              </a>
            </div>
            <p class="project-tech">{{ project.tech }}</p>
            <p class="project-description">{{ project.description }}</p>
            <ul class="project-features">
              @for (feature of project.features; track feature) { <li>{{ feature }}</li> }
            </ul>
          </div>
        </article>
      }
    </div>
  </section>`,
})
export class ProjectsSection {
  projects = PROJECTS;
  pad = pad;
}

@Component({
  selector: 'app-achievements',
  imports: [FadeDirective],
  template: `
  <section class="achievements" id="achievements">
    <div class="achievement-heading" [appFade]="0">
      <p class="section-kicker">Recognition</p>
      <h2 class="big hg">Achievements</h2>
    </div>
    <div class="achievement-grid">
      @for (item of items; track item.title) {
        <article class="achievement-item" [appFade]="$index * 0.08">
          <div>
            <h3>{{ item.title }}</h3>
            <p class="achievement-org">{{ item.org }}</p>
            <p class="achievement-detail">{{ item.detail }}</p>
          </div>
        </article>
      }
    </div>
  </section>`,
})
export class AchievementsSection {
  items = [
    { title: 'Player of the Tournament 2025', org: 'CSIT Association of Nepal', detail: 'Futsal, top individual award at the annual tournament.' },
    { title: 'Runner-Up: Csitians Goalfest 2024', org: 'CSIT Association of Nepal', detail: 'Competed against teams from CS colleges across Nepal.' },
    { title: '3rd Place: Math Presentation 2019', org: 'Newton-Raphson Method', detail: 'Presented an application of numerical methods.' },
    { title: 'Event Coordinator 2024', org: 'Orchid International College', detail: 'Coordinated logistics, scheduling, and teams for the Futsal Tournament.' },
  ];
}

@Component({
  selector: 'app-contact-section',
  imports: [FadeDirective],
  template: `
  <section class="contact-section" id="contact">
    <div class="contact-layout">
      <div class="contact-content">
        <p class="section-kicker" [appFade]="0">Get in touch</p>
        <h2 class="big hg" [appFade]="0.08">Let&apos;s<br>connect</h2>
        <p class="contact-copy" [appFade]="0.16">Building AI solutions that matter, one model at a time.</p>
        <div class="contact-links" [appFade]="0.24">
          <a class="contact-link" href="mailto:dewasneupane10@gmail.com">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 7 10-7"/></svg>
            <span>dewasneupane10&#64;gmail.com</span>
          </a>
          <a class="contact-link" href="https://www.linkedin.com/in/diwas-neupane-198909352" target="_blank" rel="noreferrer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="3"/><path d="M7 10v7M7 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/></svg>
            <span>LinkedIn</span>
          </a>
          <a class="contact-link" href="https://github.com/DiwasNeupane10" target="_blank" rel="noreferrer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
            <span>GitHub</span>
          </a>
        </div>
      </div>
      <figure class="contact-portrait" [appFade]="0.2">
        <img src="assests/pfp.png" alt="Diwas Neupane" loading="lazy" />
      </figure>
    </div>
  </section>`,
})
export class ContactSection { }
