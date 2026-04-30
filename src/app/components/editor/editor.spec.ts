import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CanvasRendererService } from '../../services/canvas-renderer.service';
import { FileLoaderService } from '../../services/file-loader.service';
import { ImageStateService } from '../../services/image-state.service';
import { Editor } from './editor';

function makeMockCanvasCtx(canvas: HTMLCanvasElement) {
  return {
    canvas,
    save: vi.fn(),
    restore: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    arc: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    measureText: vi.fn().mockReturnValue({ width: 50 }),
    strokeText: vi.fn(),
    fillText: vi.fn(),
    clip: vi.fn(),
    closePath: vi.fn(),
    setLineDash: vi.fn(),
    strokeRect: vi.fn(),
    font: '',
    textBaseline: '',
    textAlign: '',
    globalAlpha: 1,
    strokeStyle: '',
    fillStyle: '',
    lineWidth: 0,
    lineJoin: '',
    lineCap: '',
    filter: 'none',
  } as unknown as CanvasRenderingContext2D;
}

describe('Editor', () => {
  let fixture: ComponentFixture<Editor>;
  let component: Editor;
  let imageState: ImageStateService;
  let fileLoader: FileLoaderService;
  let getContextSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation(function (this: HTMLCanvasElement) {
        return makeMockCanvasCtx(this);
      });

    await TestBed.configureTestingModule({
      imports: [Editor],
      providers: [
        ImageStateService,
        {
          provide: CanvasRendererService,
          useValue: {
            redrawAll: vi.fn(),
            renderWatermark: vi.fn(),
            applyAction: vi.fn(),
            capsulePath: vi.fn(),
          },
        },
        {
          provide: FileLoaderService,
          useValue: { load: vi.fn() },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Editor);
    component = fixture.componentInstance;
    imageState = TestBed.inject(ImageStateService);
    fileLoader = TestBed.inject(FileLoaderService);
    fixture.detectChanges();
  });

  afterEach(() => {
    getContextSpy.mockRestore();
    vi.clearAllMocks();
  });

  it('creates the component', () => {
    expect(component).toBeTruthy();
  });

  // ── Initial state ──────────────────────────────────────────────────────────

  describe('initial state', () => {
    it('has no active tool', () => {
      expect(component.tool()).toBeNull();
    });

    it('has an empty watermark text', () => {
      expect(component.watermarkText()).toBe('');
    });

    it('shows the drop-image status', () => {
      expect(component.status()).toBe('Drop an image to get started.');
    });

    it('has no input error', () => {
      expect(component.inputError()).toBe(false);
    });

    it('is not in drag-over state', () => {
      expect(component.isDragOver()).toBe(false);
    });

    it('default brush size is 40 px when no image is loaded', () => {
      expect(component.brushSizePx()).toBe(40);
    });
  });

  // ── setActiveTool ──────────────────────────────────────────────────────────

  describe('setActiveTool', () => {
    it('activates the redact tool', () => {
      component.setActiveTool('redact');
      expect(component.tool()).toBe('redact');
    });

    it('activates the blur tool', () => {
      component.setActiveTool('blur');
      expect(component.tool()).toBe('blur');
    });

    it('deactivates when called again with the same tool', () => {
      component.setActiveTool('redact');
      component.setActiveTool('redact');
      expect(component.tool()).toBeNull();
    });

    it('shows "Tool deactivated." when toggled off', () => {
      component.setActiveTool('redact');
      component.setActiveTool('redact');
      expect(component.status()).toBe('Tool deactivated.');
    });

    it('status contains "Redact" when redact is active', () => {
      component.setActiveTool('redact');
      expect(component.status()).toContain('Redact');
    });

    it('status contains "Blur" when blur is active', () => {
      component.setActiveTool('blur');
      expect(component.status()).toContain('Blur');
    });

    it('switches directly from one tool to another', () => {
      component.setActiveTool('redact');
      component.setActiveTool('blur');
      expect(component.tool()).toBe('blur');
    });
  });

  // ── undo ──────────────────────────────────────────────────────────────────

  describe('undo', () => {
    it('shows "Nothing to undo." when the action list is empty', () => {
      component.undo();
      expect(component.status()).toBe('Nothing to undo.');
    });

    it('shows "Action undone." after a successful undo', () => {
      imageState.addAction({ type: 'redact', points: [{ x: 0, y: 0 }], size: 5 });
      component.undo();
      expect(component.status()).toBe('Action undone.');
    });

    it('removes the last action from the service', () => {
      imageState.addAction({ type: 'redact', points: [{ x: 0, y: 0 }], size: 5 });
      component.undo();
      expect(imageState.actions()).toEqual([]);
    });

    it('does not change actions when nothing can be undone', () => {
      component.undo();
      expect(imageState.actions()).toEqual([]);
    });
  });

  // ── download ──────────────────────────────────────────────────────────────

  describe('download', () => {
    it('sets inputError to true when watermark text is empty', () => {
      component.download();
      expect(component.inputError()).toBe(true);
    });

    it('sets inputError to true when watermark text is all whitespace', () => {
      component.watermarkText.set('   ');
      component.download();
      expect(component.inputError()).toBe(true);
    });

    it('does not update status when the watermark is missing', () => {
      const before = component.status();
      component.download();
      expect(component.status()).toBe(before);
    });
  });

  // ── clearInputError ───────────────────────────────────────────────────────

  describe('clearInputError', () => {
    it('clears inputError after it was set', () => {
      component.download(); // sets inputError
      component.clearInputError();
      expect(component.inputError()).toBe(false);
    });

    it('is a no-op when inputError is already false', () => {
      component.clearInputError();
      expect(component.inputError()).toBe(false);
    });
  });

  // ── newImage ──────────────────────────────────────────────────────────────

  describe('newImage', () => {
    it('deactivates any active tool', () => {
      component.setActiveTool('blur');
      component.newImage();
      expect(component.tool()).toBeNull();
    });

    it('clears the watermark text', () => {
      component.watermarkText.set('DRAFT');
      component.newImage();
      expect(component.watermarkText()).toBe('');
    });

    it('clears inputError', () => {
      component.download(); // sets inputError
      component.newImage();
      expect(component.inputError()).toBe(false);
    });

    it('calls imageState.reset()', () => {
      const spy = vi.spyOn(imageState, 'reset');
      component.newImage();
      expect(spy).toHaveBeenCalled();
    });

    it('resets status to the drop-image message', () => {
      component.setActiveTool('redact');
      component.newImage();
      expect(component.status()).toBe('Drop an image to get started.');
    });
  });

  // ── keyboard (Escape) ─────────────────────────────────────────────────────

  describe('onKeyDown', () => {
    it('deactivates the active tool on Escape', () => {
      component.setActiveTool('redact');
      component.onKeyDown(new KeyboardEvent('keydown', { key: 'Escape' }));
      expect(component.tool()).toBeNull();
    });

    it('sets status to "Tool deactivated." on Escape', () => {
      component.setActiveTool('blur');
      component.onKeyDown(new KeyboardEvent('keydown', { key: 'Escape' }));
      expect(component.status()).toBe('Tool deactivated.');
    });

    it('does nothing on Escape when no tool is active', () => {
      component.onKeyDown(new KeyboardEvent('keydown', { key: 'Escape' }));
      expect(component.tool()).toBeNull();
    });

    it('does not change the active tool for other keys', () => {
      component.setActiveTool('redact');
      component.onKeyDown(new KeyboardEvent('keydown', { key: 'Enter' }));
      expect(component.tool()).toBe('redact');
    });
  });

  // ── drag-and-drop (editor drop zone) ─────────────────────────────────────

  describe('onDragOver', () => {
    it('sets isDragOver to true', () => {
      component.onDragOver({ preventDefault: vi.fn() } as unknown as DragEvent);
      expect(component.isDragOver()).toBe(true);
    });

    it('calls preventDefault', () => {
      const event = { preventDefault: vi.fn() } as unknown as DragEvent;
      component.onDragOver(event);
      expect(event.preventDefault).toHaveBeenCalled();
    });
  });

  describe('onDragLeave', () => {
    it('resets isDragOver to false', () => {
      component.onDragOver({ preventDefault: vi.fn() } as unknown as DragEvent);
      component.onDragLeave();
      expect(component.isDragOver()).toBe(false);
    });
  });

  describe('onDrop', () => {
    it('calls preventDefault', () => {
      const event = { preventDefault: vi.fn(), dataTransfer: null } as unknown as DragEvent;
      component.onDrop(event);
      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('resets isDragOver to false', () => {
      component.onDragOver({ preventDefault: vi.fn() } as unknown as DragEvent);
      component.onDrop({ preventDefault: vi.fn(), dataTransfer: null } as unknown as DragEvent);
      expect(component.isDragOver()).toBe(false);
    });

    it('delegates to fileLoader.load when a file is dropped', () => {
      const file = new File(['img'], 'photo.jpg', { type: 'image/jpeg' });
      const event = {
        preventDefault: vi.fn(),
        dataTransfer: { files: [file] },
      } as unknown as DragEvent;
      component.onDrop(event);
      expect(fileLoader.load).toHaveBeenCalledWith(file);
    });
  });

  // ── clipboard paste ───────────────────────────────────────────────────────

  describe('onPaste', () => {
    it('does nothing when an image is already loaded', () => {
      imageState.loadImage(new Image());
      const spy = vi.spyOn(imageState, 'loadImage');
      component.onPaste({ clipboardData: null } as unknown as ClipboardEvent);
      expect(spy).not.toHaveBeenCalled();
    });

    it('does nothing when clipboardData is absent', () => {
      const spy = vi.spyOn(imageState, 'loadImage');
      component.onPaste({ clipboardData: null } as unknown as ClipboardEvent);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  // ── brushSizePx computed ──────────────────────────────────────────────────

  describe('brushSizePx', () => {
    it('returns 40 when no image is loaded', () => {
      expect(component.brushSizePx()).toBe(40);
    });

    it('calculates size relative to the smaller image dimension', () => {
      // naturalWidth=1000, naturalHeight=800, brushSizePercent default=7
      // minDim=800 → max(4, round(800 * 7/100)) = max(4, 56) = 56
      const img = { naturalWidth: 1000, naturalHeight: 800 } as HTMLImageElement;
      imageState.loadImage(img);
      expect(component.brushSizePx()).toBe(56);
    });

    it('uses the width when it is the smaller dimension', () => {
      // naturalWidth=300, naturalHeight=900, brushSizePercent default=7
      // minDim=300 → max(4, round(300 * 7/100)) = max(4, 21) = 21
      const img = { naturalWidth: 300, naturalHeight: 900 } as HTMLImageElement;
      imageState.loadImage(img);
      expect(component.brushSizePx()).toBe(21);
    });

    it('respects brushSizePercent changes', () => {
      const img = { naturalWidth: 500, naturalHeight: 500 } as HTMLImageElement;
      imageState.loadImage(img);
      component.brushSizePercent.set(20);
      // max(4, round(500 * 20/100)) = max(4, 100) = 100
      expect(component.brushSizePx()).toBe(100);
    });

    it('enforces a minimum of 4 pixels', () => {
      const img = { naturalWidth: 10, naturalHeight: 10 } as HTMLImageElement;
      imageState.loadImage(img);
      component.brushSizePercent.set(1);
      // max(4, round(10 * 1/100)) = max(4, 0) = 4
      expect(component.brushSizePx()).toBe(4);
    });
  });

  // ── onDragStart (guard conditions) ───────────────────────────────────────

  describe('onDragStart', () => {
    it('does not call preventDefault when no tool is active', () => {
      const event = new MouseEvent('mousedown');
      const spy = vi.spyOn(event, 'preventDefault');
      component.onDragStart(event);
      expect(spy).not.toHaveBeenCalled();
    });

    it('does not call preventDefault when no image is loaded and tool is active', () => {
      component.setActiveTool('redact');
      const event = new MouseEvent('mousedown');
      const spy = vi.spyOn(event, 'preventDefault');
      component.onDragStart(event);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  // ── onFileSelected ────────────────────────────────────────────────────────

  describe('onFileSelected', () => {
    it('resets the input value after any selection', () => {
      const input = { files: [], value: 'photo.jpg' } as unknown as HTMLInputElement;
      component.onFileSelected({ target: input } as unknown as Event);
      expect(input.value).toBe('');
    });

    it('delegates to fileLoader.load when an image is selected', () => {
      const file = new File(['img'], 'photo.png', { type: 'image/png' });
      const input = { files: [file], value: '' } as unknown as HTMLInputElement;
      component.onFileSelected({ target: input } as unknown as Event);
      expect(fileLoader.load).toHaveBeenCalledWith(file);
    });
  });

  // ── Template rendering ─────────────────────────────────────────────────────

  describe('template', () => {
    it('renders the toolbar', () => {
      expect(fixture.nativeElement.querySelector('.toolbar')).toBeTruthy();
    });

    it('renders the status bar', () => {
      expect(fixture.nativeElement.querySelector('.statusbar')).toBeTruthy();
    });

    it('shows the drop zone when no image is loaded', () => {
      expect(fixture.nativeElement.querySelector('.drop-zone')).toBeTruthy();
    });

    it('hides the canvas when no image is loaded', () => {
      expect(fixture.nativeElement.querySelector('canvas')).toBeNull();
    });

    it('applies mode-redact class to canvas-wrap when redact is active', () => {
      component.setActiveTool('redact');
      fixture.detectChanges();
      const wrap = fixture.nativeElement.querySelector('.canvas-wrap');
      expect(wrap.classList).toContain('mode-redact');
    });

    it('applies mode-blur class to canvas-wrap when blur is active', () => {
      component.setActiveTool('blur');
      fixture.detectChanges();
      const wrap = fixture.nativeElement.querySelector('.canvas-wrap');
      expect(wrap.classList).toContain('mode-blur');
    });

    it('adds input-error class to watermark input when inputError is true', () => {
      component.download(); // triggers inputError
      fixture.detectChanges();
      const input = fixture.nativeElement.querySelector('.toolbar-input');
      expect(input.classList).toContain('input-error');
    });

    it('shows the current status message', () => {
      const statusbar = fixture.nativeElement.querySelector('.statusbar');
      expect(statusbar.textContent).toContain('Drop an image to get started.');
    });

    it('shows the status dot when a tool is active', () => {
      component.setActiveTool('redact');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.status-dot')).toBeTruthy();
    });

    it('hides the status dot when no tool is active', () => {
      expect(fixture.nativeElement.querySelector('.status-dot')).toBeNull();
    });
  });
});
