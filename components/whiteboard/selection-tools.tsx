import { memo, useCallback } from "react";
import { 
  BringToFront, 
  SendToBack, 
  Trash2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Underline,
  List,
  Link,
  Lock,
  Unlock,
  MoreVertical,
  Palette,
  Type,
  Highlighter,
  Circle,
  Hash,
  Sparkles,
  ArrowUpToLine,
  ArrowDownToLine,
  Copy,
  Trash
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Hint } from "@/components/hint";
import { Camera, Color, Layer, LayerType, TextLayer, NoteLayer, PRIMITIVE_SHAPES } from "@/types/canvas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDeleteLayers } from "@/hooks/use-delete-layers";
import { useSelectionBounds } from "@/hooks/use-selection-bounds";

import { cn } from "@/lib/utils";
import { ColorPicker } from "@/components/whiteboard/color-picker";
import { FontPicker } from "./font-picker";
import { Separator } from "@/components/ui/separator";

interface SelectionToolsProps {
  camera: Camera;
  setLastUsedColor: (color: Color) => void;
  layers: Record<string, Layer>;
  selection: string[];
  setLayers: (fn: (prev: Record<string, Layer>) => Record<string, Layer>) => void;
  layerIds: string[];
  setLayerIds: (fn: (prev: string[]) => string[]) => void;
  saveToHistory: (layers: Record<string, any>, layerIds: string[]) => void;
};

