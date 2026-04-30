import { Injectable, signal } from '@angular/core';
import { Action } from '../models/action.model';

@Injectable({ providedIn: 'root' })
export class ImageStateService {
  private readonly _origImg = signal<HTMLImageElement | null>(null);
  private readonly _actions = signal<Action[]>([]);

  readonly origImg = this._origImg.asReadonly();
  readonly actions = this._actions.asReadonly();

  loadImage(img: HTMLImageElement): void {
    this._origImg.set(img);
    this._actions.set([]);
  }

  reset(): void {
    this._origImg.set(null);
    this._actions.set([]);
  }

  addAction(action: Action): void {
    this._actions.update(a => [...a, action]);
  }

  undo(): boolean {
    if (!this._actions().length) return false;
    this._actions.update(a => a.slice(0, -1));
    return true;
  }
}
