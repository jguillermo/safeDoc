import {
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Action, Point } from '../../models/action.model';
import { CanvasRendererService } from '../../services/canvas-renderer.service';
import { FileLoaderService } from '../../services/file-loader.service';
import { ImageStateService } from '../../services/image-state.service';

export type ActiveTool = 'redact' | 'blur' | null;

const TOOL_STATUS: Record<string, string> = {
  redact: 'Redact — click or drag to draw a black line. Press Esc to exit.',
  blur:   'Blur — paint freely over any area. Press Esc to exit.',
};

@Component({
  selector: 'app-editor',
  templateUrl: './editor.html',
  styleUrl: './editor.css',
})
export class Editor {
  private readonly canvasRef     = viewChild<ElementRef<HTMLCanvasElement>>('mainCanvas');
  private readonly overlayRef    = viewChild<ElementRef<HTMLCanvasElement>>('overlayCanvas');
  private readonly canvasWrapRef = viewChild.required<ElementRef<HTMLDivElement>>('canvasWrap');
  private readonly wmInputRef    = viewChild<ElementRef<HTMLInputElement>>('wmInput');
  private readonly fileInputRef  = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  private readonly imageState = inject(ImageStateService);
  private readonly renderer   = inject(CanvasRendererService);
  private readonly fileLoader = inject(FileLoaderService);

  protected readonly origImg = this.imageState.origImg;

  readonly watermarkText    = signal('');
  readonly tool             = signal<ActiveTool>(null);
  readonly brushSizePercent = signal(7);
  readonly status           = signal('Drop an image to get started.');
  readonly inputError       = signal(false);
  readonly isDragOver       = signal(false);

  readonly brushSizePx = computed(() => {
    const img = this.imageState.origImg();
    if (!img) return 40;
    const minDim = Math.min(img.naturalWidth, img.naturalHeight);
    return Math.max(4, Math.round(minDim * this.brushSizePercent() / 100));
  });

  private ctx!: CanvasRenderingContext2D;
  private overlayCtx!: CanvasRenderingContext2D;
  private cachedCtx: CanvasRenderingContext2D | null = null;

  private dragStart:      Point | null = null;
  private hoverPt:        Point | null = null;
  private blurDragPoints: Point[]      = [];

  private readonly watermarkSeed = (Math.random() * 0x7fffffff) | 0;

  private readonly boundMouseMove  = (e: MouseEvent) => this.onMouseMoveDoc(e);
  private readonly boundMouseUp    = () => this.onDragEnd();
  private readonly boundTouchMove  = (e: TouchEvent) => { e.preventDefault(); this.onTouchMoveDoc(e); };
  private readonly boundTouchEnd   = () => this.onDragEnd();
  private readonly boundTouchStart = (e: TouchEvent) => this.onTouchStart(e);
  private readonly boundMouseLeave = () => this.onCanvasLeave();

  constructor() {
    const destroyRef = inject(DestroyRef);

    // afterRenderEffect guarantees canvas is in the DOM before we draw.
    afterRenderEffect({
      write: () => {
        const img     = this.imageState.origImg();
        const actions = this.imageState.actions();
        const text    = this.watermarkText();
        const canvasEl = this.canvasRef()?.nativeElement;
        if (!img || !canvasEl) return;
        if (!this.ctx) this.ctx = canvasEl.getContext('2d')!;
        this.redrawCanvas(img, actions, text);
      },
    });

    afterNextRender(() => {
      const wrap = this.canvasWrapRef().nativeElement;
      wrap.addEventListener('touchstart',  this.boundTouchStart, { passive: false });
      wrap.addEventListener('mouseleave',  this.boundMouseLeave);
      document.addEventListener('mousemove',  this.boundMouseMove);
      document.addEventListener('mouseup',    this.boundMouseUp);
      document.addEventListener('touchmove',  this.boundTouchMove, { passive: false });
      document.addEventListener('touchend',   this.boundTouchEnd);

      destroyRef.onDestroy(() => {
        wrap.removeEventListener('touchstart',  this.boundTouchStart);
        wrap.removeEventListener('mouseleave',  this.boundMouseLeave);
        document.removeEventListener('mousemove',  this.boundMouseMove);
        document.removeEventListener('mouseup',    this.boundMouseUp);
        document.removeEventListener('touchmove',  this.boundTouchMove);
        document.removeEventListener('touchend',   this.boundTouchEnd);
      });
    });
  }

