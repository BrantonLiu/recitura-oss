import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { importProvidersFrom } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app/app.component';
import { HomeComponent } from './app/features/home/home.component';
import { provideZoneChangeDetection } from '@angular/core';
import { authInterceptor } from './app/core/interceptors/auth.interceptor';

bootstrapApplication(AppComponent, {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(withInterceptors([authInterceptor])),
    importProvidersFrom(
      RouterModule.forRoot([
        { path: '', component: HomeComponent, pathMatch: 'full' },
        { path: 'auth/confirm', loadComponent: () => import('./app/features/auth/auth-confirm.component').then(m => m.AuthConfirmComponent) },
        { path: 'library', loadComponent: () => import('./app/features/library/library.component').then(m => m.LibraryComponent) },
        { path: 'add', loadComponent: () => import('./app/features/add-article/add-article.component').then(m => m.AddArticleComponent) },
        { path: 'player/:id/detail', loadComponent: () => import('./app/features/player/player.component').then(m => m.PlayerComponent) },
        { path: 'player/:id', loadComponent: () => import('./app/features/player/practice.component').then(m => m.PracticeComponent) },
        { path: '**', redirectTo: '', pathMatch: 'full' }
      ])
    ),
  ],
}).catch((err) => console.error(err));
