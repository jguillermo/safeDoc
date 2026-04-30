import { InjectionToken } from '@angular/core';
import { Action, Point } from '../models/action.model';

export const EDITOR_TOOL = new InjectionToken<EditorTool[]>('EDITOR_TOOL');

export interface EditorTool {
  readonly id: string;
  readonly label: string;
  readonly iconSvg: string;
  readonly statusHint: string;
  readonly statusDoneHint: string;

  updateDrag(accumulated: Point[], newPt: Point, brushSizePx: number): Point[];
  buildAction(start: Point, accumulated: Point[], end: Point, brushSizePx: number): Action;
  drawCursor(ctx: CanvasRenderingContext2D, pt: Point, brushSizePx: number, scale: number): void;
  drawDragPreview(ctx: CanvasRenderingContext2D, start: Point, accumulated: Point[], hover: Point, brushSizePx: number, scale: number): void;
  applyToCanvas(ctx: CanvasRenderingContext2D, action: Action): void;
}
