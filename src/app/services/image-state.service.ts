import { Injectable, signal } from '@angular/core';
import { Action } from '../models/action.model';

@Injectable({ providedIn: 'root' })
export class ImageStateService {
  readonly origImg = signal<HTMLImageElement | null>(null);
  readonly actions = signal<Action[]>([]);

  loadImage(img: HTMLImageElement): void {
    this.origImg.set(img);
    this.actions.set([]);
  }

  reset(): void {
    this.origImg.set(null);
    this.actions.set([]);
  }

  addAction(action: Action): void {
    this.actions.update(a => [...a, action]);
  }

  undo(): boolean {
    if (!this.actions().length) return false;
    this.actions.update(a => a.slice(0, -1));
    return true;
  }
}
