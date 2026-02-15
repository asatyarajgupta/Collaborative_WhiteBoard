export interface DrawEvent {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  color: string;
  userId: string;
}

export interface Position {
  x: number;
  y: number;
}