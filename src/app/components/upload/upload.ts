import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FileLoaderService } from '../../services/file-loader.service';

@Component({
  selector: 'app-upload',
  templateUrl: './upload.html',
  styleUrl: './upload.css',
})
export class Upload {
  private readonly cameraInputRef = viewChild<ElementRef<HTMLInputElement>>('cameraInput');
  private readonly fileInputRef   = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');
  private readonly fileLoader     = inject(FileLoaderService);

  readonly isDragOver = signal(false);

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) this.fileLoader.load(input.files[0]);
    input.value = '';
  }

  onCameraClick(event: MouseEvent): void {
    event.stopPropagation();
    this.cameraInputRef()?.nativeElement.click();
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
    if (file) this.fileLoader.load(file);
  }

  onDropZoneClick(event: MouseEvent): void {
    if (!(event.target as Element).closest('label')) {
      this.fileInputRef().nativeElement.click();
    }
  }
}
