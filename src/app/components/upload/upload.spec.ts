import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImageStateService } from '../../services/image-state.service';
import { Upload } from './upload';

describe('Upload', () => {
  let fixture: ComponentFixture<Upload>;
  let component: Upload;
  let imageState: ImageStateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Upload],
    }).compileComponents();

    fixture = TestBed.createComponent(Upload);
    component = fixture.componentInstance;
    imageState = TestBed.inject(ImageStateService);
    fixture.detectChanges();
  });

  it('creates the component', () => {
    expect(component).toBeTruthy();
  });

  // ── Initial state ──────────────────────────────────────────────────────────

  describe('initial state', () => {
    it('isDragOver starts as false', () => {
      expect(component.isDragOver()).toBe(false);
    });
  });

  // ── Drag-and-drop ─────────────────────────────────────────────────────────

  describe('onDragOver', () => {
    it('sets isDragOver to true', () => {
      component.onDragOver({ preventDefault: vi.fn() } as unknown as DragEvent);
      expect(component.isDragOver()).toBe(true);
    });

    it('calls preventDefault to enable dropping', () => {
      const event = { preventDefault: vi.fn() } as unknown as DragEvent;
      component.onDragOver(event);
      expect(event.preventDefault).toHaveBeenCalled();
    });
  });

  describe('onDragLeave', () => {
    it('resets isDragOver to false', () => {
      component.onDragOver({ preventDefault: vi.fn() } as unknown as DragEvent);
      component.onDragLeave();
      expect(component.isDragOver()).toBe(false);
    });
  });

  describe('onDrop', () => {
    it('calls preventDefault', () => {
      const event = { preventDefault: vi.fn(), dataTransfer: null } as unknown as DragEvent;
      component.onDrop(event);
      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('resets isDragOver to false', () => {
      component.onDragOver({ preventDefault: vi.fn() } as unknown as DragEvent);
      component.onDrop({ preventDefault: vi.fn(), dataTransfer: null } as unknown as DragEvent);
      expect(component.isDragOver()).toBe(false);
    });

    it('does not load a non-image file', () => {
      const file = new File(['text'], 'note.txt', { type: 'text/plain' });
      const event = {
        preventDefault: vi.fn(),
        dataTransfer: { files: [file] },
      } as unknown as DragEvent;
      const spy = vi.spyOn(imageState, 'loadImage');
      component.onDrop(event);
      expect(spy).not.toHaveBeenCalled();
    });

    it('does not crash when dataTransfer has no files', () => {
      const event = {
        preventDefault: vi.fn(),
        dataTransfer: { files: [] },
      } as unknown as DragEvent;
      expect(() => component.onDrop(event)).not.toThrow();
    });

    it('does not crash when dataTransfer is null', () => {
      const event = { preventDefault: vi.fn(), dataTransfer: null } as unknown as DragEvent;
      expect(() => component.onDrop(event)).not.toThrow();
    });
  });

  // ── File input ─────────────────────────────────────────────────────────────

  describe('onFileSelected', () => {
    it('resets the input value after any selection', () => {
      const input = { files: [], value: 'C:\\fakepath\\img.png' } as unknown as HTMLInputElement;
      component.onFileSelected({ target: input } as unknown as Event);
      expect(input.value).toBe('');
    });

    it('does not load a non-image file', () => {
      const file = new File(['pdf'], 'report.pdf', { type: 'application/pdf' });
      const input = { files: [file], value: '' } as unknown as HTMLInputElement;
      const spy = vi.spyOn(imageState, 'loadImage');
      component.onFileSelected({ target: input } as unknown as Event);
      expect(spy).not.toHaveBeenCalled();
    });

    it('does not crash when there are no files', () => {
      const input = { files: [], value: '' } as unknown as HTMLInputElement;
      expect(() => component.onFileSelected({ target: input } as unknown as Event)).not.toThrow();
    });
  });

  // ── Drop-zone click ────────────────────────────────────────────────────────

  describe('onDropZoneClick', () => {
    it('triggers file input click when the target is not inside a <label>', () => {
      const fileInput = fixture.nativeElement.querySelector(
        'input[type="file"][accept="image/jpeg,image/png,image/webp"]',
      ) as HTMLInputElement;
      const spy = vi.spyOn(fileInput, 'click');

      const div = document.createElement('div');
      component.onDropZoneClick({ target: div } as unknown as MouseEvent);

      expect(spy).toHaveBeenCalled();
    });

    it('does not click file input when target is inside a <label>', () => {
      const fileInput = fixture.nativeElement.querySelector(
        'input[type="file"][accept="image/jpeg,image/png,image/webp"]',
      ) as HTMLInputElement;
      const spy = vi.spyOn(fileInput, 'click');

      const label = document.createElement('label');
      const span = document.createElement('span');
      label.appendChild(span);
      component.onDropZoneClick({ target: span } as unknown as MouseEvent);

      expect(spy).not.toHaveBeenCalled();
    });
  });

  // ── Template rendering ─────────────────────────────────────────────────────

  describe('template', () => {
    it('renders the drop zone', () => {
      const dropZone = fixture.nativeElement.querySelector('.drop-zone');
      expect(dropZone).toBeTruthy();
    });

    it('renders the privacy note', () => {
      const note = fixture.nativeElement.querySelector('.privacy-note');
      expect(note).toBeTruthy();
    });

    it('renders a file input for images', () => {
      const inputs = fixture.nativeElement.querySelectorAll('input[type="file"]');
      expect(inputs.length).toBeGreaterThan(0);
    });

    it('applies the "over" class to the drop zone during drag', () => {
      component.onDragOver({ preventDefault: vi.fn() } as unknown as DragEvent);
      fixture.detectChanges();
      const dropZone = fixture.nativeElement.querySelector('.drop-zone');
      expect(dropZone.classList).toContain('over');
    });

    it('removes the "over" class after drag leaves', () => {
      component.onDragOver({ preventDefault: vi.fn() } as unknown as DragEvent);
      fixture.detectChanges();
      component.onDragLeave();
      fixture.detectChanges();
      const dropZone = fixture.nativeElement.querySelector('.drop-zone');
      expect(dropZone.classList).not.toContain('over');
    });
  });
});
