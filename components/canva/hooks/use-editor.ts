import * as fabric from "fabric";
import { useCallback, useState, useMemo, useRef } from "react";

import { 
  Editor, 
  FILL_COLOR,
  STROKE_WIDTH,
  STROKE_COLOR,
  CIRCLE_OPTIONS,
  DIAMOND_OPTIONS,
  TRIANGLE_OPTIONS,
  BuildEditorProps, 
  RECTANGLE_OPTIONS,
  EditorHookProps,
  STROKE_DASH_ARRAY,
  TEXT_OPTIONS,
  FONT_FAMILY,
  FONT_WEIGHT,
  FONT_SIZE,
  JSON_KEYS,
} from "../types";
import { useHistory } from "./use-history";
import { 
  createFilter, 
  downloadFile, 
  isTextType,
  transformText
} from "../utils";
import { useHotkeys } from "./use-hotkeys";
import { useClipboard } from "./use-clipboard";
import { useAutoResize } from "./use-auto-resize";
import { useCanvasEvents } from "./use-canvas-events";
import { useWindowEvents } from "./use-window-events";
import { useLoadState } from "./use-load-state";
import { initAligningGuidelines } from "./use-alignment-guides";

const buildEditor = ({
  save,
  undo,
  redo,
  canRedo,
  canUndo,
  autoZoom,
  copy,
  paste,
  canvas,
  fillColor,
  fontFamily,
  setFontFamily,
  setFillColor,
  strokeColor,
  setStrokeColor,
  strokeWidth,
  setStrokeWidth,
  selectedObjects,
  strokeDashArray,
  setStrokeDashArray,
}: BuildEditorProps): Editor => {
  const generateSaveOptions = () => {
    const workspace = getWorkspace() as fabric.Rect;
    
    if (!workspace) {
      return {
        name: "Image",
        format: "png",
        quality: 1,
        multiplier: 1,
        width: canvas.width || 0,
        height: canvas.height || 0,
        left: 0,
        top: 0,
      };
    }

    const { width, height, left, top } = workspace;

    return {
      name: "Image",
      format: "png",
      quality: 1,
      multiplier: 1,
      width,
      height,
      left,
      top,
    };
  };

  const savePng = () => {
    const options = generateSaveOptions();
    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
    // @ts-ignore
    const dataUrl = canvas.toDataURL(options);
    downloadFile(dataUrl, "png");
    autoZoom();
  };

  const saveSvg = () => {
    const options = generateSaveOptions();
    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
    // @ts-ignore
    const dataUrl = canvas.toDataURL(options);
    downloadFile(dataUrl, "svg");
    autoZoom();
  };

  const saveJpg = () => {
    const options = generateSaveOptions();
    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
    // @ts-ignore
    const dataUrl = canvas.toDataURL(options);
    downloadFile(dataUrl, "jpg");
    autoZoom();
  };

  const saveJson = async () => {
    const dataUrl = canvas.toObject(JSON_KEYS);
    await transformText(dataUrl.objects);
    const fileString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(dataUrl, null, "\t"),
    )}`;
    downloadFile(fileString, "json");
  };

  const loadJson = async (json: string) => {
    const data = JSON.parse(json);
    await canvas.loadFromJSON(data);
    autoZoom();
  };

  const getWorkspace = () => {
    return canvas.getObjects().find((object: any) => object.name === "clip") || canvas.getObjects().find((object: any) => object.type === "rect" && (object.width > 200 || object.height > 200));
  };

  const center = (object: fabric.Object) => {
    const workspace = getWorkspace();
    const center = workspace?.getCenterPoint();
    if (!center) return;
    // @ts-ignore
    canvas._centerObject(object, center);
  };

  const addToCanvas = (object: fabric.Object) => {
    center(object);
    canvas.add(object);
    canvas.setActiveObject(object);
  };

  return {
    savePng, saveJpg, saveSvg, saveJson, loadJson, canUndo, canRedo, autoZoom, getWorkspace,
    fitToScreen: () => autoZoom(),
    zoomIn: () => {
      let zoomRatio = canvas.getZoom();
      zoomRatio += 0.05;
      const center = canvas.getVpCenter();
      canvas.zoomToPoint(new fabric.Point(center.x, center.y), zoomRatio > 1 ? 1 : zoomRatio);
    },
    zoomOut: () => {
      let zoomRatio = canvas.getZoom();
      zoomRatio -= 0.05;
      const center = canvas.getVpCenter();
      canvas.zoomToPoint(new fabric.Point(center.x, center.y), zoomRatio < 0.2 ? 0.2 : zoomRatio);
    },
    changeSize: (value: { width: number; height: number }) => {
      const workspace = getWorkspace();
      workspace?.set(value);
      autoZoom();
      save();
    },
    changeBackground: (value: string) => {
      const workspace = getWorkspace();
      workspace?.set({ fill: value });
      canvas.renderAll();
      save();
    },
    enableDrawingMode: () => {
      canvas.discardActiveObject();
      canvas.renderAll();
      canvas.isDrawingMode = true;
      
      // Ensure brush is initialized for Fabric v7
      if (!canvas.freeDrawingBrush) {
        // @ts-ignore
        canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
      }

      if (canvas.freeDrawingBrush) {
        // @ts-ignore
        canvas.freeDrawingBrush.width = strokeWidth;
        // @ts-ignore
        canvas.freeDrawingBrush.color = strokeColor;
      }
    },
    disableDrawingMode: () => {
      canvas.isDrawingMode = false;
    },
    onUndo: () => undo(),
    onRedo: () => redo(),
    onCopy: () => copy(),
    onPaste: () => paste(),
    changeImageFilter: (value: string) => {
      const objects = canvas.getActiveObjects();
      objects.forEach((object: any) => {
        if (object.type === "image") {
          const imageObject = object as fabric.Image;
          const effect = createFilter(value);
          imageObject.filters = effect ? [effect] : [];
          imageObject.applyFilters();
          canvas.renderAll();
        }
      });
    },
    addImage: async (value: string) => {
      const image = await fabric.Image.fromURL(value, { crossOrigin: "anonymous" });
      const workspace = getWorkspace();
      image.scaleToWidth(workspace?.width || 0);
      image.scaleToHeight(workspace?.height || 0);
      addToCanvas(image);
    },
    delete: () => {
      canvas.getActiveObjects().forEach((object: any) => canvas.remove(object));
      canvas.discardActiveObject();
      canvas.renderAll();
    },
    addText: (value, options) => {
      const object = new fabric.Textbox(value, {
        ...TEXT_OPTIONS,
        fill: fillColor,
        ...options,
      });
      addToCanvas(object);
    },
    getActiveOpacity: () => {
      const selectedObject = selectedObjects[0];
      return selectedObject ? (selectedObject.get("opacity") || 1) : 1;
    },
    changeFontSize: (value: number) => {
      canvas.getActiveObjects().forEach((object: any) => {
        if (isTextType(object.type)) {
          // @ts-ignore
          object.set({ fontSize: value });
        }
      });
      canvas.renderAll();
    },
    getActiveFontSize: () => {
      const selectedObject = selectedObjects[0];
      // @ts-ignore
      return selectedObject ? (selectedObject.get("fontSize") || FONT_SIZE) : FONT_SIZE;
    },
    changeTextAlign: (value: string) => {
      canvas.getActiveObjects().forEach((object: any) => {
        if (isTextType(object.type)) {
          // @ts-ignore
          object.set({ textAlign: value });
        }
      });
      canvas.renderAll();
    },
    getActiveTextAlign: () => {
      const selectedObject = selectedObjects[0];
      // @ts-ignore
      return selectedObject ? (selectedObject.get("textAlign") || "left") : "left";
    },
    changeFontUnderline: (value: boolean) => {
      canvas.getActiveObjects().forEach((object: any) => {
        if (isTextType(object.type)) {
          // @ts-ignore
          object.set({ underline: value });
        }
      });
      canvas.renderAll();
    },
    getActiveFontUnderline: () => {
      const selectedObject = selectedObjects[0];
      // @ts-ignore
      return selectedObject ? (selectedObject.get("underline") || false) : false;
    },
    changeFontLinethrough: (value: boolean) => {
      canvas.getActiveObjects().forEach((object: any) => {
        if (isTextType(object.type)) {
          // @ts-ignore
          object.set({ linethrough: value });
        }
      });
      canvas.renderAll();
    },
    getActiveFontLinethrough: () => {
      const selectedObject = selectedObjects[0];
      // @ts-ignore
      return selectedObject ? (selectedObject.get("linethrough") || false) : false;
    },
    changeFontStyle: (value: string) => {
      canvas.getActiveObjects().forEach((object: any) => {
        if (isTextType(object.type)) {
          // @ts-ignore
          object.set({ fontStyle: value });
        }
      });
      canvas.renderAll();
    },
    getActiveFontStyle: () => {
      const selectedObject = selectedObjects[0];
      // @ts-ignore
      return selectedObject ? (selectedObject.get("fontStyle") || "normal") : "normal";
    },
    changeFontWeight: (value: number) => {
      canvas.getActiveObjects().forEach((object: any) => {
        if (isTextType(object.type)) {
          // @ts-ignore
          object.set({ fontWeight: value });
        }
      });
      canvas.renderAll();
    },
    changeOpacity: (value: number) => {
      canvas.getActiveObjects().forEach((object: any) => {
        object.set({ opacity: value });
      });
      canvas.renderAll();
    },
    bringForward: () => {
      canvas.getActiveObjects().forEach((object) => {
        canvas.bringObjectForward(object);
      });
      canvas.renderAll();
      const workspace = getWorkspace();
      if (workspace) canvas.sendObjectToBack(workspace);
    },
    sendBackwards: () => {
      canvas.getActiveObjects().forEach((object) => {
        canvas.sendObjectBackwards(object);
      });
      canvas.renderAll();
      const workspace = getWorkspace();
      if (workspace) canvas.sendObjectToBack(workspace);
    },
    changeFontFamily: (value: string) => {
      setFontFamily(value);
      
      // Dynamically load Google Font if not a system font
      const SYSTEM_FONTS = [
        "Arial", "Arial Black", "Verdana", "Helvetica", "Tahoma", "Trebuchet MS", 
        "Times New Roman", "Georgia", "Garamond", "Courier New", "Brush Script MT", 
        "Palatino", "Bookman", "Comic Sans MS", "Impact", "Lucida Sans Unicode", 
        "Geneva", "Lucida Console"
      ];

      if (!SYSTEM_FONTS.includes(value)) {
        const linkId = `font-full-${value.replace(/ /g, "-").toLowerCase()}`;
        if (!document.getElementById(linkId)) {
          const link = document.createElement("link");
          link.id = linkId;
          link.rel = "stylesheet";
          link.href = `https://fonts.googleapis.com/css2?family=${value.replace(/ /g, "+")}:wght@400;700&display=swap`;
          document.head.appendChild(link);
        }
      }

      canvas.getActiveObjects().forEach((object: any) => {
        if (isTextType(object.type)) {
          // @ts-ignore
          object.set({ fontFamily: value });
        }
      });
      canvas.renderAll();
      save();
    },
    changeLineHeight: (value: number) => {
      canvas.getActiveObjects().forEach((object: any) => {
        if (isTextType(object.type)) {
          object.set({ lineHeight: value });
        }
      });
      canvas.renderAll();
    },
    getActiveLineHeight: () => {
      const selectedObject = selectedObjects[0];
      return selectedObject ? (selectedObject.get("lineHeight") || 1.16) : 1.16;
    },
    changeCharSpacing: (value: number) => {
      canvas.getActiveObjects().forEach((object: any) => {
        if (isTextType(object.type)) {
          object.set({ charSpacing: value });
        }
      });
      canvas.renderAll();
    },
    getActiveCharSpacing: () => {
      const selectedObject = selectedObjects[0];
      return selectedObject ? (selectedObject.get("charSpacing") || 0) : 0;
    },
    changeFillColor: (value: any) => {
      if (typeof value === "string") setFillColor(value);
      canvas.getActiveObjects().forEach((object: any) => {
        object.set({ fill: value });
      });
      canvas.renderAll();
    },
    changeStrokeColor: (value: string) => {
      setStrokeColor(value);
      canvas.getActiveObjects().forEach((object: any) => {
        if (isTextType(object.type)) {
          object.set({ fill: value });
          return;
        }
        object.set({ stroke: value });
      });
      if (canvas.freeDrawingBrush) {
        // @ts-ignore
        canvas.freeDrawingBrush.color = value;
      }
      canvas.renderAll();
    },
    changeStrokeWidth: (value: number) => {
      setStrokeWidth(value);
      canvas.getActiveObjects().forEach((object: any) => {
        object.set({ strokeWidth: value });
      });
      if (canvas.freeDrawingBrush) {
        // @ts-ignore
        canvas.freeDrawingBrush.width = value;
      }
      canvas.renderAll();
    },
    changeStrokeDashArray: (value: number[]) => {
      setStrokeDashArray(value);
      canvas.getActiveObjects().forEach((object: any) => {
        object.set({ strokeDashArray: value });
      });
      canvas.renderAll();
    },
    addCircle: () => {
      const object = new fabric.Circle({ ...CIRCLE_OPTIONS, fill: fillColor, stroke: strokeColor, strokeWidth: strokeWidth, strokeDashArray: strokeDashArray });
      addToCanvas(object);
    },
    addSoftRectangle: () => {
      const object = new fabric.Rect({ ...RECTANGLE_OPTIONS, rx: 50, ry: 50, fill: fillColor, stroke: strokeColor, strokeWidth: strokeWidth, strokeDashArray: strokeDashArray });
      addToCanvas(object);
    },
    addRectangle: () => {
      const object = new fabric.Rect({ ...RECTANGLE_OPTIONS, fill: fillColor, stroke: strokeColor, strokeWidth: strokeWidth, strokeDashArray: strokeDashArray });
      addToCanvas(object);
    },
    addTriangle: () => {
      const object = new fabric.Triangle({ ...TRIANGLE_OPTIONS, fill: fillColor, stroke: strokeColor, strokeWidth: strokeWidth, strokeDashArray: strokeDashArray });
      addToCanvas(object);
    },
    addInverseTriangle: () => {
      const { height, width } = TRIANGLE_OPTIONS;
      const object = new fabric.Polygon([{ x: 0, y: 0 }, { x: width, y: 0 }, { x: width / 2, y: height }], { ...TRIANGLE_OPTIONS, fill: fillColor, stroke: strokeColor, strokeWidth: strokeWidth, strokeDashArray: strokeDashArray });
      addToCanvas(object);
    },
    addDiamond: () => {
      const { height, width } = DIAMOND_OPTIONS;
      const object = new fabric.Polygon([{ x: width / 2, y: 0 }, { x: width, y: height / 2 }, { x: width / 2, y: height }, { x: 0, y: height / 2 }], { ...DIAMOND_OPTIONS, fill: fillColor, stroke: strokeColor, strokeWidth: strokeWidth, strokeDashArray: strokeDashArray });
      addToCanvas(object);
    },
    addShape: async (svgData: string) => {
      const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg">${svgData}</svg>`;
      const { objects, options } = await fabric.loadSVGFromString(fullSvg);
      const nonNullObjects = objects.filter((obj): obj is fabric.Object => obj !== null);
      const object = fabric.util.groupSVGElements(nonNullObjects, options);
      
      const workspace = getWorkspace();
      const scale = Math.min(
        (workspace?.width || 400) * 0.4 / (object.width || 1),
        (workspace?.height || 400) * 0.4 / (object.height || 1)
      );

      object.set({
        scaleX: scale,
        scaleY: scale,
        fill: fillColor,
        stroke: strokeColor,
        strokeWidth: strokeWidth,
      });

      addToCanvas(object);
    },
    canvas,
    getActiveFontWeight: () => {
      const selectedObject = selectedObjects[0];
      // @ts-ignore
      return selectedObject ? (selectedObject.get("fontWeight") || FONT_WEIGHT) : FONT_WEIGHT;
    },
    getActiveFontFamily: () => {
      const selectedObject = selectedObjects[0];
      // @ts-ignore
      return selectedObject ? (selectedObject.get("fontFamily") || fontFamily) : fontFamily;
    },
    getActiveFillColor: () => {
      const selectedObject = selectedObjects[0];
      return selectedObject ? (selectedObject.get("fill") as string || fillColor) : fillColor;
    },
    getActiveStrokeColor: () => {
      const selectedObject = selectedObjects[0];
      return selectedObject ? (selectedObject.get("stroke") || strokeColor) : strokeColor;
    },
    getActiveStrokeWidth: () => {
      const selectedObject = selectedObjects[0];
      return selectedObject ? (selectedObject.get("strokeWidth") || strokeWidth) : strokeWidth;
    },
    getActiveStrokeDashArray: () => {
      const selectedObject = selectedObjects[0];
      return selectedObject ? (selectedObject.get("strokeDashArray") || strokeDashArray) : strokeDashArray;
    },
    selectedObjects,
  };
};

