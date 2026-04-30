export interface Point {
  x: number;
  y: number;
}

export interface Action {
  readonly type: string;
  readonly points: readonly Point[];
  readonly size: number;
}
