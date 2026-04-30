import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { EDITOR_TOOL } from './core/editor-tool';
import { BlurTool } from './tools/blur.tool';
import { RedactTool } from './tools/redact.tool';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: EDITOR_TOOL, useClass: RedactTool, multi: true },
    { provide: EDITOR_TOOL, useClass: BlurTool,   multi: true },
  ]
};
