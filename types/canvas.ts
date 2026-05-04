export type Color = {
  r: number;
  g: number;
  b: number;
};

export type Camera = {
  x: number;
  y: number;
  scale: number;
};

export enum LayerType {
  Rectangle,
  Ellipse,
  Path,
  Text,
  Note,
  Image,
  Arrow,
  Frame,
  Stamp,
  Sticky,
  Widget,
  Shape,
};

export enum WidgetType {
  Kanban = "kanban",
  Table = "table",
  Timeline = "timeline",
  Slides = "slides",
  Diagram = "diagram",
};

export type RectangleLayer = {
  type: LayerType.Rectangle;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  value?: string;
  locked?: boolean;
};

export type EllipseLayer = {
  type: LayerType.Ellipse;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  value?: string;
  locked?: boolean;
};

export type PathLayer = {
  type: LayerType.Path;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  points: number[][];
  value?: string;
  locked?: boolean;
};

export type TextLayer = {
  type: LayerType.Text;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  value?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  textAlign?: "left" | "center" | "right";
  locked?: boolean;
};

export type NoteLayer = {
  type: LayerType.Note;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  value?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  textAlign?: "left" | "center" | "right";
  locked?: boolean;
};

export type ImageLayer = {
  type: LayerType.Image;
  x: number;
  y: number;
  height: number;
  width: number;
  src: string;
  fill?: Color;
  value?: string;
  locked?: boolean;
};

export type ArrowLayer = {
  type: LayerType.Arrow;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  startId?: string;
  endId?: string;
  startSide?: Side;
  value?: string;
  variant?: "default" | "line" | "elbow" | "block_arrow";
  locked?: boolean;
};

export type FrameLayer = {
  type: LayerType.Frame;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  value?: string;
  variant?: string;
  locked?: boolean;
};

export type StickyLayer = {
  type: LayerType.Sticky;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  value?: string;
  locked?: boolean;
};

export type StampLayer = {
  type: LayerType.Stamp;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  value?: string;
  locked?: boolean;
};

export type Point = {
  x: number;
  y: number;
};

export type XYWH = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type WidgetLayer = {
  type: LayerType.Widget;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  widgetType: WidgetType;
  data?: any;
  locked?: boolean;
};

export type ShapeLayer = {
  type: LayerType.Shape;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  svgData: string;
  name: string;
  value?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  textAlign?: "left" | "center" | "right";
  locked?: boolean;
};

export enum Side {
  Top = 1,
  Bottom = 2,
  Left = 4,
  Right = 8,
};

export type CanvasState = (
  | {
      mode: CanvasMode.None;
    }
  | {
      mode: CanvasMode.SelectionNet;
      origin: Point;
      current?: Point;
    }
  | {
      mode: CanvasMode.Translating;
      current: Point;
    }
  | {
      mode: CanvasMode.Inserting;
      layerType: LayerType.Ellipse | LayerType.Rectangle | LayerType.Text | LayerType.Note | LayerType.Arrow | LayerType.Frame | LayerType.Shape;
      startId?: string;
      origin?: Point;
      current?: Point;
      variant?: string;
    }
  | {
      mode: CanvasMode.Pencil;
    }
  | {
      mode: CanvasMode.Eraser;
    }
  | {
      mode: CanvasMode.Pressing;
      origin: Point;
    }
  | {
      mode: CanvasMode.Resizing;
      initialBounds: XYWH;
      corner: Side;
    }
  | {
      mode: CanvasMode.Panning;
    }
) & {
  showApps?: boolean;
  showTemplates?: boolean;
  showMinimap?: boolean;
  showLayers?: boolean;
  showShapes?: boolean;
  showShapesMenu?: boolean;
  showFrameMenu?: boolean;
  editingDiagramId?: string;
};

export enum CanvasMode {
  None,
  Pressing,
  SelectionNet,
  Translating,
  Inserting,
  Resizing,
  Pencil,
  Panning,
  Eraser,
};

export enum GridType {
  None = "none",
  Dots = "dots",
  Grid = "grid",
};

export type CanvasSettings = {
  background: string;
  gridType: GridType;
};

export type Layer = 
  | RectangleLayer 
  | EllipseLayer 
  | PathLayer 
  | TextLayer 
  | NoteLayer 
  | ImageLayer 
  | ArrowLayer 
  | FrameLayer 
  | StickyLayer 
  | StampLayer
  | WidgetLayer
  | ShapeLayer;

export const PRIMITIVE_SHAPES: Record<string, { name: string, svgData: string, width: number, height: number }> = {
  rhombus: {
    name: "Rhombus",
    svgData: '<path d="M 50 0 L 100 50 L 50 100 L 0 50 Z" />',
    width: 100,
    height: 100,
  },
  triangle: {
    name: "Triangle",
    svgData: '<path d="M 50 0 L 100 100 L 0 100 Z" />',
    width: 100,
    height: 100,
  },
  divider: {
    name: "Divider",
    svgData: '<path d="M 0 50 L 100 50" />',
    width: 300,
    height: 100,
  }
};

export const FRAME_PRESETS = [
  { id: "custom", label: "Custom", icon: "Crop", width: 800, height: 600 },
  { id: "a4", label: "A4", icon: "FileText", width: 595, height: 842 }, // points
  { id: "letter", label: "Letter", icon: "FileText", width: 612, height: 792 },
  { id: "16_9", label: "16 : 9", icon: "RectangleHorizontal", width: 960, height: 540 },
  { id: "4_3", label: "4 : 3", icon: "RectangleHorizontal", width: 800, height: 600 },
  { id: "1_1", label: "1 : 1", icon: "Square", width: 600, height: 600 },
  { id: "mobile", label: "Mobile", icon: "Smartphone", width: 375, height: 812 },
  { id: "tablet", label: "Tablet", icon: "Tablet", width: 768, height: 1024 },
  { id: "desktop", label: "Desktop", icon: "Monitor", width: 1440, height: 900 },
];
