import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { ImageStateService } from '../../services/image-state.service';

@Component({
  selector: 'app-upload',
  templateUrl: './upload.html',
  styleUrl: './upload.css',
})
export class Upload {
  private readonly fileInputRef = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  private readonly imageState = inject(ImageStateService);
  readonly isDragOver = signal(false);

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) this.loadFile(input.files[0]);
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave(): void {
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
    const file = event.dataTransfer?.files[0];
    if (file) this.loadFile(file);
  }

  onDropZoneClick(event: MouseEvent): void {
    if (!(event.target as Element).closest('label')) {
      this.fileInputRef().nativeElement.click();
    }
  }

  private loadFile(file: File): void {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => this.imageState.loadImage(img);
      img.src = readerEvent.target!.result as string;
    };
    reader.readAsDataURL(file);
  }
}
