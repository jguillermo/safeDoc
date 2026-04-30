import { TestBed } from '@angular/core/testing';
import { EDITOR_TOOL } from '../core/editor-tool';
import { ToolRegistry } from '../core/tool-registry.service';
import { Action } from '../models/action.model';
import { BlurTool } from '../tools/blur.tool';
import { RedactTool } from '../tools/redact.tool';
import { CanvasRendererService } from './canvas-renderer.service';

function makeMockCtx(width = 200, height = 200): CanvasRenderingContext2D {
  const canvas = { width, height } as unknown as HTMLCanvasElement;
  return {
    canvas,
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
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
    measureText: vi.fn().mockReturnValue({ width: 50 }),
    strokeText: vi.fn(),
    fillText: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    fillRect: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    clip: vi.fn(),
    closePath: vi.fn(),
    setLineDash: vi.fn(),
    strokeRect: vi.fn(),
  } as unknown as CanvasRenderingContext2D;
}

describe('CanvasRendererService', () => {
  let service: CanvasRendererService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ToolRegistry,
        { provide: EDITOR_TOOL, useClass: RedactTool, multi: true },
        { provide: EDITOR_TOOL, useClass: BlurTool,   multi: true },
      ],
    });
    service = TestBed.inject(CanvasRendererService);
  });

  it('creates the service', () => {
    expect(service).toBeTruthy();
  });

  // ── renderWatermark ────────────────────────────────────────────────────────

  describe('renderWatermark', () => {
    it('saves and restores the context state', () => {
      const ctx = makeMockCtx();
      service.renderWatermark(ctx, 'TEST', 1);
      expect(ctx.save).toHaveBeenCalled();
      expect(ctx.restore).toHaveBeenCalled();
    });

    it('resets globalAlpha to 1 after rendering', () => {
      const ctx = makeMockCtx();
      service.renderWatermark(ctx, 'TEST', 1);
      expect(ctx.globalAlpha).toBe(1);
    });

    it('renders the provided text via fillText', () => {
      const ctx = makeMockCtx();
      service.renderWatermark(ctx, 'CONFIDENTIAL', 42);
      const calls = (ctx.fillText as ReturnType<typeof vi.fn>).mock.calls;
      expect(calls.length).toBeGreaterThan(0);
      expect(calls.every((args: unknown[]) => args[0] === 'CONFIDENTIAL')).toBe(true);
    });

    it('produces identical tile positions for the same seed', () => {
      const ctx1 = makeMockCtx();
      const ctx2 = makeMockCtx();
      service.renderWatermark(ctx1, 'SAME', 9999);
      service.renderWatermark(ctx2, 'SAME', 9999);
      expect((ctx1.fillText as ReturnType<typeof vi.fn>).mock.calls).toEqual(
        (ctx2.fillText as ReturnType<typeof vi.fn>).mock.calls,
      );
    });

    it('produces different translate offsets for different seeds', () => {
      const ctx1 = makeMockCtx();
      const ctx2 = makeMockCtx();
      service.renderWatermark(ctx1, 'A', 1);
      service.renderWatermark(ctx2, 'A', 12345678);
      expect((ctx1.translate as ReturnType<typeof vi.fn>).mock.calls).not.toEqual(
        (ctx2.translate as ReturnType<typeof vi.fn>).mock.calls,
      );
    });

    it('tiles cover the entire diagonal of the canvas', () => {
      const ctx = makeMockCtx(800, 600);
      service.renderWatermark(ctx, 'X', 1);
      const callCount = (ctx.fillText as ReturnType<typeof vi.fn>).mock.calls.length;
      expect(callCount).toBeGreaterThan(10);
    });
  });

  // ── capsulePath ────────────────────────────────────────────────────────────

  describe('capsulePath', () => {
    it('draws a circle when start ≈ end (distance < 1)', () => {
      const ctx = makeMockCtx();
      service.capsulePath(ctx, { x: 5, y: 5 }, { x: 5, y: 5 }, 10);
      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.arc).toHaveBeenCalledTimes(1);
      expect(ctx.arc).toHaveBeenCalledWith(5, 5, 10, 0, Math.PI * 2);
    });

    it('draws a pill (two arcs + closePath) for distinct points', () => {
      const ctx = makeMockCtx();
      service.capsulePath(ctx, { x: 0, y: 0 }, { x: 80, y: 0 }, 12);
      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.arc).toHaveBeenCalledTimes(2);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('does not draw a circle for distinct points', () => {
      const ctx = makeMockCtx();
      service.capsulePath(ctx, { x: 0, y: 0 }, { x: 50, y: 50 }, 8);
      const arcs = (ctx.arc as ReturnType<typeof vi.fn>).mock.calls;
      const circleArc = arcs.find(([, , , start, end]: number[]) => start === 0 && end === Math.PI * 2);
      expect(circleArc).toBeUndefined();
    });
  });

  // ── applyAction — redact ───────────────────────────────────────────────────

  describe('applyAction — redact', () => {
    it('fills a square centred on the single point', () => {
      const ctx = makeMockCtx();
      service.applyAction(ctx, { type: 'redact', points: [{ x: 20, y: 30 }], size: 10 });
      expect(ctx.fillRect).toHaveBeenCalledWith(15, 25, 10, 10);
    });

    it('draws a polyline for two or more points', () => {
      const ctx = makeMockCtx();
      service.applyAction(ctx, {
        type: 'redact',
        points: [{ x: 0, y: 0 }, { x: 50, y: 50 }],
        size: 6,
      });
      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.moveTo).toHaveBeenCalledWith(0, 0);
      expect(ctx.lineTo).toHaveBeenCalledWith(50, 50);
      expect(ctx.stroke).toHaveBeenCalled();
    });

    it('visits every point in order for multi-point paths', () => {
      const ctx = makeMockCtx();
      const pts = [{ x: 0, y: 0 }, { x: 10, y: 5 }, { x: 20, y: 15 }];
      service.applyAction(ctx, { type: 'redact', points: pts, size: 4 });
      expect(ctx.moveTo).toHaveBeenCalledWith(0, 0);
      expect(ctx.lineTo).toHaveBeenNthCalledWith(1, 10, 5);
      expect(ctx.lineTo).toHaveBeenNthCalledWith(2, 20, 15);
    });

    it('does not call stroke for a single-point redact', () => {
      const ctx = makeMockCtx();
      service.applyAction(ctx, { type: 'redact', points: [{ x: 5, y: 5 }], size: 8 });
      expect(ctx.stroke).not.toHaveBeenCalled();
    });

    it('sets fill and stroke style to black', () => {
      const ctx = makeMockCtx();
      service.applyAction(ctx, { type: 'redact', points: [{ x: 0, y: 0 }], size: 5 });
      expect(ctx.fillStyle).toBe('#000');
      expect(ctx.strokeStyle).toBe('#000');
    });

    it('saves and restores context state', () => {
      const ctx = makeMockCtx();
      service.applyAction(ctx, { type: 'redact', points: [{ x: 0, y: 0 }], size: 5 });
      expect(ctx.save).toHaveBeenCalled();
      expect(ctx.restore).toHaveBeenCalled();
    });
  });

  // ── applyAction — blur ─────────────────────────────────────────────────────

  describe('applyAction — blur', () => {
    let createElementSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      const snapCtx = { drawImage: vi.fn() };
      const snapCanvas = {
        width: 0,
        height: 0,
        getContext: vi.fn().mockReturnValue(snapCtx),
      };
      createElementSpy = vi
        .spyOn(document, 'createElement')
        .mockReturnValue(snapCanvas as unknown as HTMLElement);
    });

    afterEach(() => {
      createElementSpy.mockRestore();
    });

    it('clips and blurs once per point', () => {
      const ctx = makeMockCtx(100, 100);
      service.applyAction(ctx, {
        type: 'blur',
        points: [{ x: 10, y: 10 }, { x: 40, y: 40 }],
        size: 20,
      });
      expect(ctx.clip).toHaveBeenCalledTimes(2);
      expect(ctx.arc).toHaveBeenCalledTimes(2);
    });

    it('creates exactly one snapshot canvas for the whole action', () => {
      const ctx = makeMockCtx(100, 100);
      service.applyAction(ctx, {
        type: 'blur',
        points: [{ x: 5, y: 5 }, { x: 15, y: 15 }, { x: 25, y: 25 }],
        size: 10,
      });
      expect(createElementSpy).toHaveBeenCalledTimes(1);
      expect(createElementSpy).toHaveBeenCalledWith('canvas');
    });

    it('saves and restores context state for each point', () => {
      const ctx = makeMockCtx(100, 100);
      service.applyAction(ctx, {
        type: 'blur',
        points: [{ x: 5, y: 5 }, { x: 15, y: 15 }],
        size: 10,
      });
      expect(ctx.save).toHaveBeenCalledTimes(2);
      expect(ctx.restore).toHaveBeenCalledTimes(2);
    });

    it('applies a circular clip path around each point', () => {
      const ctx = makeMockCtx(100, 100);
      const r = 20 / 2;
      service.applyAction(ctx, {
        type: 'blur',
        points: [{ x: 30, y: 30 }],
        size: 20,
      });
      expect(ctx.arc).toHaveBeenCalledWith(30, 30, r, 0, Math.PI * 2);
    });
  });

  // ── applyAction — unknown type ─────────────────────────────────────────────

  describe('applyAction — unknown type', () => {
    it('does nothing for an unregistered action type', () => {
      const ctx = makeMockCtx();
      expect(() =>
        service.applyAction(ctx, { type: 'unknown', points: [], size: 0 } as Action)
      ).not.toThrow();
      expect(ctx.save).not.toHaveBeenCalled();
    });
  });

  // ── redrawAll ──────────────────────────────────────────────────────────────

  describe('redrawAll', () => {
    it('sizes the canvas to origImg natural dimensions', () => {
      const canvas = { width: 0, height: 0 } as unknown as HTMLCanvasElement;
      const ctx = makeMockCtx();
      const img = { naturalWidth: 640, naturalHeight: 480 } as unknown as HTMLImageElement;
      service.redrawAll(canvas, ctx, img, []);
      expect(canvas.width).toBe(640);
      expect(canvas.height).toBe(480);
    });

    it('clears the canvas before drawing', () => {
      const canvas = { width: 0, height: 0 } as unknown as HTMLCanvasElement;
      const ctx = makeMockCtx();
      const img = { naturalWidth: 100, naturalHeight: 80 } as unknown as HTMLImageElement;
      service.redrawAll(canvas, ctx, img, []);
      expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, 100, 80);
    });

    it('draws the original image at (0, 0)', () => {
      const canvas = { width: 0, height: 0 } as unknown as HTMLCanvasElement;
      const ctx = makeMockCtx();
      const img = { naturalWidth: 50, naturalHeight: 50 } as unknown as HTMLImageElement;
      service.redrawAll(canvas, ctx, img, []);
      expect(ctx.drawImage).toHaveBeenCalledWith(img, 0, 0);
    });

    it('applies every action in sequence', () => {
      const canvas = { width: 0, height: 0 } as unknown as HTMLCanvasElement;
      const ctx = makeMockCtx();
      const img = { naturalWidth: 50, naturalHeight: 50 } as unknown as HTMLImageElement;
      const spy = vi.spyOn(service, 'applyAction');
      const a1: Action = { type: 'redact', points: [{ x: 0, y: 0 }], size: 5 };
      const a2: Action = { type: 'redact', points: [{ x: 10, y: 10 }], size: 5 };
      service.redrawAll(canvas, ctx, img, [a1, a2]);
      expect(spy).toHaveBeenCalledTimes(2);
      expect(spy).toHaveBeenNthCalledWith(1, ctx, a1);
      expect(spy).toHaveBeenNthCalledWith(2, ctx, a2);
    });

    it('does not call applyAction when the actions list is empty', () => {
      const canvas = { width: 0, height: 0 } as unknown as HTMLCanvasElement;
      const ctx = makeMockCtx();
      const img = { naturalWidth: 50, naturalHeight: 50 } as unknown as HTMLImageElement;
      const spy = vi.spyOn(service, 'applyAction');
      service.redrawAll(canvas, ctx, img, []);
      expect(spy).not.toHaveBeenCalled();
    });

    it('overwrites previous canvas dimensions on each call', () => {
      const canvas = { width: 999, height: 999 } as unknown as HTMLCanvasElement;
      const ctx = makeMockCtx();
      const img = { naturalWidth: 320, naturalHeight: 240 } as unknown as HTMLImageElement;
      service.redrawAll(canvas, ctx, img, []);
      expect(canvas.width).toBe(320);
      expect(canvas.height).toBe(240);
    });
  });
});
