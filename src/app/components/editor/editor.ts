import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Action } from '../../models/action.model';
import { CanvasRendererService } from '../../services/canvas-renderer.service';
import { ImageStateService } from '../../services/image-state.service';

interface DragState {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

@Component({
  selector: 'app-editor',
  templateUrl: './editor.html',
  styleUrl: './editor.css',
})
export class Editor {
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('mainCanvas');
  private readonly canvasWrapRef = viewChild.required<ElementRef<HTMLDivElement>>('canvasWrap');

  protected readonly imageState = inject(ImageStateService);
  private readonly renderer = inject(CanvasRendererService);

  readonly watermarkText = signal('');
  readonly tool = signal<'redact' | null>(null);
  readonly status = signal('Enter watermark text and click "Apply watermark".');

  private ctx!: CanvasRenderingContext2D;
  private cachedCtx: CanvasRenderingContext2D | null = null;
  private drag: DragState | null = null;

  private readonly boundMouseMove = (mouseEvent: MouseEvent) => this.onDragMove(mouseEvent);
  private readonly boundMouseUp = () => this.onDragEnd();
  private readonly boundTouchMove = (touchEvent: TouchEvent) => {
    touchEvent.preventDefault();
    this.onDragMoveTouch(touchEvent);
  };
  private readonly boundTouchEnd = () => this.onDragEnd();
  private readonly boundTouchStart = (touchEvent: TouchEvent) => this.onTouchStart(touchEvent);

  constructor() {
    const destroyRef = inject(DestroyRef);

    effect(() => {
      const img = this.imageState.origImg();
      const actions = this.imageState.actions();
      if (!img) return;
      const canvas = this.canvasRef().nativeElement;
      if (!this.ctx) this.ctx = canvas.getContext('2d')!;
      this.redrawCanvas(img, actions);
    });

    afterNextRender(() => {
      const canvasWrap = this.canvasWrapRef().nativeElement;
      canvasWrap.addEventListener('touchstart', this.boundTouchStart, { passive: false });
      document.addEventListener('mousemove', this.boundMouseMove);
      document.addEventListener('mouseup', this.boundMouseUp);
      document.addEventListener('touchmove', this.boundTouchMove, { passive: false });
      document.addEventListener('touchend', this.boundTouchEnd);

      destroyRef.onDestroy(() => {
        canvasWrap.removeEventListener('touchstart', this.boundTouchStart);
        document.removeEventListener('mousemove', this.boundMouseMove);
        document.removeEventListener('mouseup', this.boundMouseUp);
        document.removeEventListener('touchmove', this.boundTouchMove);
        document.removeEventListener('touchend', this.boundTouchEnd);
      });
    });
  }

  applyWatermark(): void {
    const text = this.watermarkText().trim();
    if (!text) {
      this.status.set('Please enter watermark text first.');
      return;
    }
    const seed = (Math.random() * 0x7fffffff) | 0;
    this.imageState.addAction({ type: 'watermark', text, seed });
    this.setTool(null);
    this.status.set('Watermark applied. Download or add more.');
  }

  toggleRedact(): void {
    this.setTool(this.tool() === 'redact' ? null : 'redact');
  }

  undo(): void {
    if (!this.imageState.undo()) {
      this.status.set('Nothing to undo.');
    } else {
      this.status.set('Action undone.');
    }
  }

  download(): void {
    const canvas = this.canvasRef().nativeElement;
    const downloadLink = document.createElement('a');
    downloadLink.download = 'saferlayer-protected.jpg';
    downloadLink.href = canvas.toDataURL('image/jpeg', 0.93);
    downloadLink.click();
    this.status.set('Image downloaded.');
  }

  newImage(): void {
    this.imageState.reset();
  }

  onDragStart(event: MouseEvent): void {
    if (this.tool() !== 'redact') return;
    event.preventDefault();
    const point = this.canvasPt(event);
    this.drag = { startX: point.x, startY: point.y, currentX: point.x, currentY: point.y };
  }

  private onTouchStart(event: TouchEvent): void {
    if (this.tool() !== 'redact') return;
    event.preventDefault();
    const point = this.canvasPtTouch(event);
    this.drag = { startX: point.x, startY: point.y, currentX: point.x, currentY: point.y };
  }

  private onDragMove(event: MouseEvent): void {
    if (!this.drag) return;
    const point = this.canvasPt(event);
    this.drag.currentX = point.x;
    this.drag.currentY = point.y;
    this.drawDragPreview();
  }

  private onDragMoveTouch(event: TouchEvent): void {
    if (!this.drag) return;
    const point = this.canvasPtTouch(event);
    this.drag.currentX = point.x;
    this.drag.currentY = point.y;
    this.drawDragPreview();
  }

  private drawDragPreview(): void {
    if (!this.drag || !this.cachedCtx) return;
    this.ctx.drawImage(this.cachedCtx.canvas, 0, 0);
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(
      Math.min(this.drag.startX, this.drag.currentX),
      Math.min(this.drag.startY, this.drag.currentY),
      Math.abs(this.drag.currentX - this.drag.startX),
      Math.abs(this.drag.currentY - this.drag.startY)
    );
  }

  private onDragEnd(): void {
    if (!this.drag) return;
    const left = Math.min(this.drag.startX, this.drag.currentX);
    const top = Math.min(this.drag.startY, this.drag.currentY);
    const width = Math.abs(this.drag.currentX - this.drag.startX);
    const height = Math.abs(this.drag.currentY - this.drag.startY);
    this.drag = null;
    if (width < 4 || height < 4) {
      if (this.cachedCtx) this.ctx.drawImage(this.cachedCtx.canvas, 0, 0);
      return;
    }
    this.imageState.addAction({ type: 'redact', left, top, width, height });
    this.status.set('Area redacted. Draw another or download.');
  }

  private setTool(newTool: 'redact' | null): void {
    this.tool.set(newTool);
    this.status.set(
      newTool === 'redact'
        ? 'Redact mode: click and drag to black out an area. Click "Redact area" again to exit.'
        : 'Enter watermark text and click "Apply watermark".'
    );
  }

  private canvasPt(event: MouseEvent): { x: number; y: number } {
    const canvas = this.canvasRef().nativeElement;
    const canvasRect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - canvasRect.left) * (canvas.width / canvasRect.width),
      y: (event.clientY - canvasRect.top) * (canvas.height / canvasRect.height),
    };
  }

  private canvasPtTouch(event: TouchEvent): { x: number; y: number } {
    const canvas = this.canvasRef().nativeElement;
    const canvasRect = canvas.getBoundingClientRect();
    const touch = event.touches[0];
    return {
      x: (touch.clientX - canvasRect.left) * (canvas.width / canvasRect.width),
      y: (touch.clientY - canvasRect.top) * (canvas.height / canvasRect.height),
    };
  }

  private redrawCanvas(img: HTMLImageElement, actions: Action[]): void {
    const canvas = this.canvasRef().nativeElement;
    this.renderer.redrawAll(canvas, this.ctx, img, actions);

    if (!this.cachedCtx) {
      this.cachedCtx = document.createElement('canvas').getContext('2d')!;
    }
    this.cachedCtx.canvas.width = canvas.width;
    this.cachedCtx.canvas.height = canvas.height;
    this.cachedCtx.drawImage(canvas, 0, 0);
  }
}
