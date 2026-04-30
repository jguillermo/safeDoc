import { Component, inject } from '@angular/core';
import { Editor } from './components/editor/editor';
import { Upload } from './components/upload/upload';
import { ImageStateService } from './services/image-state.service';

@Component({
  selector: 'app-root',
  imports: [Upload, Editor],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly imageState = inject(ImageStateService);
}
