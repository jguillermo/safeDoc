import { TestBed } from '@angular/core/testing';
import { CanvasRendererService } from './services/canvas-renderer.service';
import { App } from './app';

function makeMockCanvasCtx(canvas: HTMLCanvasElement) {
  return {
    canvas,
    save: vi.fn(), restore: vi.fn(), clearRect: vi.fn(), drawImage: vi.fn(),
    fillRect: vi.fn(), beginPath: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(),
    stroke: vi.fn(), arc: vi.fn(), translate: vi.fn(), rotate: vi.fn(),
    measureText: vi.fn().mockReturnValue({ width: 50 }),
    strokeText: vi.fn(), fillText: vi.fn(), clip: vi.fn(), closePath: vi.fn(),
    setLineDash: vi.fn(), strokeRect: vi.fn(),
    font: '', textBaseline: '', textAlign: '',
    globalAlpha: 1, strokeStyle: '', fillStyle: '',
    lineWidth: 0, lineJoin: '', lineCap: '', filter: 'none',
  } as unknown as CanvasRenderingContext2D;
}

describe('App', () => {
  let getContextSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation(function (this: HTMLCanvasElement) {
        return makeMockCanvasCtx(this);
      });

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        {
          provide: CanvasRendererService,
          useValue: {
            redrawAll: vi.fn(),
            renderWatermark: vi.fn(),
            applyAction: vi.fn(),
            capsulePath: vi.fn(),
          },
        },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    getContextSpy.mockRestore();
  });

  it('creates the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the editor component', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-editor')).toBeTruthy();
  });

  it('renders the editor toolbar', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.toolbar')).toBeTruthy();
  });
});
