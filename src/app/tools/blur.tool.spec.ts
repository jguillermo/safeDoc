import { BlurTool } from './blur.tool';

function makeMockCtx(): CanvasRenderingContext2D {
  const snapCtx = { drawImage: vi.fn() };
  const snapCanvas = { width: 0, height: 0, getContext: vi.fn().mockReturnValue(snapCtx) };
  vi.spyOn(document, 'createElement').mockReturnValue(snapCanvas as unknown as HTMLElement);

  return {
    canvas: { width: 100, height: 100 } as HTMLCanvasElement,
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    clip: vi.fn(),
    setLineDash: vi.fn(),
    drawImage: vi.fn(),
    filter: 'none',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
  } as unknown as CanvasRenderingContext2D;
}

describe('BlurTool', () => {
  let tool: BlurTool;

  beforeEach(() => { tool = new BlurTool(); });
  afterEach(() => { vi.restoreAllMocks(); });

  it('has id "blur"', () => {
    expect(tool.id).toBe('blur');
  });

  // ── updateDrag ─────────────────────────────────────────────────────────────

  describe('updateDrag', () => {
    it('initialises with the first point when accumulated is empty', () => {
      const result = tool.updateDrag([], { x: 5, y: 5 }, 20);
      expect(result).toEqual([{ x: 5, y: 5 }]);
    });

    it('appends a point when distance exceeds brushSizePx / 4', () => {
      const acc    = [{ x: 0, y: 0 }];
      const result = tool.updateDrag(acc, { x: 10, y: 0 }, 20); // dist=10, threshold=5
      expect(result).toEqual([{ x: 0, y: 0 }, { x: 10, y: 0 }]);
    });

    it('returns unchanged array when distance is below threshold', () => {
      const acc    = [{ x: 0, y: 0 }];
      const result = tool.updateDrag(acc, { x: 2, y: 0 }, 20); // dist=2, threshold=5
      expect(result).toBe(acc);
    });

    it('does not mutate the original accumulated array when appending', () => {
      const acc = [{ x: 0, y: 0 }];
      tool.updateDrag(acc, { x: 100, y: 0 }, 20);
      expect(acc).toHaveLength(1);
    });
  });

  // ── buildAction ────────────────────────────────────────────────────────────

  describe('buildAction', () => {
    it('uses accumulated points when available', () => {
      const acc    = [{ x: 0, y: 0 }, { x: 10, y: 10 }];
      const action = tool.buildAction({ x: 0, y: 0 }, acc, { x: 10, y: 10 }, 15);
      expect(action.points).toBe(acc);
    });

    it('falls back to [start] when accumulated is empty', () => {
      const start  = { x: 5, y: 5 };
      const action = tool.buildAction(start, [], { x: 10, y: 10 }, 15);
      expect(action.points).toEqual([start]);
    });

    it('sets type to "blur" and passes size', () => {
      const action = tool.buildAction({ x: 0, y: 0 }, [{ x: 0, y: 0 }], { x: 0, y: 0 }, 20);
      expect(action.type).toBe('blur');
      expect(action.size).toBe(20);
    });
  });

  // ── drawCursor ─────────────────────────────────────────────────────────────

  describe('drawCursor', () => {
    it('draws a circle at the cursor position', () => {
      const ctx = makeMockCtx();
      tool.drawCursor(ctx, { x: 30, y: 30 }, 20, 1);
      expect(ctx.arc).toHaveBeenCalledWith(30, 30, 10, 0, Math.PI * 2);
      expect(ctx.stroke).toHaveBeenCalled();
    });

    it('uses dashed line style', () => {
      const ctx = makeMockCtx();
      tool.drawCursor(ctx, { x: 0, y: 0 }, 10, 1);
      expect(ctx.setLineDash).toHaveBeenCalled();
    });

    it('resets dashes after drawing', () => {
      const ctx = makeMockCtx();
      tool.drawCursor(ctx, { x: 0, y: 0 }, 10, 1);
      const calls = (ctx.setLineDash as ReturnType<typeof vi.fn>).mock.calls;
      expect(calls[calls.length - 1]).toEqual([[]]);
    });
  });

  // ── drawDragPreview ────────────────────────────────────────────────────────

  describe('drawDragPreview', () => {
    it('draws a filled circle for each accumulated point', () => {
      const ctx = makeMockCtx();
      const acc = [{ x: 5, y: 5 }, { x: 15, y: 15 }];
      tool.drawDragPreview(ctx, { x: 0, y: 0 }, acc, { x: 20, y: 20 }, 20, 1);
      expect(ctx.fill).toHaveBeenCalledTimes(2);
    });

    it('draws a stroke circle at the hover point', () => {
      const ctx = makeMockCtx();
      tool.drawDragPreview(ctx, { x: 0, y: 0 }, [], { x: 40, y: 40 }, 20, 1);
      expect(ctx.stroke).toHaveBeenCalled();
    });
  });

  // ── applyToCanvas ──────────────────────────────────────────────────────────

  describe('applyToCanvas', () => {
    it('clips and blurs once per point', () => {
      const ctx = makeMockCtx();
      tool.applyToCanvas(ctx, {
        type: 'blur',
        points: [{ x: 10, y: 10 }, { x: 30, y: 30 }],
        size: 20,
      });
      expect(ctx.clip).toHaveBeenCalledTimes(2);
    });

    it('saves and restores state for each point', () => {
      const ctx = makeMockCtx();
      tool.applyToCanvas(ctx, {
        type: 'blur',
        points: [{ x: 5, y: 5 }, { x: 15, y: 15 }],
        size: 10,
      });
      expect(ctx.save).toHaveBeenCalledTimes(2);
      expect(ctx.restore).toHaveBeenCalledTimes(2);
    });

    it('creates exactly one snapshot canvas per action', () => {
      const ctx = makeMockCtx();
      tool.applyToCanvas(ctx, {
        type: 'blur',
        points: [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 20, y: 0 }],
        size: 10,
      });
      expect(document.createElement).toHaveBeenCalledTimes(1);
    });
  });
});
