import { inject, Injectable } from '@angular/core';
import { ImageStateService } from './image-state.service';

@Injectable({ providedIn: 'root' })
export class FileLoaderService {
  private readonly imageState = inject(ImageStateService);

  load(file: File): void {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = ({ target }) => {
      const img = new Image();
      img.onload = () => this.imageState.loadImage(img);
      img.src = target!.result as string;
    };
    reader.readAsDataURL(file);
  }
}