  // ── File upload ───────────────────────────────────────────────────────────

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) this.fileLoader.load(input.files[0]);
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
    if (file) this.fileLoader.load(file);
  }

  onDropZoneClick(event: MouseEvent): void {
    if (!(event.target as Element).closest('label')) {
      this.fileInputRef()?.nativeElement.click();
    }
  }

  // ── Clipboard paste ───────────────────────────────────────────────────────

  @HostListener('document:paste', ['$event'])
  onPaste(event: ClipboardEvent): void {
    if (this.imageState.origImg()) return;
    const items = event.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) { this.fileLoader.load(file); break; }
      }
    }
  }

  // ── Keyboard ─────────────────────────────────────────────────────────────

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.tool()) {
      this.dragStart = null;
      this.clearOverlay();
      this.tool.set(null);
      this.status.set('Tool deactivated.');
    }
  }

  // ── Tool selection ────────────────────────────────────────────────────────

  setActiveTool(newTool: NonNullable<ActiveTool>): void {
    const next: ActiveTool = this.tool() === newTool ? null : newTool;
    this.dragStart = null;
    this.clearOverlay();
    this.tool.set(next);
    this.status.set(next ? TOOL_STATUS[next] : 'Tool deactivated.');
  }

  // ── Watermark input ───────────────────────────────────────────────────────

  onWatermarkInput(value: string): void {
    this.watermarkText.set(value);
    this.clearInputError();
  }

  // ── Brush size input ──────────────────────────────────────────────────────

  onBrushSizeInput(event: Event): void {
    this.brushSizePercent.set(+(event.target as HTMLInputElement).value);
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  undo(): void {
    this.status.set(this.imageState.undo() ? 'Action undone.' : 'Nothing to undo.');
  }

  download(): void {
    if (!this.watermarkText().trim()) {
      this.inputError.set(true);
      this.wmInputRef()?.nativeElement.focus();
      return;
    }
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'saferlayer-protected.jpg';
    link.href = canvas.toDataURL('image/jpeg', 0.93);
    link.click();
    this.status.set('Image downloaded.');
  }

  newImage(): void {
    this.tool.set(null);
    this.dragStart      = null;
    this.blurDragPoints = [];
    this.watermarkText.set('');
    this.inputError.set(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.ctx        = null as any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.overlayCtx = null as any;
    this.cachedCtx  = null;
    this.imageState.reset();
    this.status.set('Drop an image to get started.');
  }

  clearInputError(): void {
    if (this.inputError()) this.inputError.set(false);
  }

  // ── Mouse / touch interaction ─────────────────────────────────────────────

  onDragStart(event: MouseEvent): void {
    if (!this.tool() || !this.imageState.origImg()) return;
    event.preventDefault();
    const pt = this.canvasPt(event);
    if (!pt) return;
    this.dragStart = pt;
    this.hoverPt   = pt;
    if (this.tool() === 'blur') this.blurDragPoints = [pt];
    this.drawOverlay();
  }

  private onTouchStart(event: TouchEvent): void {
    if (!this.tool() || !this.imageState.origImg()) return;
    event.preventDefault();
    const pt = this.canvasPtTouch(event);
    if (!pt) return;
    this.dragStart = pt;
    this.hoverPt   = pt;
    if (this.tool() === 'blur') this.blurDragPoints = [pt];
    this.drawOverlay();
  }

  private onMouseMoveDoc(event: MouseEvent): void {
    if (!this.imageState.origImg()) return;
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) return;
    const rect   = canvas.getBoundingClientRect();
    const inside = event.clientX >= rect.left && event.clientX <= rect.right
                && event.clientY >= rect.top  && event.clientY <= rect.bottom;

    if (inside || this.dragStart) {
      this.hoverPt = this.canvasPt(event);
      if (this.tool() === 'blur' && this.dragStart && this.hoverPt) {
        this.appendBlurPoint(this.hoverPt);
      }
    } else {
      this.hoverPt = null;
    }
    if (this.tool()) this.drawOverlay();
  }

  private onTouchMoveDoc(event: TouchEvent): void {
    if (!this.dragStart) return;
    const pt = this.canvasPtTouch(event);
    if (!pt) return;
    this.hoverPt = pt;
    if (this.tool() === 'blur') this.appendBlurPoint(pt);
    this.drawOverlay();
  }

  private appendBlurPoint(pt: Point): void {
    const last = this.blurDragPoints[this.blurDragPoints.length - 1];
    if (!last) { this.blurDragPoints.push(pt); return; }
    const dx = pt.x - last.x;
    const dy = pt.y - last.y;
    if (Math.sqrt(dx * dx + dy * dy) >= this.brushSizePx() / 4) {
      this.blurDragPoints.push(pt);
    }
  }

  private onDragEnd(): void {
    if (!this.dragStart) return;
    const start = this.dragStart;
    const end   = this.hoverPt ?? start;
    const tool  = this.tool();
    this.dragStart = null;

    if (tool === 'redact') {
      this.imageState.addAction({ type: 'redact', points: [start, end], size: this.brushSizePx() });
      this.status.set('Redacted. Draw more or download.');
    } else if (tool === 'blur') {
      const pts = this.blurDragPoints.length > 0 ? [...this.blurDragPoints] : [start];
      this.blurDragPoints = [];
      this.imageState.addAction({ type: 'blur', points: pts, size: this.brushSizePx() });
      this.status.set('Blur applied. Paint over again to increase blur.');
    }
    this.clearOverlay();
  }

  private onCanvasLeave(): void {
    if (!this.dragStart) {
      this.hoverPt = null;
      this.clearOverlay();
    }
  }

  // ── Overlay drawing ───────────────────────────────────────────────────────

  private drawOverlay(): void {
    if (!this.overlayCtx) return;
    const overlay = this.overlayRef()?.nativeElement;
    if (!overlay) return;
    this.overlayCtx.clearRect(0, 0, overlay.width, overlay.height);

    const tool    = this.tool();
    const hoverPt = this.hoverPt;
    if (!tool || !hoverPt) return;

    const size  = this.brushSizePx();
    const scale = this.canvasScale();

    this.overlayCtx.save();

    if (this.dragStart) {
      if (tool === 'redact') {
        const a = this.dragStart;
        this.overlayCtx.strokeStyle = '#000';
        this.overlayCtx.lineWidth   = size;
        this.overlayCtx.lineCap     = 'square';
        this.overlayCtx.lineJoin    = 'miter';
        this.overlayCtx.beginPath();
        this.overlayCtx.moveTo(a.x, a.y);
        this.overlayCtx.lineTo(hoverPt.x, hoverPt.y);
        this.overlayCtx.stroke();
      } else {
        const r = size / 2;
        this.overlayCtx.fillStyle = 'rgba(100,149,237,0.18)';
        for (const pt of this.blurDragPoints) {
          this.overlayCtx.beginPath();
          this.overlayCtx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
          this.overlayCtx.fill();
        }
        this.overlayCtx.strokeStyle = 'rgba(65,105,225,0.85)';
        this.overlayCtx.lineWidth   = 1.5 * scale;
        this.overlayCtx.beginPath();
        this.overlayCtx.arc(hoverPt.x, hoverPt.y, r, 0, Math.PI * 2);
        this.overlayCtx.stroke();
      }
    } else {
      if (tool === 'redact') {
        const half = size / 2;
        this.overlayCtx.fillStyle = 'rgba(0,0,0,0.42)';
        this.overlayCtx.fillRect(hoverPt.x - half, hoverPt.y - half, size, size);
        this.overlayCtx.strokeStyle = 'rgba(255,255,255,0.75)';
        this.overlayCtx.lineWidth   = 1.5 * scale;
        this.overlayCtx.setLineDash([3 * scale, 2 * scale]);
        this.overlayCtx.strokeRect(hoverPt.x - half, hoverPt.y - half, size, size);
        this.overlayCtx.setLineDash([]);
      } else {
        this.overlayCtx.strokeStyle = 'rgba(65,105,225,0.85)';
        this.overlayCtx.lineWidth   = 1.5 * scale;
        this.overlayCtx.setLineDash([4 * scale, 3 * scale]);
        this.overlayCtx.beginPath();
        this.overlayCtx.arc(hoverPt.x, hoverPt.y, size / 2, 0, Math.PI * 2);
        this.overlayCtx.stroke();
        this.overlayCtx.setLineDash([]);
      }
    }

    this.overlayCtx.restore();
  }

  private clearOverlay(): void {
    if (!this.overlayCtx) return;
    const overlay = this.overlayRef()?.nativeElement;
    if (!overlay) return;
    this.overlayCtx.clearRect(0, 0, overlay.width, overlay.height);
  }

  // ── Coordinate helpers ────────────────────────────────────────────────────

  private canvasPt(event: MouseEvent): Point | null {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top)  * (canvas.height / rect.height),
    };
  }

  private canvasPtTouch(event: TouchEvent): Point | null {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) return null;
    const rect  = canvas.getBoundingClientRect();
    const touch = event.touches[0];
    return {
      x: (touch.clientX - rect.left) * (canvas.width / rect.width),
      y: (touch.clientY - rect.top)  * (canvas.height / rect.height),
    };
  }

  private canvasScale(): number {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) return 1;
    const rect = canvas.getBoundingClientRect();
    return rect.width > 0 ? canvas.width / rect.width : 1;
  }

  // ── Canvas redraw ─────────────────────────────────────────────────────────

  private redrawCanvas(img: HTMLImageElement, actions: Action[], text: string): void {
    const canvas  = this.canvasRef()?.nativeElement;
    const overlay = this.overlayRef()?.nativeElement;
    if (!canvas || !overlay) return;

    this.renderer.redrawAll(canvas, this.ctx, img, actions);

    if (overlay.width !== canvas.width || overlay.height !== canvas.height) {
      overlay.width  = canvas.width;
      overlay.height = canvas.height;
    }
    if (!this.overlayCtx) {
      this.overlayCtx = overlay.getContext('2d')!;
    }

    if (!this.cachedCtx) {
      this.cachedCtx = document.createElement('canvas').getContext('2d')!;
    }
    this.cachedCtx.canvas.width  = canvas.width;
    this.cachedCtx.canvas.height = canvas.height;
    this.cachedCtx.drawImage(canvas, 0, 0);

    if (text.trim()) {
      this.renderer.renderWatermark(this.ctx, text, this.watermarkSeed);
    }
  }
}
