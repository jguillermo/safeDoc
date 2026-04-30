import { RedactTool } from './redact.tool';

function makeMockCtx(): CanvasRenderingContext2D {
  return {
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    setLineDash: vi.fn(),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
    lineCap: '',
    lineJoin: '',
  } as unknown as CanvasRenderingContext2D;
}

describe('RedactTool', () => {
  let tool: RedactTool;

  beforeEach(() => { tool = new RedactTool(); });

  it('has id "redact"', () => {
    expect(tool.id).toBe('redact');
  });

  // ── updateDrag ─────────────────────────────────────────────────────────────

  describe('updateDrag', () => {
    it('returns the accumulated array unchanged (redact ignores intermediate points)', () => {
      const acc = [{ x: 0, y: 0 }];
      expect(tool.updateDrag(acc, { x: 10, y: 10 }, 20)).toBe(acc);
    });
  });

  // ── buildAction ────────────────────────────────────────────────────────────

  describe('buildAction', () => {
    it('builds an action with start and end points', () => {
      const start = { x: 0, y: 0 };
      const end   = { x: 50, y: 50 };
      const action = tool.buildAction(start, [], end, 10);
      expect(action.type).toBe('redact');
      expect(action.points).toEqual([start, end]);
      expect(action.size).toBe(10);
    });

    it('ignores accumulated points and uses only start/end', () => {
      const start = { x: 0, y: 0 };
      const end   = { x: 30, y: 30 };
      const acc   = [{ x: 5, y: 5 }, { x: 10, y: 10 }];
      const action = tool.buildAction(start, acc, end, 5);
      expect(action.points).toEqual([start, end]);
    });
  });

  // ── drawCursor ─────────────────────────────────────────────────────────────

  describe('drawCursor', () => {
    it('draws a filled square centred on the point', () => {
      const ctx = makeMockCtx();
      tool.drawCursor(ctx, { x: 20, y: 30 }, 10, 1);
      expect(ctx.fillRect).toHaveBeenCalledWith(15, 25, 10, 10);
    });

    it('draws a dashed stroke outline', () => {
      const ctx = makeMockCtx();
      tool.drawCursor(ctx, { x: 0, y: 0 }, 20, 1);
      expect(ctx.setLineDash).toHaveBeenCalled();
      expect(ctx.strokeRect).toHaveBeenCalled();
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
    it('draws a line from start to hover', () => {
      const ctx   = makeMockCtx();
      const start = { x: 0, y: 0 };
      const hover = { x: 50, y: 50 };
      tool.drawDragPreview(ctx, start, [], hover, 10, 1);
      expect(ctx.moveTo).toHaveBeenCalledWith(0, 0);
      expect(ctx.lineTo).toHaveBeenCalledWith(50, 50);
      expect(ctx.stroke).toHaveBeenCalled();
    });

    it('sets line width to brushSizePx', () => {
      const ctx = makeMockCtx();
      tool.drawDragPreview(ctx, { x: 0, y: 0 }, [], { x: 10, y: 10 }, 30, 1);
      expect(ctx.lineWidth).toBe(30);
    });
  });

  // ── applyToCanvas ──────────────────────────────────────────────────────────

  describe('applyToCanvas', () => {
    it('fills a square for a single-point action', () => {
      const ctx = makeMockCtx();
      tool.applyToCanvas(ctx, { type: 'redact', points: [{ x: 20, y: 20 }], size: 10 });
      expect(ctx.fillRect).toHaveBeenCalledWith(15, 15, 10, 10);
    });

    it('draws a polyline for two points', () => {
      const ctx = makeMockCtx();
      tool.applyToCanvas(ctx, { type: 'redact', points: [{ x: 0, y: 0 }, { x: 40, y: 40 }], size: 8 });
      expect(ctx.moveTo).toHaveBeenCalledWith(0, 0);
      expect(ctx.lineTo).toHaveBeenCalledWith(40, 40);
      expect(ctx.stroke).toHaveBeenCalled();
    });

    it('saves and restores context state', () => {
      const ctx = makeMockCtx();
      tool.applyToCanvas(ctx, { type: 'redact', points: [{ x: 0, y: 0 }], size: 5 });
      expect(ctx.save).toHaveBeenCalled();
      expect(ctx.restore).toHaveBeenCalled();
    });
  });
});
