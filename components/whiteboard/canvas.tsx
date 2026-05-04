"use client";

import { nanoid } from "nanoid";
import { useCallback, useMemo, useState, useEffect, useRef } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { 
  useMutation as useConvexMutation
} from "convex/react";
import { 
  cn,
  colorToCss,
  findIntersectingLayersWithRectangle, 
  penPointsToPathLayer, 
  pointerEventToCanvasPoint, 
  resizeBounds,
} from "@/lib/utils";
import { 
  Camera, 
  CanvasMode, 
  CanvasState, 
  Color,
  LayerType,
  Point,
  Side,
  XYWH,
  ShapeLayer,
  PRIMITIVE_SHAPES,
  FRAME_PRESETS,
} from "@/types/canvas";
import { useDisableScrollBounce } from "@/hooks/use-disable-scroll-bounce";
import { useDeleteLayers } from "@/hooks/use-delete-layers";
import { useEdgeStore } from "@/lib/edgestore";

import { Info } from "./info";
import { Path } from "./path";
import { Toolbar } from "./toolbar";
import { DiagramEditor, DiagramStartMode } from "./diagram-editor";
import { DiagramEntryPicker } from "./diagram-entry-picker";
import { LayersSidebar } from "./layers-sidebar";
import { TemplatePanel } from "./template-panel";
import { LayerPreview } from "./layer-preview";
import { SelectionBox } from "./selection-box";
import { SelectionTools } from "./selection-tools";
import { Minimap } from "./minimap";
import { ShapesSidebar } from "./shapes-sidebar";
import { ShapesMenu } from "./shapes-menu";
import { FrameMenu } from "./frame-menu";
import { 
  Popover,
  PopoverContent,
  PopoverAnchor,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { 
  Plus, Minus, Maximize, Search, Loader, 
  Smartphone, GitFork, Table as TableIcon, Clock, Columns as KanbanIcon, Presentation, FileText, LayoutTemplate,
  X, Grid,
  Circle
} from "lucide-react";
import { WidgetType, GridType, CanvasSettings } from "@/types/canvas";

const MAX_LAYERS = 5000;

interface CanvasProps {
  documentId: string;
  initialContent?: string;
};

const LibraryContent = ({ onSelect }: { onSelect: (url: string) => void }) => {
  const assets = useQuery((api as any).admin.getAssets) as any[];

  if (!assets) {
    return (
      <div className="flex items-center justify-center h-40">
        <Loader className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-4 grid grid-cols-3 gap-3">
      {assets.map((asset : any) => (
        <button
          key={asset._id}
          onClick={() => onSelect(asset.url)}
          className="aspect-square border rounded-md p-1 hover:bg-accent transition bg-background flex items-center justify-center overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset.url} alt={asset.name} className="max-h-full max-w-full object-contain" />
        </button>
      ))}
      {assets.length === 0 && (
         <p className="col-span-full text-center text-xs text-muted-foreground py-10">
           No assets in library.
         </p>
      )}
    </div>
  );
};

const AppsPanel = ({ 
  onSelect,
  features 
}: { 
  onSelect: (type: string) => void,
  features: Record<string, boolean> | null 
}) => {
  const tools = [
    { id: "prototype", label: "Prototype", icon: Smartphone },
    { id: "diagram", label: "Diagramming", icon: GitFork },
    { id: "table", label: "Table", icon: TableIcon },
    { id: "timeline", label: "Timeline", icon: Clock },
    { id: "kanban", label: "Kanban", icon: KanbanIcon },
    { id: "doc", label: "Document", icon: FileText },
    { id: "slide", label: "Slides", icon: Presentation },
  ];

  return (
    <div className="p-2 grid grid-cols-3 gap-2">
      {tools.map((tool) => {
        const isEnabled = features?.[tool.id] ?? true;
        if (!isEnabled) return null;

        return (
          <button
            key={tool.id}
            onClick={() => onSelect(tool.id)}
            className="flex flex-col items-center justify-center gap-y-1.5 p-3 rounded-xl hover:bg-primary/5 border border-transparent hover:border-primary/10 transition group"
          >
            <div className="p-2 rounded-lg bg-muted group-hover:bg-primary/10 transition text-muted-foreground group-hover:text-primary">
              <tool.icon className="h-5 w-5" />
            </div>
            <span className="text-[10px] font-bold text-muted-foreground group-hover:text-primary">{tool.label}</span>
          </button>
        )
      })}
    </div>
  );
};

export const Canvas = ({
  documentId,
  initialContent,
}: CanvasProps) => {
  const [layers, setLayers] = useState<Record<string, any>>({});
  const [layerIds, setLayerIds] = useState<string[]>([]);
  const [selection, setSelection] = useState<string[]>([]);
  const [pencilDraft, setPencilDraft] = useState<[x: number, y: number, pressure: number][] | null>(null);
  const [activeShapeCategory, setActiveShapeCategory] = useState<string>("Basic");

  const [canvasState, setCanvasState] = useState<CanvasState>({
    mode: CanvasMode.None,
    showMinimap: false,
    showLayers: false,
  });
  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, scale: 1 });
  const [lastUsedColor, setLastUsedColor] = useState<Color>({
    r: 180,
    g: 180,
    b: 255,
  });
  const [pencilStrokeWidth, setPencilStrokeWidth] = useState(4);
  const [eraserStrokeWidth, setEraserStrokeWidth] = useState(14);

  const [canvasSettings, setCanvasSettings] = useState<CanvasSettings>({
    background: "#ffffff",
    gridType: GridType.None,
  });

  const [history, setHistory] = useState<{ layers: Record<string, any>, layerIds: string[] }[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const update = useConvexMutation(api.documents.update);

  const cursorStyle = useMemo(() => {
    if (canvasState.mode === CanvasMode.Pencil) {
      const sz = pencilStrokeWidth * 1.5;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}"><circle cx="${sz / 2}" cy="${sz / 2}" r="${sz / 2}" fill="rgb(${lastUsedColor.r},${lastUsedColor.g},${lastUsedColor.b})" opacity="0.6"/></svg>`;
      return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}") ${sz / 2} ${sz / 2}, crosshair`;
    }
    if (canvasState.mode === CanvasMode.Eraser) {
      const sz = eraserStrokeWidth * 2;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}"><rect x="1" y="1" width="${sz - 2}" height="${sz - 2}" fill="rgba(255,0,0,0.1)" stroke="red" stroke-width="1.5" stroke-dasharray="2" rx="4"/></svg>`;
      return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}") ${sz / 2} ${sz / 2}, crosshair`;
    }
    return undefined;
  }, [canvasState.mode, pencilStrokeWidth, eraserStrokeWidth, lastUsedColor]);

  const saveToHistory = useCallback((nextLayers: Record<string, any>, nextLayerIds: string[]) => {
    // Moved outside of setLayers to avoid state-setter-inside-state-setter issues
    const nextState = { layers: nextLayers, layerIds: nextLayerIds };
    
    // Limit history size to 20
    setHistory(prevHistory => {
      const nextHistory = prevHistory.slice(0, historyIndex + 1);
      nextHistory.push(nextState);
      
      if (nextHistory.length > 20) {
        return nextHistory.slice(1);
      }
      return nextHistory;
    });

    setHistoryIndex(prev => {
      if (history.length >= 20 && prev === 19) return 19;
      return prev + 1;
    });
  }, [historyIndex, history.length]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const nextIndex = historyIndex - 1;
      const prevState = history[nextIndex];
      if (prevState) {
        setLayers(prevState.layers);
        setLayerIds(prevState.layerIds);
        setHistoryIndex(nextIndex);
      }
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const nextState = history[nextIndex];
      if (nextState) {
        setLayers(nextState.layers);
        setLayerIds(nextState.layerIds);
        setHistoryIndex(nextIndex);
      }
    }
  }, [history, historyIndex]);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  // Initialize state from initialContent
  useEffect(() => {
    if (initialContent) {
      try {
        const parsed = JSON.parse(initialContent);
        if (parsed.layers && parsed.layerIds) {
          setLayers(parsed.layers);
          setLayerIds(parsed.layerIds);
        }
        if (parsed.canvasSettings) {
          setCanvasSettings(parsed.canvasSettings);
        }
      } catch (e) {
        console.error("Failed to parse initial content", e);
      }
    }
  }, [initialContent]);

  const lastSavedRef = useRef<string>("");

  // Auto-save to Convex
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (layerIds.length > 0 || Object.keys(layers).length > 0 || canvasSettings.background !== "#ffffff" || canvasSettings.gridType !== GridType.None) {
        const content = JSON.stringify({ layers, layerIds, canvasSettings });
        
        // Deep change detection check
        if (content === lastSavedRef.current) return;
        
        lastSavedRef.current = content;
        update({
          id: documentId as any,
          content
        });
      }
    }, 2000); // Increased debounce to 2s

    return () => clearTimeout(timeout);
  }, [layers, layerIds, canvasSettings, documentId, update]);
  
  const boardFeatures = useQuery((api as any).admin.getSystemSetting, { key: "board_feature_flags" }) as Record<string, boolean> | null;

  // ── Diagram entry state ──
  const [showDiagramPicker, setShowDiagramPicker] = useState(false);
  const [diagramMode, setDiagramMode] = useState<DiagramStartMode | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);

  useDisableScrollBounce();

  const insertLayer = useCallback((
    layerType: LayerType.Ellipse | LayerType.Rectangle | LayerType.Text | LayerType.Note | LayerType.Arrow | LayerType.Frame | LayerType.Shape,
    position: Point,
    dimensions?: { width: number, height: number },
    startId?: string,
    endId?: string,
    variant?: string,
  ) => {
    if (layerIds.length >= MAX_LAYERS) {
      return;
    }

    const x = position.x;
    const y = position.y;
    const width = dimensions?.width ?? (layerType === LayerType.Note ? 180 : 100);
    const height = dimensions?.height ?? (layerType === LayerType.Note ? 180 : 100);

    if (!isFinite(x) || !isFinite(y) || !isFinite(width) || !isFinite(height)) {
      console.error("Attempted to insert layer with invalid dimensions", { x, y, width, height });
      return;
    }

    const layerId = nanoid();
    // Sticky notes default to amber yellow; all other layers use the last-used colour
    const defaultFill = layerType === LayerType.Note
      ? { r: 254, g: 243, b: 199 }
      : lastUsedColor;

    let layer: any = {
      type: layerType,
      x,
      y,
      height,
      width,
      fill: defaultFill,
      startId,
      endId,
      variant,
    };

    // specialized shape primitive logic
    if ((layerType as any) === LayerType.Shape && variant && PRIMITIVE_SHAPES[variant]) {
      const primitive = PRIMITIVE_SHAPES[variant];
      layer = {
        ...layer,
        name: primitive.name,
        svgData: primitive.svgData,
        width: dimensions?.width ?? primitive.width,
        height: dimensions?.height ?? primitive.height,
      };
    }

    setLayerIds((prev) => {
      const nextIds = [...prev, layerId];
      setLayers((prevLayers) => {
        const nextLayers = { ...prevLayers, [layerId]: layer };
        saveToHistory(nextLayers, nextIds);
        return nextLayers;
      });
      return nextIds;
    });

    setSelection([layerId]);
    setCanvasState({ mode: CanvasMode.None });
  }, [layerIds.length, lastUsedColor, saveToHistory]);

  const insertShape = useCallback((shape: { name: string, svgData: string, defaultWidth: number, defaultHeight: number }) => {
    const shapeId = nanoid();
    // Center of viewport in canvas coordinates
    const x = -camera.x / camera.scale + (window.innerWidth / 2) / camera.scale;
    const y = -camera.y / camera.scale + (window.innerHeight / 2) / camera.scale;

    const newShape: ShapeLayer = {
      type: LayerType.Shape,
      x: x - shape.defaultWidth / 2,
      y: y - shape.defaultHeight / 2,
      width: shape.defaultWidth,
      height: shape.defaultHeight,
      fill: lastUsedColor,
      svgData: shape.svgData,
      name: shape.name,
    };

    setLayerIds((prev) => {
      const nextIds = [...prev, shapeId];
      setLayers((prevLayers) => {
        const nextLayers = { ...prevLayers, [shapeId]: newShape };
        saveToHistory(nextLayers, nextIds);
        return nextLayers;
      });
      return nextIds;
    });
    setSelection([shapeId]);
  }, [camera, saveToHistory]);

  const insertImage = useCallback((
    src: string,
    position: Point,
  ) => {
    if (layerIds.length >= MAX_LAYERS) {
      return;
    }

    const layerId = nanoid();
    const layer = {
      type: LayerType.Image as any,
      x: position.x,
      y: position.y,
      height: 300,
      width: 300,
      src,
    };

    setLayerIds((prev) => {
      const nextIds = [...prev, layerId];
      setLayers((prevLayers) => {
        const nextLayers = { ...prevLayers, [layerId]: layer };
        saveToHistory(nextLayers, nextIds);
        return nextLayers;
      });
      return nextIds;
    });

    setSelection([layerId]);
    setCanvasState({ mode: CanvasMode.None });
  }, [layerIds.length, saveToHistory]);

  const { edgestore } = useEdgeStore();

  const onImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await edgestore.publicFiles.upload({
        file
      });

      // Insert image at the center of the current view or at (0,0)
      const position = { x: -camera.x + 200, y: -camera.y + 200 };
      insertImage(res.url, position);
    } catch (error) {
      console.error("Image upload failed", error);
    } finally {
      e.target.value = "";
    }
  };

  const isLayerInsideBounds = (layer: any, bounds: XYWH & { x: number, y: number }) => {
    const lx = layer.x;
    const ly = layer.y;
    const lw = layer.width || 0;
    const lh = layer.height || 0;

    return (
      lx >= bounds.x &&
      ly >= bounds.y &&
      lx + lw <= bounds.x + bounds.width &&
      ly + lh <= bounds.y + bounds.height
    );
  };

  const translateSelectedLayers = useCallback((
    delta: { x: number, y: number },
  ) => {
    if (canvasState.mode !== CanvasMode.Translating) {
      return;
    }

    setLayers((prev) => {
      const next = { ...prev };
      
      for (const id of selection) {
        const layer = next[id];

        if (layer && !layer.locked) {
          const x = layer.x;
          const y = layer.y;
          const dx = delta.x;
          const dy = delta.y;
          
          if (isFinite(x) && isFinite(y) && isFinite(dx) && isFinite(dy)) {
            const updatedLayer = {
              ...layer,
              x: x + dx,
              y: y + dy,
            };
            next[id] = updatedLayer;

            // Frame Grouping Logic: move children
            if (layer.type === LayerType.Frame) {
               const frameBounds = { x, y, width: layer.width || 0, height: layer.height || 0 };
               
               for (const otherId of layerIds) {
                 if (selection.includes(otherId)) continue;
                 const otherLayer = next[otherId];
                 if (otherLayer && isLayerInsideBounds(otherLayer, frameBounds)) {
                   next[otherId] = {
                     ...otherLayer,
                     x: otherLayer.x + dx,
                     y: otherLayer.y + dy,
                   };
                 }
               }
            }
          }
        }
      }
      return next;
    });
  }, [canvasState.mode, selection, layerIds]);

  const unselectLayers = useCallback(() => {
    if (selection.length > 0) {
      setSelection([]);
    }
  }, [selection]);

  const updateSelectionNet = useCallback((
    current: Point,
    origin: Point,
  ) => {
    setCanvasState({
      mode: CanvasMode.SelectionNet,
      origin,
      current,
    });

    const ids = findIntersectingLayersWithRectangle(
      layerIds,
      layers as any,
      origin,
      current,
    );

    setSelection(ids);
  }, [layerIds, layers]);

  const startMultiSelection = useCallback((
    current: Point,
    origin: Point,
  ) => {
    if (
      Math.abs(current.x - origin.x) + Math.abs(current.y - origin.y) > 5
    ) {
      setCanvasState({
        mode: CanvasMode.SelectionNet,
        origin,
        current,
      });
    }
  }, []);

  const continueDrawing = useCallback((
    point: Point,
    e: React.PointerEvent,
  ) => {
    if (
      canvasState.mode !== CanvasMode.Pencil ||
      e.buttons !== 1 ||
      pencilDraft == null
    ) {
      return;
    }

    setPencilDraft(
      pencilDraft.length === 1 &&
      pencilDraft[0][0] === point.x &&
      pencilDraft[0][1] === point.y
        ? pencilDraft
        : [...pencilDraft, [point.x, point.y, e.pressure]]
    );
  }, [canvasState.mode, pencilDraft]);

  const eraseIntersectingLayers = useCallback((current: Point) => {
    const radius = eraserStrokeWidth;
    const size = radius * 2;
    
    // Find all layers that might intersect
    const potentialIds = findIntersectingLayersWithRectangle(
      layerIds,
      layers,
      { x: current.x - radius, y: current.y - radius },
      { x: current.x + radius, y: current.y + radius }
    );

    if (potentialIds.length === 0) return;

    let layersUpdated = false;
    let nextLayers = { ...layers };
    let nextIds = [...layerIds];

    for (const id of potentialIds) {
      const layer = layers[id];
      if (!layer) continue;

      if (layer.type === LayerType.Path) {
        // Precise partial erasure for paths
        const points = layer.points; // These are relative to layer.x, layer.y
        const relX = current.x - layer.x;
        const relY = current.y - layer.y;

        const newSegments: number[][][] = [];
        let currentSegment: number[][] = [];

        for (const p of points) {
          const [px, py, pr] = p;
          const dist = Math.sqrt(Math.pow(px - relX, 2) + Math.pow(py - relY, 2));
          
          if (dist > radius) {
            currentSegment.push(p);
          } else {
            if (currentSegment.length >= 2) {
              newSegments.push(currentSegment);
            }
            currentSegment = [];
          }
        }
        if (currentSegment.length >= 2) {
          newSegments.push(currentSegment);
        }

        const totalNewPoints = newSegments.reduce((acc, seg) => acc + seg.length, 0);

        if (totalNewPoints < points.length) {
          // Remove the original layer
          nextIds = nextIds.filter(lid => lid !== id);
          delete nextLayers[id];

          // Add matching new path segments
          for (const segment of newSegments) {
            const newPathLayer = penPointsToPathLayer(
              segment.map(([sx, sy, sr]) => [sx + layer.x, sy + layer.y, sr]),
              layer.fill,
              layer.strokeWidth
            );
            const newId = nanoid();
            nextIds.push(newId);
            nextLayers[newId] = newPathLayer;
          }
          layersUpdated = true;
        }
      }
    }

    if (layersUpdated) {
      setLayers(nextLayers);
      setLayerIds(nextIds);
    }
  }, [layerIds, layers, eraserStrokeWidth]);

  const insertPath = useCallback(() => {
    if (
      pencilDraft == null ||
      pencilDraft.length === 0 ||
      layerIds.length >= MAX_LAYERS
    ) {
      setPencilDraft(null);
      return;
    }

    // If it's a single dot (e.g., clicking without moving), duplicate the point so perfect-freehand renders it
    const finalDraft = pencilDraft.length === 1 
      ? [pencilDraft[0], [pencilDraft[0][0] + 0.1, pencilDraft[0][1] + 0.1, pencilDraft[0][2]]]
      : pencilDraft;


    const id = nanoid();
    const layer = penPointsToPathLayer(
      finalDraft,
      lastUsedColor,
      pencilStrokeWidth,
    );

    setLayerIds((prev) => {
      const nextIds = [...prev, id];
      setLayers((prevLayers) => {
        const nextLayers = { ...prevLayers, [id]: layer };
        saveToHistory(nextLayers, nextIds);
        return nextLayers;
      });
      return nextIds;
    });

    setPencilDraft(null);
    setCanvasState({ mode: CanvasMode.Pencil });
  }, [lastUsedColor, layerIds.length, pencilDraft, saveToHistory]);

  const startDrawing = useCallback((
    point: Point,
    pressure: number,
  ) => {
    setPencilDraft([[point.x, point.y, pressure]]);
  }, []);

  const resizeSelectedLayer = useCallback((
    point: Point,
  ) => {
    if (canvasState.mode !== CanvasMode.Resizing) {
      return;
    }

    const bounds = resizeBounds(
      canvasState.initialBounds,
      canvasState.corner,
      point,
    );

    const id = selection[0];
    if (id) {
      setLayers((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          ...bounds,
        },
      }));
    }
  }, [canvasState, selection]);

  const onResizeHandlePointerDown = useCallback((
    corner: Side,
    initialBounds: XYWH,
  ) => {
    const id = selection[0];
    if (layers[id]?.locked) return;

    setCanvasState({
      mode: CanvasMode.Resizing,
      initialBounds,
      corner,
    });
  }, [selection, layers]);

  const onWheel = useCallback((e: React.WheelEvent) => {
    // Miro-style: Wheel to Zoom, Shift+Wheel to Pan Horizontally, Wheel to Pan Vertically
    // But user specifically asked for "mouse up wheel and down wheel to zoom in and out automatically"
    
    // Zoom logic
    const zoomSpeed = 0.005;
    const deltaScale = -e.deltaY * zoomSpeed;
    
    setCamera((camera) => {
      const nextScale = Math.min(Math.max(camera.scale + deltaScale, 0.1), 5);
      const ratio = nextScale / camera.scale;

      return {
        x: e.clientX - (e.clientX - camera.x) * ratio,
        y: e.clientY - (e.clientY - camera.y) * ratio,
        scale: nextScale,
      };
    });
  }, []);

  const zoomIn = () => setCamera(c => ({ ...c, scale: Math.min(c.scale + 0.1, 5) }));
  const zoomOut = () => setCamera(c => ({ ...c, scale: Math.max(c.scale - 0.1, 0.1) }));
  const zoomFit = () => setCamera({ x: 0, y: 0, scale: 1 });

  const onPointerMove = useCallback((
    e: React.PointerEvent
  ) => {
    e.preventDefault();

    // Safety: if we lost the pointer up but the user isn't pressing buttons anymore
    if (e.buttons === 0 && (
      canvasState.mode === CanvasMode.Translating ||
      canvasState.mode === CanvasMode.Resizing ||
      canvasState.mode === CanvasMode.SelectionNet ||
      canvasState.mode === CanvasMode.Pressing
    )) {
      setCanvasState({ mode: CanvasMode.None });
    }

    // Native Panning (Middle Click or Space+Drag or Right Click)
    if (e.buttons === 4 || (e.buttons === 1 && (e as any).altKey) || canvasState.mode === CanvasMode.Panning) {
      setCamera((camera) => ({
        ...camera,
        x: camera.x + e.movementX,
        y: camera.y + e.movementY,
      }));
      return;
    }

    const current = pointerEventToCanvasPoint(e, camera);

    if (canvasState.mode === CanvasMode.Pressing) {
      startMultiSelection(current, canvasState.origin);
    } else if (canvasState.mode === CanvasMode.SelectionNet) {
      updateSelectionNet(current, canvasState.origin);
    } else if (canvasState.mode === CanvasMode.Translating) {
      translateSelectedLayers({ 
        x: e.movementX / camera.scale, 
        y: e.movementY / camera.scale 
      });
    } else if (canvasState.mode === CanvasMode.Inserting && canvasState.layerType === LayerType.Arrow && (e.buttons === 1)) {
      setCanvasState({ ...canvasState, current });
    } else if (canvasState.mode === CanvasMode.Resizing) {
      resizeSelectedLayer(current);
    } else if (canvasState.mode === CanvasMode.Pencil) {
      continueDrawing(current, e);
    } else if (canvasState.mode === CanvasMode.Eraser && e.buttons === 1) {
      eraseIntersectingLayers(current);
    }
  }, 
  [
    continueDrawing,
    camera,
    canvasState,
    resizeSelectedLayer,
    translateSelectedLayers,
    startMultiSelection,
    updateSelectionNet,
    eraseIntersectingLayers,
  ]);

  const onPointerDown = useCallback((
    e: React.PointerEvent,
  ) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const point = pointerEventToCanvasPoint(e, camera);

    if (canvasState.mode === CanvasMode.Inserting) {
      if (canvasState.layerType === LayerType.Arrow) {
        setCanvasState({ ...canvasState, origin: point, current: point });
      } else {
        insertLayer(
          canvasState.layerType, 
          point, 
          undefined, 
          undefined, 
          undefined, 
          canvasState.variant
        );
      }
      return;
    }

    if (canvasState.mode === CanvasMode.Pencil) {
      startDrawing(point, e.pressure);
      return;
    }

    if (canvasState.mode === CanvasMode.Eraser) {
      eraseIntersectingLayers(point);
      return;
    }

    if (e.button === 2) {
      setCanvasState({ mode: CanvasMode.Panning });
      return;
    }

    setCanvasState({ origin: point, mode: CanvasMode.Pressing });
  }, [camera, canvasState, startDrawing, insertLayer]);

  const onPointerUp = useCallback((
    e: React.PointerEvent
  ) => {
    const point = pointerEventToCanvasPoint(e, camera);

    if (
      canvasState.mode === CanvasMode.None ||
      canvasState.mode === CanvasMode.Pressing
    ) {
      unselectLayers();
      setCanvasState({
        mode: CanvasMode.None,
      });
    } else if (canvasState.mode === CanvasMode.Pencil) {
      insertPath();
    } else if (canvasState.mode === CanvasMode.Inserting) {
      if (canvasState.layerType === LayerType.Arrow) {
        const origin = canvasState.origin;
        if (origin) {
          const width = point.x - origin.x;
          const height = point.y - origin.y;
          insertLayer(
            canvasState.layerType as any, 
            origin, 
            { width, height }, 
            undefined, 
            undefined, 
            canvasState.variant
          );
        }
      } else {
        insertLayer(
          canvasState.layerType, 
          point, 
          undefined, 
          undefined, 
          undefined, 
          canvasState.variant
        );
      }
    } else if (
      canvasState.mode === CanvasMode.Translating || 
      canvasState.mode === CanvasMode.Resizing ||
      canvasState.mode === CanvasMode.Eraser
    ) {
      saveToHistory(layers, layerIds);
      if (canvasState.mode !== CanvasMode.Eraser) {
        setCanvasState({
          mode: CanvasMode.None,
        });
      }
    } else {
      setCanvasState({
        mode: CanvasMode.None,
      });
    }
  }, 
  [
    setCanvasState,
    camera,
    canvasState,
    insertLayer,
    unselectLayers,
    insertPath,
    layers,
    layerIds,
    saveToHistory
  ]);

  const insertSmartComponent = useCallback((
    type: string,
    center: Point,
  ) => {
    if (layerIds.length >= MAX_LAYERS - 10) return; // Buffer for multi-layer components

    const newIds: string[] = [];
    const baseColor = { r: 255, g: 255, b: 255 };

    let widget: any = null;

    if (type === "kanban") {
      widget = {
        type: LayerType.Widget,
        x: center.x - 450,
        y: center.y - 250,
        width: 900,
        height: 500,
        fill: { r: 249, g: 250, b: 251 },
        widgetType: WidgetType.Kanban,
      };
    } else if (type === "slides") {
      widget = {
        type: LayerType.Widget,
        x: center.x - 480,
        y: center.y - 300,
        width: 960,
        height: 600,
        fill: { r: 255, g: 255, b: 255 },
        widgetType: WidgetType.Slides,
      };
    } else if (type === "timeline") {
      widget = {
        type: LayerType.Widget,
        x: center.x - 480,
        y: center.y - 200,
        width: 960,
        height: 400,
        fill: { r: 255, g: 255, b: 255 },
        widgetType: WidgetType.Timeline,
      };
    } else if (type === "table") {
      widget = {
        type: LayerType.Widget,
        x: center.x - 450,
        y: center.y - 200,
        width: 900,
        height: 400,
        fill: { r: 255, g: 255, b: 255 },
        widgetType: WidgetType.Table,
      };
    } else if (type === "diagram") {
      widget = {
        type: LayerType.Widget,
        x: center.x - 300,
        y: center.y - 200,
        width: 600,
        height: 400,
        fill: { r: 255, g: 255, b: 255 },
        widgetType: WidgetType.Diagram,
        value: "New Diagram",
      };
    }

    if (widget) {
      const widgetId = nanoid();
      setLayerIds((prev) => {
        const nextIds = [...prev, widgetId];
        setLayers((prevLayers) => {
          const nextLayers = { ...prevLayers, [widgetId]: widget };
          saveToHistory(nextLayers, nextIds);
          return nextLayers;
        });
        return nextIds;
      });
      setSelection([widgetId]);
    }
    setCanvasState({ mode: CanvasMode.None });
  }, [layerIds.length, saveToHistory]);

  const onLayerPointerDown = useCallback((
    e: React.PointerEvent,
    layerId: string,
  ) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    if (canvasState.mode === CanvasMode.Inserting && canvasState.layerType === LayerType.Arrow) {
      setCanvasState({ ...canvasState, startId: layerId });
      return;
    }

    if (
      canvasState.mode === CanvasMode.Pencil ||
      canvasState.mode === CanvasMode.Eraser
    ) {
      return;
    }

    e.stopPropagation();

    const point = pointerEventToCanvasPoint(e, camera);

    if (!selection.includes(layerId)) {
      setSelection([layerId]);
    }
    setCanvasState({ mode: CanvasMode.Translating, current: point });
  }, 
  [
    setCanvasState,
    camera,
    canvasState.mode,
    selection,
    setSelection
  ]);

  const layerIdsToColorSelection = useMemo(() => {
    const layerIdsToColorSelection: Record<string, string> = {};

    // Only self selection now
    for (const layerId of selection) {
      layerIdsToColorSelection[layerId] = "#3b82f6"; // Blue for self
    }

    return layerIdsToColorSelection;
  }, [selection]);

   const deleteLayers = useDeleteLayers(selection, setLayers, setLayerIds, saveToHistory);

  const applyBoardTemplate = useCallback((layersJson: string) => {
    try {
      const parsed = JSON.parse(layersJson);
      
      setLayers(parsed.layers);
      setLayerIds(parsed.layerIds);
      setSelection([]);
    } catch (error) {
      console.error("Failed to parse board template json", error);
    }
  }, []);

  const repairLayers = useCallback(() => {
    console.log("Board recovery: scanning for corrupted layers...");
    
    setLayers((prev) => {
      const next = { ...prev };
      let repairedCount = 0;
      
      for (const id of layerIds) {
        const layer = next[id];
        if (layer) {
          let needsUpdate = false;
          const updates: any = {};
          
          ["x", "y", "width", "height"].forEach((prop) => {
            const val = (layer as any)[prop];
            const numVal = Number(val);
            
            if (!Number.isFinite(numVal)) {
              updates[prop] = 0;
              needsUpdate = true;
            }
          });

          if (needsUpdate) {
            next[id] = { ...layer, ...updates };
            repairedCount++;
          }
        }
      }

      if (repairedCount > 0) {
        console.log(`Board recovery: repaired ${repairedCount} layers.`);
      } else {
        console.log("Board recovery: no corruption found.");
      }
      return next;
    });
  }, [layerIds]);

  const onLayerDataChange = useCallback((
    layerId: string,
    data: any,
  ) => {
    setLayers((prevLayers) => {
      const layer = prevLayers[layerId];
      if (!layer || layer.type !== LayerType.Widget) return prevLayers;

      const nextLayers = {
        ...prevLayers,
        [layerId]: {
          ...layer,
          data,
        }
      };
      saveToHistory(nextLayers, layerIds);
      return nextLayers;
    });
  }, [setLayers, saveToHistory, layerIds]);

  useEffect(() => {
    // Shortcuts removed per user request
  }, []);

  return (
    <div
      className="h-full w-full relative bg-neutral-100 dark:bg-[#1f1f1f] touch-none overflow-hidden"
      style={{
        cursor: (canvasState.mode === CanvasMode.Inserting || 
                canvasState.mode === CanvasMode.Pencil || 
                canvasState.mode === CanvasMode.Eraser) 
                ? "crosshair" : "default"
      }}
    >
      <input
        type="file"
        id="canvas-image-upload"
        accept="image/*"
        className="hidden"
        onChange={onImageUpload}
      />
      <Popover 
        open={(canvasState.mode === CanvasMode.Inserting && canvasState.layerType === "library" as any)} 
        onOpenChange={(open) => !open && setCanvasState({ mode: CanvasMode.None })}
      >
        <PopoverAnchor className="absolute top-[50%] left-[60px]" />
        <PopoverContent side="right" align="start" className="w-[320px] p-0" sideOffset={10}>
             <div className="p-4 border-b">
                <h3 className="font-semibold text-sm">Elements Library</h3>
                <p className="text-xs text-muted-foreground">Admin managed stickers & elements</p>
                <div className="relative mt-3">
                   <Search className="size-3 absolute top-1/2 left-2 transform -translate-y-1/2 text-muted-foreground" />
                   <Input 
                     placeholder="Search..." 
                     className="pl-8 h-8 text-xs"
                     autoFocus
                   />
                </div>
             </div>
             <ScrollArea className="h-[400px]">
                <LibraryContent 
                  onSelect={(url) => {
                    const position = { x: -camera.x + 200, y: -camera.y + 200 };
                    insertImage(url, position);
                    setCanvasState({ mode: CanvasMode.None });
                  }}
                />
             </ScrollArea>
        </PopoverContent>
      </Popover>
      
      <div className="absolute bottom-4 right-4 flex items-center bg-background dark:bg-[#1f1f1f] rounded-full shadow-md border px-1.5 h-10 z-[50]">
        <Button variant="board" size="icon" onClick={zoomOut} className="h-7 w-7"><Minus className="h-3 w-3" /></Button>
        <span className="text-[10px] font-medium min-w-[36px] text-center px-1">
          {Math.round(camera.scale * 100)}%
        </span>
        <Button variant="board" size="icon" onClick={zoomIn} className="h-7 w-7"><Plus className="h-3 w-3" /></Button>
        <div className="w-[1px] h-4 bg-muted-foreground/20 mx-1" />
        <Button 
           variant="board" 
           size="icon" 
           onClick={zoomFit} 
           className="h-7 w-7"
           title="Fit to Screen"
        >
          <Maximize className="h-3 w-3" />
        </Button>
      </div>
      <LayersSidebar
        show={canvasState.showLayers || false}
        onClose={() => setCanvasState(s => ({ ...s, showLayers: false }))}
        layers={layers}
        layerIds={layerIds}
        selection={selection}
        setSelection={setSelection}
        setLayers={setLayers}
        setLayerIds={setLayerIds}
      />
      <Popover 
        open={!!canvasState.showApps} 
        onOpenChange={(open) => !open && setCanvasState({ mode: CanvasMode.None })}
      >
        <PopoverAnchor className="absolute top-[50%] left-[60px]" />
        <PopoverContent side="right" align="start" className="w-[320px] p-0 rounded-2xl shadow-2xl border-2 border-primary/5" sideOffset={10}>
             <div className="p-4 border-b bg-muted/20">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm">Apps & Tools</h3>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setCanvasState({ mode: CanvasMode.None })}>
                    <X className="h-3 w-3" />
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mt-1">Professional Workflow</p>
             </div>
             <AppsPanel 
               features={boardFeatures}
               onSelect={(type) => {
                 if (type === "diagram") {
                   setShowDiagramPicker(true);
                   setCanvasState({ mode: CanvasMode.None });
                   return;
                 }
                 const center = { x: -camera.x + window.innerWidth / 2, y: -camera.y + window.innerHeight / 2 };
                 insertSmartComponent(type, center);
               }}
             />
        </PopoverContent>
      </Popover>

      <Popover 
        open={!!canvasState.showShapes} 
        onOpenChange={(open) => !open && setCanvasState({ mode: CanvasMode.None })}
      >
        <PopoverAnchor className="absolute top-[50%] left-[60px]" />
        <PopoverContent side="right" align="start" className="w-[320px] h-[500px] flex flex-col p-0 rounded-2xl shadow-2xl border-2 border-primary/5" sideOffset={10}>
             <div className="p-4 border-b bg-muted/20 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm">Shapes</h3>
                  <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mt-1">Diagram Entities</p>
                </div>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setCanvasState({ mode: CanvasMode.None })}>
                  <X className="h-3 w-3" />
                </Button>
             </div>
             <div className="flex-1 overflow-hidden flex flex-col w-full h-full relative">
               <ShapesSidebar 
                 activeCategory={activeShapeCategory}
                 onSelectCategory={setActiveShapeCategory}
                 onSelectShape={(shape) => {
                   insertShape(shape);
                   setCanvasState({ mode: CanvasMode.None });
                 }}
               />
             </div>
        </PopoverContent>
      </Popover>

      <Popover 
        open={!!canvasState.showShapesMenu} 
        onOpenChange={(open) => !open && setCanvasState({ ...canvasState, showShapesMenu: false })}
      >
        <PopoverAnchor className="absolute top-[50%] left-[60px]" />
        <PopoverContent side="right" align="start" className="w-fit p-0 rounded-2xl shadow-2xl border-2 border-primary/5" sideOffset={10}>
           <ShapesMenu 
             onSelect={(id) => {
               setCanvasState({ ...canvasState, showShapesMenu: false });
               
               if (id === "more") {
                 setCanvasState({ ...canvasState, showShapes: true, showShapesMenu: false });
                 return;
               }
               if (id === "diagram") {
                 setShowDiagramPicker(true);
                 setCanvasState({ mode: CanvasMode.None });
                 return;
               }
               
               // Handle primitive insertion types
               let layerType: any = id;
               if (id === "line") layerType = LayerType.Arrow;
               if (id === "rhombus" || id === "triangle" || id === "divider") layerType = LayerType.Shape;
               
               setCanvasState({ 
                 mode: CanvasMode.Inserting,
                 layerType,
                 variant: id as string
               });
             }}
           />
        </PopoverContent>
      </Popover>

      <Popover 
        open={!!canvasState.showFrameMenu} 
        onOpenChange={(open) => !open && setCanvasState({ ...canvasState, showFrameMenu: false })}
      >
        <PopoverAnchor className="absolute top-[50%] left-[60px]" />
        <PopoverContent side="right" align="start" className="w-fit p-0 rounded-2xl shadow-2xl border-2 border-primary/5" sideOffset={10}>
           <FrameMenu 
             onSelect={(id) => {
               setCanvasState({ ...canvasState, showFrameMenu: false });
               
               if (id === "diagram") {
                 setShowDiagramPicker(true);
                 setCanvasState({ mode: CanvasMode.None });
                 return;
               }
               
               // Handle frame presets
               const preset = FRAME_PRESETS.find(p => p.id === id);
               if (preset) {
                 const center = { 
                   x: -camera.x / camera.scale + (window.innerWidth / 2) / camera.scale, 
                   y: -camera.y / camera.scale + (window.innerHeight / 2) / camera.scale 
                 };
                 
                 insertLayer(
                   LayerType.Frame, 
                   { x: center.x - preset.width / 2, y: center.y - preset.height / 2 }, 
                   { width: preset.width, height: preset.height },
                   undefined,
                   undefined,
                   id
                 );
                 return;
               }

               // Default frame mode if no preset match (e.g. apps)
               setCanvasState({ 
                 mode: CanvasMode.Inserting,
                 layerType: LayerType.Frame,
                 variant: id
               });
             }}
           />
        </PopoverContent>
      </Popover>


      <Popover 
        open={!!canvasState.showTemplates} 
        onOpenChange={(open) => !open && setCanvasState({ mode: CanvasMode.None })}
      >
        <PopoverAnchor className="absolute top-[50%] left-[60px]" />
        <PopoverContent side="right" align="start" className="w-[700px] p-0 rounded-2xl shadow-2xl border-2 border-primary/5" sideOffset={10}>
             <div className="p-4 border-b bg-muted/20 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm">Template Gallery</h3>
                  <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mt-1">Global Categories</p>
                </div>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setCanvasState({ mode: CanvasMode.None })}>
                  <X className="h-3 w-3" />
                </Button>
             </div>
             <TemplatePanel 
               onSelect={(layersJson) => {
                 applyBoardTemplate(layersJson);
                 setCanvasState({ mode: CanvasMode.None });
               }}
             />
        </PopoverContent>
      </Popover>
      <Info 
        documentId={documentId} 
        layers={layers}
        layerIds={layerIds}
        onRepair={repairLayers}
        showMinimap={canvasState.showMinimap}
        showLayers={canvasState.showLayers}
        onToggleMinimap={() => setCanvasState(s => ({ ...s, showMinimap: !s.showMinimap }))}
        onToggleLayers={() => setCanvasState(s => ({ ...s, showLayers: !s.showLayers }))}
        canvasSettings={canvasSettings}
        setCanvasSettings={setCanvasSettings}
      />
      {canvasState.showMinimap && (
        <Minimap 
          camera={camera} 
          setCamera={setCamera} 
          layers={layers}
          layerIds={layerIds}
        />
      )}
      <Toolbar
        canvasState={canvasState}
        setCanvasState={setCanvasState}
        canUndo={canUndo}
        canRedo={canRedo}
        undo={undo}
        redo={redo}
        onOpenDiagram={() => setShowDiagramPicker(true)}
      />

      {/* ── Floating Pen Settings Panel ── */}
      {canvasState.mode === CanvasMode.Pencil && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-background border-2 border-primary/10 rounded-2xl shadow-xl px-4 py-2.5">
          <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Color</span>
          <div className="flex items-center gap-1.5">
            {[
              { r: 0,   g: 0,   b: 0   },
              { r: 255, g: 60,  b: 60  },
              { r: 255, g: 165, b: 0   },
              { r: 60,  g: 180, b: 90  },
              { r: 60,  g: 130, b: 255 },
              { r: 160, g: 80,  b: 220 },
              { r: 255, g: 255, b: 255 },
            ].map((c) => {
              const isActive = lastUsedColor.r === c.r && lastUsedColor.g === c.g && lastUsedColor.b === c.b;
              const css = `rgb(${c.r},${c.g},${c.b})`;
              return (
                <button
                  key={css}
                  onClick={() => setLastUsedColor(c)}
                  className={`w-6 h-6 rounded-full border-2 transition-all ${isActive ? "border-primary scale-125 shadow-md" : "border-neutral-300 hover:scale-110"}`}
                  style={{ background: css }}
                />
              );
            })}
          </div>
          <div className="w-[1px] h-5 bg-muted-foreground/20" />
          <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Size</span>
          <div className="flex items-center gap-1.5">
            {[2, 4, 8, 14].map((sz) => (
              <button
                key={sz}
                onClick={() => setPencilStrokeWidth(sz)}
                className={`flex items-center justify-center rounded-full border-2 transition-all ${pencilStrokeWidth === sz ? "border-primary bg-primary/10" : "border-transparent hover:bg-muted"}`}
                style={{ width: 28, height: 28 }}
                title={`${sz}px`}
              >
                <div
                  className="rounded-full bg-foreground"
                  style={{ width: Math.min(sz * 1.8, 22), height: Math.min(sz * 1.8, 22) }}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Floating Eraser Settings Panel ── */}
      {canvasState.mode === CanvasMode.Eraser && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-background border-2 border-primary/10 rounded-2xl shadow-xl px-4 py-2.5">
          <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Size</span>
          <div className="flex items-center gap-1.5">
            {[4, 8, 14, 24].map((sz) => (
              <button
                key={sz}
                onClick={() => setEraserStrokeWidth(sz)}
                className={`flex items-center justify-center rounded-full border-2 transition-all ${eraserStrokeWidth === sz ? "border-primary bg-primary/10" : "border-transparent hover:bg-muted"}`}
                style={{ width: 28, height: 28 }}
                title={`${sz}px`}
              >
                <div
                  className="rounded-full bg-foreground"
                  style={{ width: Math.min(sz * 1.5, 22), height: Math.min(sz * 1.5, 22) }}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      <SelectionTools
        camera={camera}
        setLastUsedColor={setLastUsedColor}
        layers={layers}
        selection={selection}
        setLayers={setLayers}
        layerIds={layerIds}
        setLayerIds={setLayerIds}
        saveToHistory={saveToHistory}
      />

      <svg
        ref={svgRef}
        id="canvas-svg"
        className={cn(
          "h-full w-full block transition-colors duration-500",
          canvasState.mode === CanvasMode.Panning && "cursor-grabbing"
        )}
        onWheel={onWheel}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onContextMenu={(e) => e.preventDefault()}
        style={{
          backgroundColor: canvasSettings.background,
          cursor: cursorStyle,
        }}
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="10"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="currentColor" />
          </marker>

          {/* Grid Pattern */}
          <pattern
            id="grid"
            width="50"
            height="50"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${camera.x % (50 * camera.scale)}, ${camera.y % (50 * camera.scale)}) scale(${camera.scale})`}
          >
            <path
              d="M 50 0 L 0 0 0 50"
              fill="none"
              stroke="rgba(0,0,0,0.1)"
              strokeWidth="0.5"
            />
          </pattern>

          {/* Dots Pattern */}
          <pattern
            id="dots"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${camera.x % (40 * camera.scale)}, ${camera.y % (40 * camera.scale)}) scale(${camera.scale})`}
          >
            <circle cx="2" cy="2" r="1.5" fill="rgba(0,0,0,0.15)" />
          </pattern>
        </defs>

        {/* Background Patterns */}
        {canvasSettings.gridType !== GridType.None && (
          <rect
            width="100%"
            height="100%"
            fill={`url(#${canvasSettings.gridType})`}
            pointerEvents="none"
          />
        )}

        <g
          style={{
            transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`
          }}
        >
          {layerIds.map((layerId: string) => (
            <LayerPreview
              key={layerId}
              id={layerId}
              layer={layers[layerId]}
              onLayerPointerDown={onLayerPointerDown}
              onLayerDataChange={onLayerDataChange}
              selectionColor={layerIdsToColorSelection[layerId]}
            />
          ))}
          <SelectionBox
            onResizeHandlePointerDown={onResizeHandlePointerDown}
            layers={layers}
            selection={selection}
          />
          {canvasState.mode === CanvasMode.SelectionNet && canvasState.current != null && (
            <rect
              className="fill-blue-500/5 stroke-blue-500 stroke-1"
              x={Math.min(canvasState.origin.x, canvasState.current.x)}
              y={Math.min(canvasState.origin.y, canvasState.current.y)}
              width={Math.abs(canvasState.origin.x - canvasState.current.x)}
              height={Math.abs(canvasState.origin.y - canvasState.current.y)}
            />
          )}
          {canvasState.mode === CanvasMode.Inserting && (canvasState as any).layerType === LayerType.Arrow && (canvasState as any).origin && (canvasState as any).current && (
            <line
              x1={(canvasState as any).origin.x}
              y1={(canvasState as any).origin.y}
              x2={(canvasState as any).current.x}
              y2={(canvasState as any).current.y}
              stroke="#3b82f6"
              strokeWidth={2}
              markerEnd="url(#arrowhead)"
              strokeDasharray="5,5"
            />
          )}
          {pencilDraft != null && pencilDraft.length > 0 && (
            <Path
              points={pencilDraft}
              fill={colorToCss(lastUsedColor)}
              strokeWidth={pencilStrokeWidth}
              x={0}
              y={0}
            />
          )}
        </g>
      </svg>

      {/* ── Diagram entry picker overlay ── */}
      {showDiagramPicker && (
        <DiagramEntryPicker
          onClose={() => setShowDiagramPicker(false)}
          onPickShapes={() => { setShowDiagramPicker(false); setDiagramMode("shapes"); }}
          onPickTemplate={() => { setShowDiagramPicker(false); setDiagramMode("template"); }}
        />
      )}

      {/* ── Diagram sub-canvas (full screen) ── */}
      {diagramMode && (
        <DiagramEditor
          id={documentId}
          startMode={diagramMode}
          onClose={() => setDiagramMode(null)}
          onSaveDiagram={(diagramLayers, diagramLayerIds) => {
            setLayers((prev) => ({ ...prev, ...diagramLayers }));
            setLayerIds((prev) => [...prev, ...diagramLayerIds]);
            saveToHistory({ ...layers, ...diagramLayers }, [...layerIds, ...diagramLayerIds]);
            setDiagramMode(null);
          }}
          lastUsedColor={lastUsedColor}
        />
      )}
    </div>
  );
};
