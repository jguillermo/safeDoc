export interface WatermarkAction {
  type: 'watermark';
  text: string;
  seed: number;
}

export interface RedactAction {
  type: 'redact';
  left: number;
  top: number;
  width: number;
  height: number;
}

export type Action = WatermarkAction | RedactAction;