export const useEditor = ({
  defaultState,
  defaultHeight,
  defaultWidth,
  clearSelectionCallback,
  saveCallback,
}: EditorHookProps) => {
  const initialState = useRef(defaultState);
  const initialWidth = useRef(defaultWidth);
  const initialHeight = useRef(defaultHeight);

  const [canvas, setCanvas] = useState<fabric.Canvas | null>(null);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [selectedObjects, setSelectedObjects] = useState<fabric.Object[]>([]);

  const [fontFamily, setFontFamily] = useState(FONT_FAMILY);
  const [fillColor, setFillColor] = useState(FILL_COLOR);
  const [strokeColor, setStrokeColor] = useState(STROKE_COLOR);
  const [strokeWidth, setStrokeWidth] = useState(STROKE_WIDTH);
  const [strokeDashArray, setStrokeDashArray] = useState<number[]>(STROKE_DASH_ARRAY);

  useWindowEvents();

  const { save, canRedo, canUndo, undo, redo, canvasHistory, setHistoryIndex } = useHistory({ canvas, saveCallback });
  const { copy, paste } = useClipboard({ canvas });
  const { autoZoom } = useAutoResize({ canvas, container });
  useCanvasEvents({ save, canvas, setSelectedObjects, clearSelectionCallback });
  useHotkeys({ undo, redo, copy, paste, save, canvas });
  useLoadState({ canvas, autoZoom, initialState, canvasHistory, setHistoryIndex });

  const editor = useMemo(() => {
    if (canvas) {
      return buildEditor({
        save, undo, redo, canUndo, canRedo, autoZoom, copy, paste, canvas,
        fillColor, strokeWidth, strokeColor, setFillColor, setStrokeColor,
        setStrokeWidth, strokeDashArray, selectedObjects, setStrokeDashArray,
        fontFamily, setFontFamily,
      });
    }
    return undefined;
  }, [canRedo, canUndo, undo, redo, save, autoZoom, copy, paste, canvas, fillColor, strokeWidth, strokeColor, selectedObjects, strokeDashArray, fontFamily]);

  const init = useCallback(({ initialCanvas, initialContainer }: { initialCanvas: fabric.Canvas; initialContainer: HTMLDivElement }) => {
    fabric.Object.prototype.set({
      cornerColor: "#FFF", cornerStyle: "circle", borderColor: "#3b82f6", borderScaleFactor: 1.5,
      transparentCorners: false, borderOpacityWhenMoving: 1, cornerStrokeColor: "#3b82f6",
    });

    const initialWorkspace = new fabric.Rect({
      width: initialWidth.current,
      height: initialHeight.current,
      name: "clip",
      fill: "white",
      selectable: false,
      hasControls: false,
      shadow: new fabric.Shadow({
        color: "rgba(0,0,0,0.15)",
        blur: 15,
        offsetX: 0,
        offsetY: 4
      }),
    });

    // @ts-ignore
    if (initialCanvas.setDimensions) {
      // @ts-ignore
      initialCanvas.setDimensions({
        width: initialContainer.offsetWidth,
        height: initialContainer.offsetHeight,
      });
    } else {
      // @ts-ignore
      initialCanvas.setWidth(initialContainer.offsetWidth);
      // @ts-ignore
      initialCanvas.setHeight(initialContainer.offsetHeight);
    }

    initialCanvas.add(initialWorkspace);
    initialCanvas.centerObject(initialWorkspace);
    initialCanvas.clipPath = initialWorkspace;

    setCanvas(initialCanvas);
    setContainer(initialContainer);
    initAligningGuidelines(initialCanvas);

    const currentState = JSON.stringify(initialCanvas.toObject(JSON_KEYS));
    canvasHistory.current = [currentState];
    setHistoryIndex(0);
  }, [canvasHistory, setHistoryIndex]);

  return { init, editor };
};
