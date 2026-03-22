import { bootstrapApplication } from '@angular/platform-browser';

import { appConfig } from './app/app.component.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig).catch((error) => console.error(error));