export const SelectionTools = memo(({
  camera,
  setLastUsedColor,
  layers,
  selection,
  setLayers,
  layerIds,
  setLayerIds,
  saveToHistory,
}: SelectionToolsProps) => {
  const moveToFront = useCallback(() => {
    setLayerIds((prev) => {
      const filtered = prev.filter((id) => !selection.includes(id));
      return [...filtered, ...selection];
    });
  }, [selection, setLayerIds]);

  const moveToBack = useCallback(() => {
    setLayerIds((prev) => {
      const filtered = prev.filter((id) => !selection.includes(id));
      return [...selection, ...filtered];
    });
  }, [selection, setLayerIds]);

  const setFill = useCallback((fill: Color) => {
    setLastUsedColor(fill);
    setLayers((prev) => {
      const next = { ...prev };
      selection.forEach((id) => {
        if (next[id]) {
          next[id] = { ...next[id], fill } as any;
        }
      });
      return next;
    });
  }, [selection, setLayers, setLastUsedColor]);

  const updateLayers = useCallback((updates: Partial<TextLayer | NoteLayer>) => {
    setLayers((prev) => {
      const next = { ...prev };
      selection.forEach((id) => {
        const layer = next[id];
        if (layer && (layer.type === LayerType.Text || layer.type === LayerType.Note)) {
          next[id] = { ...layer, ...updates } as any;
        }
      });
      return next;
    });
  }, [selection, setLayers]);

  const toggleBold = useCallback(() => {
    const isBold = selection.some((id) => {
      const layer = layers[id];
      return (layer?.type === LayerType.Text || layer?.type === LayerType.Note) && layer.fontWeight === "bold";
    });
    updateLayers({ fontWeight: isBold ? "normal" : "bold" });
  }, [selection, layers, updateLayers]);

  const setFontSize = useCallback((fontSize: number) => {
    updateLayers({ fontSize });
  }, [updateLayers]);

  const setFontFamily = useCallback((fontFamily: string) => {
    updateLayers({ fontFamily });
  }, [updateLayers]);

  const setTextAlign = useCallback((textAlign: "left" | "center" | "right") => {
    updateLayers({ textAlign });
  }, [updateLayers]);

  const toggleLock = useCallback(() => {
    const isLocked = selection.some((id) => layers[id]?.locked);
    setLayers((prev) => {
      const next = { ...prev };
      selection.forEach((id) => {
        if (next[id]) {
          next[id] = { ...next[id], locked: !isLocked } as any;
        }
      });
      return next;
    });
  }, [selection, layers, setLayers]);

  const morphShape = useCallback((shapeKey: string) => {
    const shape = PRIMITIVE_SHAPES[shapeKey];
    if (!shape) return;

    setLayers((prev) => {
      const next = { ...prev };
      selection.forEach((id) => {
        const layer = next[id];
        if (layer && layer.type === LayerType.Shape) {
          next[id] = { 
            ...layer, 
            svgData: shape.svgData,
            name: shape.name,
            width: shape.width,
            height: shape.height,
          } as any;
        }
      });
      return next;
    });
  }, [selection, setLayers]);

  const deleteLayers = useDeleteLayers(selection, setLayers, setLayerIds, saveToHistory);
  const selectionBounds = useSelectionBounds(layers, selection);

  const alignLayers = useCallback((type: "left" | "center" | "right" | "top" | "middle" | "bottom") => {
    if (!selectionBounds) return;

    setLayers((prev) => {
      const next = { ...prev };
      selection.forEach((id) => {
        const layer = next[id];
        if (!layer) return;

        const width = layer.width || 0;
        const height = layer.height || 0;

        switch (type) {
          case "left":
            next[id] = { ...layer, x: selectionBounds.x } as any;
            break;
          case "center":
            next[id] = { ...layer, x: selectionBounds.x + (selectionBounds.width - width) / 2 } as any;
            break;
          case "right":
            next[id] = { ...layer, x: selectionBounds.x + selectionBounds.width - width } as any;
            break;
          case "top":
            next[id] = { ...layer, y: selectionBounds.y } as any;
            break;
          case "middle":
            next[id] = { ...layer, y: selectionBounds.y + (selectionBounds.height - height) / 2 } as any;
            break;
          case "bottom":
            next[id] = { ...layer, y: selectionBounds.y + selectionBounds.height - height } as any;
            break;
        }
      });
      return next;
    });
  }, [selection, selectionBounds, setLayers]);

  if (!selectionBounds) {
    return null;
  }

  const x = selectionBounds.width / 2 + selectionBounds.x + camera.x;
  const y = selectionBounds.y + camera.y;

  return (
    <div
      className="absolute p-1.5 rounded-xl bg-white shadow-xl border flex items-center select-none backdrop-blur-md bg-white/90 gap-x-0.5"
      style={{
        transform: `translate(
          calc(${x}px - 50%),
          calc(${y - 12}px - 100%)
        )`
      }}
    >
      {/* Entity Icon & Morph */}
      <div className="flex items-center gap-x-1 pr-2 border-r mr-1">
        <Hint label="Selected Object">
          <div className="p-1 px-2 bg-muted rounded-md flex items-center gap-x-2">
            <Type className="size-3.5 text-muted-foreground" />
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight">
              {layers[selection[0]]?.type === LayerType.Shape ? (layers[selection[0]] as any).name : "Object"}
            </span>
          </div>
        </Hint>
        
        {layers[selection[0]]?.type === LayerType.Shape && (
          <div className="flex items-center gap-x-0.5 ml-1">
            {Object.entries(PRIMITIVE_SHAPES).map(([key, shape]) => (
              <Button 
                key={key}
                onClick={() => morphShape(key)}
                variant="ghost" 
                size="icon" 
                className="h-7 w-7"
              >
                <div 
                  className="size-3.5 border border-muted-foreground/50 rounded-sm overflow-hidden p-0.5 opacity-60 hover:opacity-100 transition"
                  dangerouslySetInnerHTML={{ __html: shape.svgData }}
                />
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Font & Scaling */}
      <div className="flex items-center gap-x-0.5 pr-1.5 border-r">
        <FontPicker
          value={layers[selection[0]]?.type === LayerType.Text || layers[selection[0]]?.type === LayerType.Note 
            ? (layers[selection[0]] as any).fontFamily || "Arial" 
            : "Arial"
          }
          onChange={setFontFamily}
        />
        <div className="flex items-center bg-muted rounded-md px-1">
          <Input 
            className="w-10 h-7 border-none bg-transparent text-xs font-bold focus-visible:ring-0 text-center px-0"
            value={layers[selection[0]]?.type === LayerType.Text || layers[selection[0]]?.type === LayerType.Note 
              ? (layers[selection[0]] as any).fontSize || 12 
              : 12
            }
            onChange={(e) => setFontSize(parseInt(e.target.value) || 12)}
          />
        </div>
      </div>

      {/* Text Styling */}
      <div className="flex items-center gap-x-0 px-1 border-r">
        <Hint label="Bold">
          <Button 
            onClick={toggleBold}
            variant="ghost" size="icon" className="h-8 w-8"
          >
            <Bold className={cn("size-4", (layers[selection[0]] as any)?.fontWeight === "bold" && "text-primary")} />
          </Button>
        </Hint>
        <Button onClick={() => setTextAlign("left")} variant="ghost" size="icon" className="h-8 w-8">
          <AlignLeft className="size-4" />
        </Button>
        <Button onClick={() => setTextAlign("center")} variant="ghost" size="icon" className="h-8 w-8">
          <AlignCenter className="size-4" />
        </Button>
        <Button onClick={() => setTextAlign("right")} variant="ghost" size="icon" className="h-8 w-8">
          <AlignRight className="size-4" />
        </Button>
      </div>

      {/* Visual Controls */}
      <div className="flex items-center gap-x-1 px-2 border-r">
        <Hint label="Text Color">
          <div className="relative group">
            <Button variant="board" size="icon">
               <Type className="size-4" />
               <div className="absolute bottom-1 w-3 h-0.5 bg-black" />
            </Button>
          </div>
        </Hint>
        <Hint label="Highlight Color">
          <Button variant="board" size="icon">
            <Highlighter className="size-4" />
          </Button>
        </Hint>
        <Hint label="Background Color">
          <ColorPicker
            onChange={setFill}
          />
        </Hint>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-x-0.5 pl-1.5">
        <Hint label={selection.some((id) => layers[id]?.locked) ? "Unlock" : "Lock"}>
          <Button 
            onClick={toggleLock}
            variant="ghost" 
            size="icon"
            className="h-8 w-8"
          >
            {selection.some((id) => layers[id]?.locked) ? (
              <Unlock className="size-4 text-primary" />
            ) : (
              <Lock className="size-4" />
            )}
          </Button>
        </Hint>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56" side="bottom" sideOffset={12}>
            <DropdownMenuItem onClick={moveToFront} className="gap-x-2">
              <ArrowUpToLine className="size-4" />
              <span>Bring to front</span>
              <span className="ml-auto text-xs text-muted-foreground">]</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={moveToBack} className="gap-x-2">
              <ArrowDownToLine className="size-4" />
              <span>Send to back</span>
              <span className="ml-auto text-xs text-muted-foreground">[</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => {}} className="gap-x-2">
              <Copy className="size-4" />
              <span>Duplicate</span>
              <span className="ml-auto text-xs text-muted-foreground">Ctrl+D</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={deleteLayers}
              className="gap-x-2 text-rose-500 hover:text-rose-600 focus:text-rose-600 focus:bg-rose-50"
            >
              <Trash className="size-4" />
              <span>Delete</span>
              <span className="ml-auto text-xs text-muted-foreground">Del</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
});

SelectionTools.displayName = "SelectionTools";
