import { Injectable } from '@angular/core';
import { Action } from '../models/action.model';

@Injectable({ providedIn: 'root' })
export class CanvasRendererService {

  private xorshift32(seed: number): () => number {
    let s = ((seed ^ 0xdeadbeef) >>> 0) || 1;
    return () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return (s >>> 0) / 0x100000000;
    };
  }

  renderWatermark(ctx: CanvasRenderingContext2D, text: string, seed: number): void {
    const rng = this.xorshift32(seed);
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    const fs = Math.max(14, Math.sqrt(W * H) * 0.027);
    const ang = -Math.PI / 5.5;

    ctx.save();
    ctx.font = `bold ${fs}px Arial, Helvetica, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const tw = ctx.measureText(text).width;
    const colS = tw * 1.55;
    const rowS = fs * 3.4;
    const diag = Math.ceil(Math.sqrt(W * W + H * H));
    const cols = Math.ceil(diag / colS) + 2;
    const rows = Math.ceil(diag / rowS) + 2;

    ctx.translate(W / 2, H / 2);
    ctx.rotate(ang);

    for (let r = -rows; r <= rows; r++) {
      const ox = r % 2 !== 0 ? colS * 0.5 : 0;
      for (let c = -cols; c <= cols; c++) {
        const x = c * colS + ox;
        const y = r * rowS;
        const wobble = Math.sin((c + r * 0.4) * 1.2 + rng() * 0.5) * fs * 0.42;
        const alpha = 0.37 + rng() * 0.3;

        ctx.save();
        ctx.translate(x, y + wobble);

        ctx.globalAlpha = alpha * 0.55;
        ctx.strokeStyle = 'rgba(0,0,0,0.9)';
        ctx.lineWidth = fs * 0.06;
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

  applyAction(ctx: CanvasRenderingContext2D, action: Action): void {
    if (action.type === 'redact') {
      ctx.save();
      ctx.fillStyle = '#000';
      ctx.fillRect(action.x, action.y, action.w, action.h);
      ctx.restore();
    } else if (action.type === 'watermark') {
      this.renderWatermark(ctx, action.text, action.seed);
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
