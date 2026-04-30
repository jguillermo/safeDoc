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
  sx: number;
  sy: number;
  cx: number;
  cy: number;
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

  private readonly boundMouseMove = (e: MouseEvent) => this.onDragMove(e);
  private readonly boundMouseUp = () => this.onDragEnd();
  private readonly boundTouchMove = (e: TouchEvent) => {
    e.preventDefault();
    this.onDragMoveTouch(e);
  };
  private readonly boundTouchEnd = () => this.onDragEnd();
  private readonly boundTouchStart = (e: TouchEvent) => this.onTouchStart(e);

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
      const wrap = this.canvasWrapRef().nativeElement;
      wrap.addEventListener('touchstart', this.boundTouchStart, { passive: false });
      document.addEventListener('mousemove', this.boundMouseMove);
      document.addEventListener('mouseup', this.boundMouseUp);
      document.addEventListener('touchmove', this.boundTouchMove, { passive: false });
      document.addEventListener('touchend', this.boundTouchEnd);

      destroyRef.onDestroy(() => {
        wrap.removeEventListener('touchstart', this.boundTouchStart);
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
    const a = document.createElement('a');
    a.download = 'saferlayer-protected.jpg';
    a.href = canvas.toDataURL('image/jpeg', 0.93);
    a.click();
    this.status.set('Image downloaded.');
  }

  newImage(): void {
    this.imageState.reset();
  }

  onDragStart(event: MouseEvent): void {
    if (this.tool() !== 'redact') return;
    event.preventDefault();
    const p = this.canvasPt(event);
    this.drag = { sx: p.x, sy: p.y, cx: p.x, cy: p.y };
  }

  private onTouchStart(event: TouchEvent): void {
    if (this.tool() !== 'redact') return;
    event.preventDefault();
    const p = this.canvasPtTouch(event);
    this.drag = { sx: p.x, sy: p.y, cx: p.x, cy: p.y };
  }

  private onDragMove(event: MouseEvent): void {
    if (!this.drag) return;
    const p = this.canvasPt(event);
    this.drag.cx = p.x;
    this.drag.cy = p.y;
    this.drawDragPreview();
  }

  private onDragMoveTouch(event: TouchEvent): void {
    if (!this.drag) return;
    const p = this.canvasPtTouch(event);
    this.drag.cx = p.x;
    this.drag.cy = p.y;
    this.drawDragPreview();
  }

  private drawDragPreview(): void {
    if (!this.drag || !this.cachedCtx) return;
    this.ctx.drawImage(this.cachedCtx.canvas, 0, 0);
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(
      Math.min(this.drag.sx, this.drag.cx),
      Math.min(this.drag.sy, this.drag.cy),
      Math.abs(this.drag.cx - this.drag.sx),
      Math.abs(this.drag.cy - this.drag.sy)
    );
  }

  private onDragEnd(): void {
    if (!this.drag) return;
    const x = Math.min(this.drag.sx, this.drag.cx);
    const y = Math.min(this.drag.sy, this.drag.cy);
    const w = Math.abs(this.drag.cx - this.drag.sx);
    const h = Math.abs(this.drag.cy - this.drag.sy);
    this.drag = null;
    if (w < 4 || h < 4) {
      if (this.cachedCtx) this.ctx.drawImage(this.cachedCtx.canvas, 0, 0);
      return;
    }
    this.imageState.addAction({ type: 'redact', x, y, w, h });
    this.status.set('Area redacted. Draw another or download.');
  }

  private setTool(t: 'redact' | null): void {
    this.tool.set(t);
    this.status.set(
      t === 'redact'
        ? 'Redact mode: click and drag to black out an area. Click "Redact area" again to exit.'
        : 'Enter watermark text and click "Apply watermark".'
    );
  }

  private canvasPt(event: MouseEvent): { x: number; y: number } {
    const canvas = this.canvasRef().nativeElement;
    const r = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - r.left) * (canvas.width / r.width),
      y: (event.clientY - r.top) * (canvas.height / r.height),
    };
  }

  private canvasPtTouch(event: TouchEvent): { x: number; y: number } {
    const canvas = this.canvasRef().nativeElement;
    const r = canvas.getBoundingClientRect();
    const touch = event.touches[0];
    return {
      x: (touch.clientX - r.left) * (canvas.width / r.width),
      y: (touch.clientY - r.top) * (canvas.height / r.height),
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
