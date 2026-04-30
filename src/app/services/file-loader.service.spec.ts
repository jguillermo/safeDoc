import { TestBed } from '@angular/core/testing';
import { ImageStateService } from './image-state.service';
import { FileLoaderService } from './file-loader.service';

class MockFileReader {
  onload: ((e: ProgressEvent<FileReader>) => void) | null = null;
  readAsDataURL(_file: File): void {
    this.onload?.({ target: { result: 'data:image/png;base64,abc' } } as unknown as ProgressEvent<FileReader>);
  }
}

class MockImage {
  onload: (() => void) | null = null;
  private _src = '';
  set src(value: string) { this._src = value; this.onload?.(); }
  get src(): string { return this._src; }
  naturalWidth = 100;
  naturalHeight = 80;
}

describe('FileLoaderService', () => {
  let service: FileLoaderService;
  let imageState: ImageStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FileLoaderService);
    imageState = TestBed.inject(ImageStateService);
  });

  it('creates the service', () => {
    expect(service).toBeTruthy();
  });

  // ── Non-image files ────────────────────────────────────────────────────────

  describe('load — non-image files', () => {
    it('does not call imageState.loadImage for text files', () => {
      const spy = vi.spyOn(imageState, 'loadImage');
      service.load(new File(['text'], 'note.txt', { type: 'text/plain' }));
      expect(spy).not.toHaveBeenCalled();
    });

    it('does not call imageState.loadImage for PDF files', () => {
      const spy = vi.spyOn(imageState, 'loadImage');
      service.load(new File(['pdf'], 'report.pdf', { type: 'application/pdf' }));
      expect(spy).not.toHaveBeenCalled();
    });

    it('does not call imageState.loadImage for files with no type', () => {
      const spy = vi.spyOn(imageState, 'loadImage');
      service.load(new File(['data'], 'unknown'));
      expect(spy).not.toHaveBeenCalled();
    });
  });

  // ── Image files ────────────────────────────────────────────────────────────

  describe('load — image files', () => {
    beforeEach(() => {
      vi.stubGlobal('FileReader', MockFileReader);
      vi.stubGlobal('Image', MockImage);
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('calls imageState.loadImage when a JPEG is loaded', () => {
      const spy = vi.spyOn(imageState, 'loadImage');
      service.load(new File(['img'], 'photo.jpg', { type: 'image/jpeg' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('calls imageState.loadImage when a PNG is loaded', () => {
      const spy = vi.spyOn(imageState, 'loadImage');
      service.load(new File(['img'], 'icon.png', { type: 'image/png' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('accepts any image/* MIME type', () => {
      const spy = vi.spyOn(imageState, 'loadImage');
      service.load(new File(['img'], 'photo.webp', { type: 'image/webp' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('resets actions when a new image is loaded', () => {
      imageState.addAction({ type: 'redact', points: [{ x: 0, y: 0 }], size: 5 });
      service.load(new File(['img'], 'new.jpg', { type: 'image/jpeg' }));
      expect(imageState.actions()).toEqual([]);
    });
  });
});
