import * as fabric from "fabric";
import * as material from "material-colors";

export const JSON_KEYS = [
  "name",
  "gradientAngle",
  "selectable",
  "hasControls",
  "linkData",
  "editable",
  "extensionType",
  "extension"
];

export const filters = [
  "none",
  "polaroid",
  "sepia",
  "kodachrome",
  "contrast",
  "brightness",
  "greyscale",
  "brownie",
  "vintage",
  "technicolor",
  "pixelate",
  "invert",
  "blur",
  "sharpen",
  "emboss",
  "removecolor",
  "blacknwhite",
  "vibrance",
  "blendcolor",
  "huerotate",
  "resize",
  "saturation",
  "gamma",
];

export const fonts = [
  "Arial",
  "Arial Black",
  "Verdana",
  "Helvetica",
  "Tahoma",
  "Trebuchet MS",
  "Times New Roman",
  "Georgia",
  "Garamond",
  "Courier New",
  "Brush Script MT",
  "Palatino",
  "Bookman",
  "Comic Sans MS",
  "Impact",
  "Lucida Sans Unicode",
  "Geneva",
  "Lucida Console",
  "Inter",
  "Roboto",
  "Playfair Display",
  "Montserrat",
  "Lato",
  "Oswald",
  "Raleway",
  "Merriweather",
  "Poppins",
  "Open Sans",
  "Ubuntu",
  "Pacifico",
  "Dancing Script",
  "Abril Fatface",
  "Righteous",
  "Shadows Into Light",
  "Lobster",
  "Comfortaa",
  "Caveat",
  "Cinzel",
  "Bebas Neue",
  "Fira Sans",
  "Quicksand",
  "Kanit",
  "Josefin Sans",
  "Alumni Sans",
  "Indie Flower",
  "Great Vibes"
];

export const DESIGN_PRESETS = [
  { name: "Instagram Post", width: 1080, height: 1080 },
  { name: "Instagram Story", width: 1080, height: 1920 },
  { name: "YouTube Thumbnail", width: 1280, height: 720 },
  { name: "YouTube Banner", width: 2560, height: 1440 },
  { name: "LinkedIn Post", width: 1200, height: 627 },
  { name: "LinkedIn Banner", width: 1584, height: 396 },
  { name: "Facebook Post", width: 1200, height: 630 },
  { name: "Facebook Cover", width: 820, height: 312 },
  { name: "Twitter Post", width: 1600, height: 900 },
  { name: "A4 Document", width: 794, height: 1123 },
  { name: "Presentation", width: 1920, height: 1080 },
  { name: "Poster", width: 420, height: 594 },
];

export const selectionDependentTools = [
  "fill",
  "font",
  "filter",
  "opacity",
  "remove-bg",
  "stroke-color",
  "stroke-width",
];

export const colors = [
  material.red["500"],
  material.pink["500"],
  material.purple["500"],
  material.deepPurple["500"],
  material.indigo["500"],
  material.blue["500"],
  material.lightBlue["500"],
  material.cyan["500"],
  material.teal["500"],
  material.green["500"],
  material.lightGreen["500"],
  material.lime["500"],
  material.yellow["500"],
  material.amber["500"],
  material.orange["500"],
  material.deepOrange["500"],
  material.brown["500"],
  material.blueGrey["500"],
  "transparent",
];

export type ActiveTool =
  | "select"
  | "shapes"
  | "text"
  | "images"
  | "draw"
  | "fill"
  | "stroke-color"
  | "stroke-width"
  | "font"
  | "opacity"
  | "layers"
  | "filter"
  | "settings"
  | "ai"
  | "remove-bg"
  | "elements"
  | "templates";

export const FILL_COLOR = "rgba(0,0,0,1)";
export const STROKE_COLOR = "rgba(0,0,0,1)";
export const STROKE_WIDTH = 2;
export const STROKE_DASH_ARRAY = [];
export const FONT_FAMILY = "Arial";
export const FONT_SIZE = 32;
export const FONT_WEIGHT = 400;

export const CIRCLE_OPTIONS = {
  radius: 225,
  left: 100,
  top: 100,
  fill: FILL_COLOR,
  stroke: STROKE_COLOR,
  strokeWidth: STROKE_WIDTH,
};

