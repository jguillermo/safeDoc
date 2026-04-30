import { TestBed } from '@angular/core/testing';
import { EDITOR_TOOL, EditorTool } from './editor-tool';
import { ToolRegistry } from './tool-registry.service';

function makeStubTool(id: string): EditorTool {
  return {
    id,
    label: id,
    iconSvg: '',
    statusHint: '',
    statusDoneHint: '',
    updateDrag: vi.fn(),
    buildAction: vi.fn(),
    drawCursor: vi.fn(),
    drawDragPreview: vi.fn(),
    applyToCanvas: vi.fn(),
  };
}

describe('ToolRegistry', () => {
  it('all is empty when no tools are registered', () => {
    TestBed.configureTestingModule({});
    const registry = TestBed.inject(ToolRegistry);
    expect(registry.all).toEqual([]);
  });

  it('all contains every registered tool in order', () => {
    const toolA = makeStubTool('a');
    const toolB = makeStubTool('b');
    TestBed.configureTestingModule({
      providers: [
        { provide: EDITOR_TOOL, useValue: toolA, multi: true },
        { provide: EDITOR_TOOL, useValue: toolB, multi: true },
      ],
    });
    const registry = TestBed.inject(ToolRegistry);
    expect(registry.all).toEqual([toolA, toolB]);
  });

  it('get returns the tool for a known id', () => {
    const tool = makeStubTool('redact');
    TestBed.configureTestingModule({
      providers: [{ provide: EDITOR_TOOL, useValue: tool, multi: true }],
    });
    const registry = TestBed.inject(ToolRegistry);
    expect(registry.get('redact')).toBe(tool);
  });

  it('get returns undefined for an unknown id', () => {
    TestBed.configureTestingModule({});
    const registry = TestBed.inject(ToolRegistry);
    expect(registry.get('nonexistent')).toBeUndefined();
  });
});
