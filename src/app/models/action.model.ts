export interface Point {
  x: number;
  y: number;
}

export interface RedactAction {
  type: 'redact';
  points: Point[];   // [start, end] for a straight stroke
  size: number;
}

export interface BlurAction {
  type: 'blur';
  points: Point[];   // [start, end] for a straight stroke
  size: number;      // intensity derived from size in renderer
}

export type Action = RedactAction | BlurAction;