export const RECTANGLE_OPTIONS = {
  left: 100,
  top: 100,
  fill: FILL_COLOR,
  stroke: STROKE_COLOR,
  strokeWidth: STROKE_WIDTH,
  width: 400,
  height: 400,
  angle: 0,
};

export const DIAMOND_OPTIONS = {
  left: 100,
  top: 100,
  fill: FILL_COLOR,
  stroke: STROKE_COLOR,
  strokeWidth: STROKE_WIDTH,
  width: 600,
  height: 600,
  angle: 0,
};

export const TRIANGLE_OPTIONS = {
  left: 100,
  top: 100,
  fill: FILL_COLOR,
  stroke: STROKE_COLOR,
  strokeWidth: STROKE_WIDTH,
  width: 400,
  height: 400,
  angle: 0,
};

export const TEXT_OPTIONS = {
  left: 100,
  top: 100,
  fill: FILL_COLOR,
  fontSize: FONT_SIZE,
  fontFamily: FONT_FAMILY,
};

export interface EditorHookProps {
  defaultState?: string;
  defaultWidth?: number;
  defaultHeight?: number;
  clearSelectionCallback?: () => void;
  saveCallback?: (values: {
    json: string;
    height: number;
    width: number;
  }) => void;
};

export type BuildEditorProps = {
  undo: () => void; redo: () => void; save: (skip?: boolean) => void; canUndo: () => boolean; canRedo: () => boolean;
  autoZoom: () => void; copy: () => void; paste: () => void; canvas: fabric.Canvas;
  fillColor: string; strokeColor: string; strokeWidth: number; selectedObjects: fabric.Object[];
  strokeDashArray: number[]; fontFamily: string; setStrokeDashArray: (value: number[]) => void;
  setFillColor: (value: string) => void; setStrokeColor: (value: string) => void;
  setStrokeWidth: (value: number) => void; setFontFamily: (value: string) => void;
};

export interface Editor {
  savePng: () => void; saveJpg: () => void; saveSvg: () => void; saveJson: () => void;
  loadJson: (json: string) => void; onUndo: () => void; onRedo: () => void;
  canUndo: () => boolean; canRedo: () => boolean; autoZoom: () => void; zoomIn: () => void; zoomOut: () => void;
  fitToScreen: () => void;
  getWorkspace: () => fabric.Object | undefined; changeBackground: (value: string) => void;
  changeSize: (value: { width: number; height: number }) => void; enableDrawingMode: () => void;
  disableDrawingMode: () => void; onCopy: () => void; onPaste: () => void;
  changeImageFilter: (value: string) => void; addImage: (value: string) => void; delete: () => void;
  changeFontSize: (value: number) => void; getActiveFontSize: () => number;
  changeTextAlign: (value: string) => void; getActiveTextAlign: () => string;
  changeFontUnderline: (value: boolean) => void; getActiveFontUnderline: () => boolean;
  changeFontLinethrough: (value: boolean) => void; getActiveFontLinethrough: () => boolean;
  changeFontStyle: (value: string) => void; getActiveFontStyle: () => string;
  changeFontWeight: (value: number) => void; getActiveFontWeight: () => number;
  getActiveFontFamily: () => string; changeFontFamily: (value: string) => void;
  addText: (value: string, options?: any) => void; getActiveOpacity: () => number;
  changeOpacity: (value: number) => void; bringForward: () => void; sendBackwards: () => void;
  changeStrokeWidth: (value: number) => void; changeFillColor: (value: any) => void;
  changeLineHeight: (value: number) => void; getActiveLineHeight: () => number;
  changeCharSpacing: (value: number) => void; getActiveCharSpacing: () => number;
  changeStrokeColor: (value: string) => void; changeStrokeDashArray: (value: number[]) => void;
  addCircle: () => void; addSoftRectangle: () => void; addRectangle: () => void;
  addTriangle: () => void; addInverseTriangle: () => void; addDiamond: () => void;
  addShape: (svgData: string) => void;
  canvas: fabric.Canvas; getActiveFillColor: () => string; getActiveStrokeColor: () => string;
  getActiveStrokeWidth: () => number; getActiveStrokeDashArray: () => number[];
  selectedObjects: fabric.Object[];
};
