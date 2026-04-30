import { Injectable } from '@angular/core';
import { EditorTool } from '../core/editor-tool';
import { Action, Point } from '../models/action.model';

@Injectable()
export class RedactTool implements EditorTool {
  readonly id = 'redact';
  readonly label = 'Redact';
  readonly iconSvg = `<svg width="13" height="13" viewBox="0 0 13 13" fill="currentColor" aria-hidden="true"><rect x="1" y="4" width="11" height="5" rx="1"/></svg>`;
  readonly statusHint = 'Redact — click or drag to draw a black line. Press Esc to exit.';
  readonly statusDoneHint = 'Redacted. Draw more or download.';

  updateDrag(accumulated: Point[], _newPt: Point, _brushSizePx: number): Point[] {
    return accumulated;
  }

  buildAction(start: Point, _accumulated: Point[], end: Point, size: number): Action {
    return { type: 'redact', points: [start, end], size };
  }

  drawCursor(ctx: CanvasRenderingContext2D, pt: Point, brushSizePx: number, scale: number): void {
    const half = brushSizePx / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(pt.x - half, pt.y - half, brushSizePx, brushSizePx);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.5 * scale;
    ctx.setLineDash([3 * scale, 2 * scale]);
    ctx.strokeRect(pt.x - half, pt.y - half, brushSizePx, brushSizePx);
    ctx.setLineDash([]);
  }

  drawDragPreview(ctx: CanvasRenderingContext2D, start: Point, _accumulated: Point[], hover: Point, brushSizePx: number, _scale: number): void {
    ctx.strokeStyle = '#000';
    ctx.lineWidth = brushSizePx;
    ctx.lineCap = 'square';
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(hover.x, hover.y);
    ctx.stroke();
  }

  applyToCanvas(ctx: CanvasRenderingContext2D, action: Action): void {
    ctx.save();
    ctx.fillStyle = '#000';
    ctx.strokeStyle = '#000';
    ctx.lineCap = 'square';
    ctx.lineJoin = 'miter';
    ctx.lineWidth = action.size;
    if (action.points.length === 1) {
      const { x, y } = action.points[0];
      const h = action.size / 2;
      ctx.fillRect(x - h, y - h, action.size, action.size);
    } else {
      ctx.beginPath();
      ctx.moveTo(action.points[0].x, action.points[0].y);
      for (let i = 1; i < action.points.length; i++) {
        ctx.lineTo(action.points[i].x, action.points[i].y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}
