export interface WatermarkAction {
  type: 'watermark';
  text: string;
  seed: number;
}

export interface RedactAction {
  type: 'redact';
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Action = WatermarkAction | RedactAction;
