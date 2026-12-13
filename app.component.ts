import { Component } from '@angular/core';
import { DotsHero } from './dots/dots-hero.component';
import { AboutSection, AchievementsSection, ContactSection, ExperienceSection, MarqueeSection, ProjectsSection, ServicesSection } from './sections';

@Component({
  selector: 'app-root',
  imports: [DotsHero, MarqueeSection, AboutSection, ExperienceSection, ServicesSection, ProjectsSection, AchievementsSection, ContactSection],
  template: `
    <app-dots-hero /><app-marquee /><app-about /><app-experience /><app-services /><app-projects /><app-achievements /><app-contact-section />
    <footer>© 2027 Diwas Neupane · Kathmandu, Nepal</footer>`,
})
export class AppComponent { }
