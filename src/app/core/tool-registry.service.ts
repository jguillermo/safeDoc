import { Injectable, inject } from '@angular/core';
import { EDITOR_TOOL, EditorTool } from './editor-tool';

@Injectable({ providedIn: 'root' })
export class ToolRegistry {
  readonly all: EditorTool[] = inject(EDITOR_TOOL, { optional: true }) ?? [];
  private readonly map = new Map(this.all.map(t => [t.id, t]));

  get(id: string): EditorTool | undefined {
    return this.map.get(id);
  }
}
