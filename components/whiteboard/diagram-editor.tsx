"use client";

import { useState } from "react";
import { ArrowLeft, Plus, Download, Sparkles, GitFork } from "lucide-react";
import { SelectionTools } from "./selection-tools";
import { Button } from "@/components/ui/button";
import { cn, colorToCss } from "@/lib/utils";
import { ShapesSidebar } from "./shapes-sidebar";
import { DiagramTemplatesSidebar } from "./diagram-templates-sidebar";
import { 
  Camera, 
  Color,
  LayerType,
  Side,
} from "@/types/canvas";
import { useCallback } from "react";
import { nanoid } from "nanoid";
import { LayerPreview } from "./layer-preview";
import { SelectionBox } from "./selection-box";

export type DiagramStartMode = "shapes" | "template";

interface DiagramEditorProps {
  id: string;
  startMode: DiagramStartMode;
  onClose: () => void;
  onSaveDiagram: (layers: Record<string, any>, layerIds: string[]) => void;
  lastUsedColor: Color;
}

export const DiagramEditor = ({ 
  id, 
  startMode, 
  onClose,
  onSaveDiagram,
  lastUsedColor
}: DiagramEditorProps) => {
  const [activeCategory, setActiveCategory] = useState("Basic Shapes");
  const [mode, setMode] = useState<DiagramStartMode>(startMode);

  // Local state for isolation
  const [layers, setLayers] = useState<Record<string, any>>({});
  const [layerIds, setLayerIds] = useState<string[]>([]);
  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, scale: 1 });
  const [selection, setSelection] = useState<string[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [lastColor, setLastColor] = useState<Color>(lastUsedColor);
  const [canvasState, setCanvasState] = useState<{
    mode: "none" | "panning" | "translating" | "resizing" | "pressing";
    origin?: { x: number; y: number };
    current?: { x: number; y: number };
    corner?: any;
    initialBounds?: any;
  }>({ mode: "none" });

  const [connecting, setConnecting] = useState<{
    startId: string;
    side: Side;
    start: { x: number; y: number };
    current: { x: number; y: number };
  } | null>(null);

  const saveToHistory = (nextLayers: any, nextLayerIds: any) => {
    setHistory(prev => [...prev.slice(0, historyIndex + 1), { layers: nextLayers, layerIds: nextLayerIds }]);
    setHistoryIndex(prev => prev + 1);
  };

  const insertShape = (shape: { name: string; svgData: string; defaultWidth: number; defaultHeight: number }) => {
    const id = nanoid();
    const layer = {
      type: LayerType.Shape,
      x: -camera.x / camera.scale + 100,
      y: -camera.y / camera.scale + 100,
      height: shape.defaultHeight,
      width: shape.defaultWidth,
      fill: lastColor,
      svgData: shape.svgData,
      name: shape.name,
    };

    const nextLayers = { ...layers, [id]: layer };
    const nextLayerIds = [...layerIds, id];

    setLayers(nextLayers);
    setLayerIds(nextLayerIds);
    saveToHistory(nextLayers, nextLayerIds);
    setSelection([id]);
  };

  const onSelectTemplate = (template: any) => {
    if (template.content) {
      try {
        const data = JSON.parse(template.content);
        if (data.layers && data.layerIds) {
          setLayers(data.layers);
          setLayerIds(data.layerIds);
          saveToHistory(data.layers, data.layerIds);
          setSelection([]);
        }
      } catch (e) {
        console.error("Failed to parse template content", e);
      }
    }
  };

  const onLayerPointerDown = (e: React.PointerEvent, layerId: string) => {
    e.stopPropagation();
    const svg = e.currentTarget.closest("svg");
    if (!svg) return;
    const bounds = svg.getBoundingClientRect();
    const point = {
      x: (e.clientX - bounds.left - camera.x) / camera.scale,
      y: (e.clientY - bounds.top - camera.y) / camera.scale,
    };

    if (selection.includes(layerId)) {
       setCanvasState({ mode: "translating", origin: point });
    } else {
       setSelection([layerId]);
       setCanvasState({ mode: "translating", origin: point });
    }
  };

  const onLayerDataChange = (layerId: string, data: any) => {
    setLayers((prev) => {
      const next = {
        ...prev,
        [layerId]: {
          ...prev[layerId],
          ...data,
        }
      };
      return next;
    });
  };

  const onResizeHandlePointerDown = (corner: any, initialBounds: any) => {
    setCanvasState({
      mode: "resizing",
      corner,
      initialBounds,
    });
  };

  const onConnectionHandlePointerDown = useCallback((side: Side, point: { x: number, y: number }, layerId: string) => {
    setConnecting({ startId: layerId, side, start: point, current: point });
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    const svg = e.currentTarget as SVGSVGElement;
    const bounds = svg.getBoundingClientRect();
    const point = {
      x: (e.clientX - bounds.left - camera.x) / camera.scale,
      y: (e.clientY - bounds.top - camera.y) / camera.scale,
    };

    if (connecting) {
      setConnecting((prev) => prev ? { ...prev, current: point } : null);
    } else if (canvasState.mode === "translating" && canvasState.origin) {
      const offset = {
        x: point.x - canvasState.origin.x,
        y: point.y - canvasState.origin.y,
      };

      setLayers((prev) => {
        const next = { ...prev };
        selection.forEach((id) => {
          if (next[id]) {
            next[id] = {
              ...next[id],
              x: next[id].x + offset.x,
              y: next[id].y + offset.y,
            };
          }
        });
        return next;
      });

      setCanvasState((prev) => ({ ...prev, origin: point }));
    } else if (canvasState.mode === "resizing" && canvasState.initialBounds) {
       // Simple resizing logic for Diagram subspace
       const { initialBounds, corner } = canvasState;
       const width = Math.abs(point.x - initialBounds.x);
       const height = Math.abs(point.y - initialBounds.y);
       
       setLayers((prev) => {
         const next = { ...prev };
         selection.forEach((id) => {
           if (next[id]) {
             next[id] = {
               ...next[id],
               width: corner & Side.Right ? width : next[id].width,
               height: corner & Side.Bottom ? height : next[id].height,
               x: corner & Side.Left ? point.x : next[id].x,
               y: corner & Side.Top ? point.y : next[id].y,
             };
           }
         });
         return next;
       });
    }
  }, [connecting, camera, canvasState, selection]);

  const getLayerAtPoint = useCallback((point: { x: number, y: number }) => {
    const SNAP_MARGIN = 20;
    for (let i = layerIds.length - 1; i >= 0; i--) {
      const id = layerIds[i];
      const layer = layers[id];
      if (!layer || id === connecting?.startId || layer.type === LayerType.Arrow) continue;
      
      if (
        point.x >= layer.x - SNAP_MARGIN && 
        point.x <= layer.x + layer.width + SNAP_MARGIN && 
        point.y >= layer.y - SNAP_MARGIN && 
        point.y <= layer.y + layer.height + SNAP_MARGIN
      ) {
        return id;
      }
    }
    return null;
  }, [layerIds, layers, connecting]);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    if (connecting) {
      const targetId = getLayerAtPoint(connecting.current);
      const id = nanoid();
      
      const newArrow: any = {
        type: LayerType.Arrow,
        x: connecting.start.x,
        y: connecting.start.y,
        width: connecting.current.x - connecting.start.x,
        height: connecting.current.y - connecting.start.y,
        fill: lastColor,
        startId: connecting.startId,
        endId: targetId || undefined,
        startSide: connecting.side,
      };

      setLayers((prev) => ({ ...prev, [id]: newArrow }));
      setLayerIds((prev) => [...prev, id]);
      saveToHistory({ ...layers, [id]: newArrow }, [...layerIds, id]);
      
      setConnecting(null);
    } else if (canvasState.mode === "translating" || canvasState.mode === "resizing") {
       saveToHistory(layers, layerIds);
       setCanvasState({ mode: "none" });
    } else {
       setCanvasState({ mode: "none" });
    }
  }, [connecting, lastColor, getLayerAtPoint, setLayers, setLayerIds, layers, layerIds, saveToHistory, canvasState]);

  return (
    <div 
      className="absolute inset-0 bg-background z-[200] flex flex-col animate-in fade-in zoom-in-95 duration-300"
      onPointerDown={() => setSelection([])}
    >
      {/* Header */}
      <div className="h-14 border-b bg-background flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-x-4">
          <Button variant="ghost" onClick={onClose} className="gap-x-2 text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-4 w-4" />
            <span className="font-semibold text-sm">Cancel & Exit</span>
          </Button>
          <div className="h-6 w-[1px] bg-border" />
          <div className="flex items-center gap-x-2">
            <div className="p-1.5 bg-orange-500/10 rounded-lg">
              <GitFork className="h-4 w-4 text-orange-600" />
            </div>
            <span className="font-bold text-sm">Diagramming Workspace</span>
          </div>
          {/* Mode switcher tabs */}
          <div className="flex items-center gap-x-1 ml-4 bg-muted rounded-lg p-1">
            <button
              onClick={() => setMode("shapes")}
              className={cn(
                "text-xs font-semibold px-3 py-1.5 rounded-md transition",
                mode === "shapes"
                  ? "bg-background shadow-sm text-primary"
                  : "text-muted-foreground hover:text-primary"
              )}
            >
              Shapes
            </button>
            <button
              onClick={() => setMode("template")}
              className={cn(
                "text-xs font-semibold px-3 py-1.5 rounded-md transition",
                mode === "template"
                  ? "bg-background shadow-sm text-primary"
                  : "text-muted-foreground hover:text-primary"
              )}
            >
              Templates
            </button>
          </div>
        </div>

        <div className="flex items-center gap-x-2">
          <Button variant="outline" size="sm" className="gap-x-2">
            <Sparkles className="h-4 w-4 text-orange-500" />
            Clean up
          </Button>
          <Button variant="outline" size="sm" className="gap-x-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button 
            size="sm" 
            className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-4"
            onClick={() => onSaveDiagram(layers, layerIds)}
          >
            Save to Board
          </Button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar — switches based on mode */}
        {mode === "shapes" ? (
          <ShapesSidebar 
            activeCategory={activeCategory} 
            onSelectCategory={setActiveCategory} 
            onSelectShape={insertShape}
          />
        ) : (
          <DiagramTemplatesSidebar 
            onSelect={onSelectTemplate}
          />
        )}

        {/* Canvas area */}
        <div 
          className="flex-1 bg-[#f9fafb] relative overflow-hidden"
          onWheel={(e) => {
            setCamera({
              x: camera.x - e.deltaX,
              y: camera.y - e.deltaY,
              scale: camera.scale,
            });
          }}
        >
          {/* Dot grid */}
          <div
            className="absolute inset-0 opacity-[0.04] pointer-events-none"
            style={{ 
              backgroundImage: "radial-gradient(#000 1px, transparent 0)", 
              backgroundSize: `${24 * camera.scale}px ${24 * camera.scale}px`,
              backgroundPosition: `${camera.x}px ${camera.y}px`
            }}
          />
          
          <svg 
            className="w-full h-full"
            style={{ cursor: "crosshair" }}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
          >
            <g
              style={{
                transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`,
              }}
            >
              {layerIds.map((layerId) => (
                <LayerPreview
                  key={layerId}
                  id={layerId}
                  layer={layers[layerId]}
                  onLayerPointerDown={onLayerPointerDown}
                  onLayerDataChange={onLayerDataChange}
                  selectionColor={connecting && getLayerAtPoint(connecting.current) === layerId ? "rgba(59, 130, 246, 0.4)" : "transparent"}
                  layers={layers}
                />
              ))}
              <SelectionBox
                onResizeHandlePointerDown={onResizeHandlePointerDown}
                onConnectionHandlePointerDown={onConnectionHandlePointerDown}
                layers={layers}
                selection={selection}
              />

              {connecting && (
                <line
                  x1={connecting.start.x}
                  y1={connecting.start.y}
                  x2={connecting.current.x}
                  y2={connecting.current.y}
                  stroke={colorToCss(lastColor)}
                  strokeWidth={2}
                  strokeDasharray="4 4"
                />
              )}
            </g>
          </svg>

          <SelectionTools
            camera={camera}
            setLastUsedColor={setLastColor}
            layers={layers}
            selection={selection}
            setLayers={setLayers}
            layerIds={layerIds}
            setLayerIds={setLayerIds}
            saveToHistory={saveToHistory}
          />

          {/* Empty-state hint (only if no layers) */}
          {layerIds.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-[70%] max-w-2xl h-[70%] border-2 border-dashed border-muted-foreground/10 rounded-[40px] flex flex-col items-center justify-center p-8 text-center">
                <GitFork className="h-12 w-12 text-muted-foreground/20 mb-4" />
                <p className="text-lg font-bold text-muted-foreground/40">
                  {mode === "shapes"
                    ? "Drag shapes from the left to start diagramming"
                    : "Click a template to load it onto the canvas"}
                </p>
                <p className="text-sm text-muted-foreground/25 mt-2">
                  Use the sidebar to {mode === "shapes" ? "browse shape libraries" : "browse diagram templates"}.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
