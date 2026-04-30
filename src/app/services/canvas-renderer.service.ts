import { Injectable } from '@angular/core';
import { Action, Point } from '../models/action.model';

@Injectable({ providedIn: 'root' })
export class CanvasRendererService {

  private xorshift32(seed: number): () => number {
    let state = ((seed ^ 0xdeadbeef) >>> 0) || 1;
    return () => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 0x100000000;
    };
  }

  renderWatermark(ctx: CanvasRenderingContext2D, text: string, seed: number): void {
    const rng = this.xorshift32(seed);
    const canvasWidth = ctx.canvas.width;
    const canvasHeight = ctx.canvas.height;
    const fontSize = Math.max(14, Math.sqrt(canvasWidth * canvasHeight) * 0.027);
    const rotationAngle = -Math.PI / 5.5;

    ctx.save();
    ctx.font = `bold ${fontSize}px Arial, Helvetica, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const textWidth = ctx.measureText(text).width;
    const columnSpacing = textWidth;
    const rowSpacing = fontSize;
    const diagonal = Math.ceil(Math.sqrt(canvasWidth * canvasWidth + canvasHeight * canvasHeight));
    const columnCount = Math.ceil(diagonal / columnSpacing) + 2;
    const rowCount = Math.ceil(diagonal / rowSpacing) + 2;

    ctx.translate(canvasWidth / 2, canvasHeight / 2);
    ctx.rotate(rotationAngle);

    for (let row = -rowCount; row <= rowCount; row++) {
      const rowOffsetX = row % 2 !== 0 ? columnSpacing * 0.5 : 0;
      for (let col = -columnCount; col <= columnCount; col++) {
        const posX = col * columnSpacing + rowOffsetX;
        const posY = row * rowSpacing;
        const wobble = Math.sin((col + row * 0.4) * 1.2 + rng() * 0.5) * fontSize * 0.42;
        const alpha = 0.37 + rng() * 0.3;

        ctx.save();
        ctx.translate(posX, posY + wobble);
        ctx.globalAlpha = alpha * 0.55;
        ctx.strokeStyle = 'rgba(0,0,0,0.9)';
        ctx.lineWidth = fontSize * 0.06;
        ctx.lineJoin = 'round';
        ctx.strokeText(text, 0, 0);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.fillText(text, 0, 0);
        ctx.restore();
      }
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // Builds a capsule (pill) path: rectangle with semicircles at each endpoint.
  capsulePath(ctx: CanvasRenderingContext2D, a: Point, b: Point, r: number): void {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    ctx.beginPath();
    if (Math.sqrt(dx * dx + dy * dy) < 1) {
      ctx.arc(a.x, a.y, r, 0, Math.PI * 2);
    } else {
      const angle = Math.atan2(dy, dx);
      ctx.arc(a.x, a.y, r, angle + Math.PI / 2, angle + (3 * Math.PI) / 2);
      ctx.arc(b.x, b.y, r, angle - Math.PI / 2, angle + Math.PI / 2);
      ctx.closePath();
    }
  }

  applyAction(ctx: CanvasRenderingContext2D, action: Action): void {
    if (action.type === 'redact') {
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

    } else if (action.type === 'blur') {
      const intensity = Math.max(6, action.size * 0.25);
      // Snapshot once — all points read from the same source (no intra-stroke compounding)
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

  redrawAll(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    origImg: HTMLImageElement,
    actions: Action[]
  ): void {
    canvas.width = origImg.naturalWidth;
    canvas.height = origImg.naturalHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(origImg, 0, 0);
    for (const action of actions) {
      this.applyAction(ctx, action);
    }
  }
}
