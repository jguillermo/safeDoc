import { TestBed } from '@angular/core/testing';
import { Action } from '../models/action.model';
import { ImageStateService } from './image-state.service';

describe('ImageStateService', () => {
  let service: ImageStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ImageStateService);
  });

  it('creates the service', () => {
    expect(service).toBeTruthy();
  });

  it('starts with null origImg and empty actions', () => {
    expect(service.origImg()).toBeNull();
    expect(service.actions()).toEqual([]);
  });

  // ── loadImage ──────────────────────────────────────────────────────────────

  describe('loadImage', () => {
    it('sets origImg to the provided image', () => {
      const img = new Image();
      service.loadImage(img);
      expect(service.origImg()).toBe(img);
    });

    it('replaces a previously loaded image', () => {
      service.loadImage(new Image());
      const img2 = new Image();
      service.loadImage(img2);
      expect(service.origImg()).toBe(img2);
    });

    it('clears pre-existing actions', () => {
      service.addAction({ type: 'redact', points: [{ x: 0, y: 0 }], size: 5 });
      service.loadImage(new Image());
      expect(service.actions()).toEqual([]);
    });
  });

  // ── reset ──────────────────────────────────────────────────────────────────

  describe('reset', () => {
    it('sets origImg to null', () => {
      service.loadImage(new Image());
      service.reset();
      expect(service.origImg()).toBeNull();
    });

    it('clears all actions', () => {
      service.addAction({ type: 'redact', points: [{ x: 0, y: 0 }], size: 5 });
      service.reset();
      expect(service.actions()).toEqual([]);
    });

    it('is idempotent on an already-reset service', () => {
      service.reset();
      expect(service.origImg()).toBeNull();
      expect(service.actions()).toEqual([]);
    });
  });

  // ── addAction ──────────────────────────────────────────────────────────────

  describe('addAction', () => {
    it('appends a redact action', () => {
      const a: Action = { type: 'redact', points: [{ x: 0, y: 0 }, { x: 50, y: 50 }], size: 8 };
      service.addAction(a);
      expect(service.actions()).toEqual([a]);
    });

    it('appends a blur action', () => {
      const a: Action = { type: 'blur', points: [{ x: 10, y: 10 }], size: 20 };
      service.addAction(a);
      expect(service.actions()).toEqual([a]);
    });

    it('preserves insertion order across multiple adds', () => {
      const a1: Action = { type: 'redact', points: [{ x: 0, y: 0 }], size: 5 };
      const a2: Action = { type: 'blur', points: [{ x: 10, y: 10 }], size: 15 };
      const a3: Action = { type: 'redact', points: [{ x: 20, y: 20 }], size: 5 };
      service.addAction(a1);
      service.addAction(a2);
      service.addAction(a3);
      expect(service.actions()).toEqual([a1, a2, a3]);
    });

    it('does not mutate earlier signal snapshots', () => {
      service.addAction({ type: 'redact', points: [{ x: 0, y: 0 }], size: 5 });
      const snapshot = service.actions();
      service.addAction({ type: 'blur', points: [{ x: 1, y: 1 }], size: 10 });
      expect(snapshot).toHaveLength(1);
    });
  });

  // ── undo ───────────────────────────────────────────────────────────────────

  describe('undo', () => {
    it('returns false when there are no actions', () => {
      expect(service.undo()).toBe(false);
    });

    it('leaves the empty list unchanged', () => {
      service.undo();
      expect(service.actions()).toEqual([]);
    });

    it('removes the last action and returns true', () => {
      const a1: Action = { type: 'redact', points: [{ x: 0, y: 0 }], size: 5 };
      const a2: Action = { type: 'blur', points: [{ x: 5, y: 5 }], size: 15 };
      service.addAction(a1);
      service.addAction(a2);
      expect(service.undo()).toBe(true);
      expect(service.actions()).toEqual([a1]);
    });

    it('returns false after the last action has been removed', () => {
      service.addAction({ type: 'redact', points: [{ x: 0, y: 0 }], size: 5 });
      service.undo();
      expect(service.undo()).toBe(false);
    });

    it('can undo all actions sequentially', () => {
      service.addAction({ type: 'redact', points: [{ x: 0, y: 0 }], size: 5 });
      service.addAction({ type: 'blur', points: [{ x: 1, y: 1 }], size: 10 });
      service.undo();
      service.undo();
      expect(service.actions()).toEqual([]);
    });
  });
});
