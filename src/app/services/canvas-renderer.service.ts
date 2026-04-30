import { Injectable } from '@angular/core';
import { Action } from '../models/action.model';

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
    const columnSpacing = textWidth * 1.55;
    const rowSpacing = fontSize * 3.4;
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

  applyAction(ctx: CanvasRenderingContext2D, action: Action): void {
    if (action.type === 'redact') {
      ctx.save();
      ctx.fillStyle = '#000';
      ctx.fillRect(action.left, action.top, action.width, action.height);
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
