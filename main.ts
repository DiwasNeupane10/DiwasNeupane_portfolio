import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app.component';

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (location.hash) history.replaceState(null, '', location.pathname + location.search);
window.scrollTo(0, 0);

bootstrapApplication(AppComponent).catch(console.error);
