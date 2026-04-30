import { Injectable } from '@angular/core';
import { EditorTool } from '../core/editor-tool';
import { Action, Point } from '../models/action.model';

@Injectable()
export class BlurTool implements EditorTool {
  readonly id = 'blur';
  readonly label = 'Blur';
  readonly iconSvg = `<svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="6.5" cy="6.5" r="5" stroke-dasharray="2.5 2"/><circle cx="6.5" cy="6.5" r="2" fill="currentColor" stroke="none"/></svg>`;
  readonly statusHint = 'Blur — paint freely over any area. Press Esc to exit.';
  readonly statusDoneHint = 'Blur applied. Paint over again to increase blur.';

  updateDrag(accumulated: Point[], newPt: Point, brushSizePx: number): Point[] {
    const last = accumulated[accumulated.length - 1];
    if (!last) return [newPt];
    const dx = newPt.x - last.x;
    const dy = newPt.y - last.y;
    if (Math.sqrt(dx * dx + dy * dy) >= brushSizePx / 4) {
      return [...accumulated, newPt];
    }
    return accumulated;
  }

  buildAction(start: Point, accumulated: Point[], _end: Point, size: number): Action {
    return { type: 'blur', points: accumulated.length > 0 ? accumulated : [start], size };
  }

  drawCursor(ctx: CanvasRenderingContext2D, pt: Point, brushSizePx: number, scale: number): void {
    ctx.strokeStyle = 'rgba(65,105,225,0.85)';
    ctx.lineWidth = 1.5 * scale;
    ctx.setLineDash([4 * scale, 3 * scale]);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, brushSizePx / 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  drawDragPreview(ctx: CanvasRenderingContext2D, _start: Point, accumulated: Point[], hover: Point, brushSizePx: number, scale: number): void {
    const r = brushSizePx / 2;
    ctx.fillStyle = 'rgba(100,149,237,0.18)';
    for (const pt of accumulated) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(65,105,225,0.85)';
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.arc(hover.x, hover.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  applyToCanvas(ctx: CanvasRenderingContext2D, action: Action): void {
    const intensity = Math.max(6, action.size * 0.25);
    const snap = document.createElement('canvas');
    snap.width = ctx.canvas.width;
    snap.height = ctx.canvas.height;
    snap.getContext('2d')!.drawImage(ctx.canvas, 0, 0);
    const r = action.size / 2;
    for (const pt of action.points) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.filter = `blur(${intensity}px)`;
      ctx.drawImage(snap, 0, 0);
      ctx.filter = 'none';
      ctx.restore();
    }
  }
}
