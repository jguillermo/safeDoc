import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileLoaderService } from '../../services/file-loader.service';
import { Upload } from './upload';

describe('Upload', () => {
  let fixture: ComponentFixture<Upload>;
  let component: Upload;
  let fileLoader: FileLoaderService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Upload],
      providers: [
        { provide: FileLoaderService, useValue: { load: vi.fn() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Upload);
    component = fixture.componentInstance;
    fileLoader = TestBed.inject(FileLoaderService);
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

    it('delegates to fileLoader.load when a file is dropped', () => {
      const file = new File(['img'], 'photo.jpg', { type: 'image/jpeg' });
      const event = {
        preventDefault: vi.fn(),
        dataTransfer: { files: [file] },
      } as unknown as DragEvent;
      component.onDrop(event);
      expect(fileLoader.load).toHaveBeenCalledWith(file);
    });

    it('does not call fileLoader.load when no file is dropped', () => {
      const event = {
        preventDefault: vi.fn(),
        dataTransfer: { files: [] },
      } as unknown as DragEvent;
      component.onDrop(event);
      expect(fileLoader.load).not.toHaveBeenCalled();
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

    it('delegates to fileLoader.load when a file is selected', () => {
      const file = new File(['img'], 'photo.png', { type: 'image/png' });
      const input = { files: [file], value: '' } as unknown as HTMLInputElement;
      component.onFileSelected({ target: input } as unknown as Event);
      expect(fileLoader.load).toHaveBeenCalledWith(file);
    });

    it('does not call fileLoader.load when no file is selected', () => {
      const input = { files: [], value: '' } as unknown as HTMLInputElement;
      component.onFileSelected({ target: input } as unknown as Event);
      expect(fileLoader.load).not.toHaveBeenCalled();
    });
  });

  // ── onCameraClick ─────────────────────────────────────────────────────────

  describe('onCameraClick', () => {
    it('triggers the camera input click', () => {
      const cameraInput = fixture.nativeElement.querySelector(
        'input[type="file"][accept="image/*"]',
      ) as HTMLInputElement;
      const spy = vi.spyOn(cameraInput, 'click');
      component.onCameraClick(new MouseEvent('click'));
      expect(spy).toHaveBeenCalled();
    });

    it('stops the event from propagating to the drop zone', () => {
      const event = new MouseEvent('click');
      const spy = vi.spyOn(event, 'stopPropagation');
      component.onCameraClick(event);
      expect(spy).toHaveBeenCalled();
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
      expect(fixture.nativeElement.querySelector('.drop-zone')).toBeTruthy();
    });

    it('renders the privacy note', () => {
      expect(fixture.nativeElement.querySelector('.privacy-note')).toBeTruthy();
    });

    it('renders at least one file input', () => {
      const inputs = fixture.nativeElement.querySelectorAll('input[type="file"]');
      expect(inputs.length).toBeGreaterThan(0);
    });

    it('applies the "over" class to the drop zone during drag', () => {
      component.onDragOver({ preventDefault: vi.fn() } as unknown as DragEvent);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.drop-zone').classList).toContain('over');
    });

    it('removes the "over" class after drag leaves', () => {
      component.onDragOver({ preventDefault: vi.fn() } as unknown as DragEvent);
      fixture.detectChanges();
      component.onDragLeave();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.drop-zone').classList).not.toContain('over');
    });
  });
});
