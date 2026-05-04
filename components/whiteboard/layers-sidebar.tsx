"use client";

import { LayerType, Layer } from "@/types/canvas";
import { cn } from "@/lib/utils";
import { 
  FileIcon, 
  MousePointer2, 
  Type, 
  StickyNote, 
  Square, 
  Circle, 
  Pencil,
  Eye,
  Lock,
  Unlock,
  ArrowRight,
  LayoutGrid,
  X,
} from "lucide-react";
import { Button as UIButton } from "@/components/ui/button";

interface LayersSidebarProps {
  show: boolean;
  onClose: () => void;
  layers: Record<string, Layer>;
  layerIds: string[];
  selection: string[];
  setSelection: (ids: string[]) => void;
  setLayers: (fn: (prev: Record<string, Layer>) => Record<string, Layer>) => void;
  setLayerIds: (fn: (prev: string[]) => string[]) => void;
};

export const LayersSidebar = ({ 
  show,
  onClose,
  layers,
  layerIds,
  selection,
  setSelection,
  setLayers,
  setLayerIds,
}: LayersSidebarProps) => {
  if (!show) return null;

  return (
    <div className="absolute top-0 right-0 h-full w-80 bg-background/70 backdrop-blur-xl shadow-2xl border-l flex flex-col z-[100] animate-in slide-in-from-right duration-300">
      <div className="p-4 border-b bg-muted/20 flex items-center justify-between">
        <div className="flex flex-col">
          <h2 className="font-bold text-sm tracking-tight">Layers Sidebar</h2>
          <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-[0.2em] mt-0.5">Management Panel</p>
        </div>
        <UIButton variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={onClose}>
          <X className="h-4 w-4" />
        </UIButton>
      </div>
      <div className="p-3 bg-slate-50/50 border-b flex items-center justify-between">
         <span className="text-[10px] font-black uppercase tracking-widest text-primary/40">Total Elements</span>
         <span className="bg-primary/5 px-2 py-0.5 rounded-full text-[10px] font-bold text-primary/60 ring-1 ring-primary/10">
           {layerIds.length}
         </span>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {[...layerIds].reverse().map((id) => (
          <LayerItem
            key={id}
            id={id}
            layer={layers[id]}
            isSelected={selection.includes(id)}
            onClick={() => setSelection([id])}
          />
        ))}
      </div>
    </div>
  );
};

interface LayerItemProps {
  id: string;
  layer: Layer;
  isSelected: boolean;
  onClick: () => void;
};

const LayerItem = ({
  id,
  layer,
  isSelected,
  onClick,
}: LayerItemProps) => {
  if (!layer) return null;

  const getIcon = (type: LayerType) => {
    switch (type) {
      case LayerType.Rectangle: return Square;
      case LayerType.Ellipse: return Circle;
      case LayerType.Path: return Pencil;
      case LayerType.Text: return Type;
      case LayerType.Note: return StickyNote;
      case LayerType.Image: return FileIcon;
      case LayerType.Arrow: return ArrowRight;
      case LayerType.Widget: return LayoutGrid;
      default: return MousePointer2;
    }
  };

  const Icon = getIcon(layer.type);

  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-center gap-x-2.5 px-3 py-2.5 rounded-xl hover:bg-muted/80 cursor-pointer transition text-[13px] font-medium group border border-transparent",
        isSelected && "bg-white shadow-sm border-black/5 text-primary scale-[1.02]"
      )}
    >
      <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
      <span className="flex-1 truncate">
        {(layer as any).value || `${LayerType[layer.type]} Layer`}
      </span>
      <div className="flex items-center gap-x-1 opacity-0 group-hover:opacity-100 transition">
        <button className="p-1 hover:bg-background rounded">
          <Eye className="h-3 w-3 text-muted-foreground" />
        </button>
        <button className="p-1 hover:bg-background rounded">
          <Unlock className="h-3 w-3 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
};
