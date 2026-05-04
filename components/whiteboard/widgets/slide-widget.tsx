"use client";

import { WidgetLayer } from "@/types/canvas";
import { Plus, Layout, Sparkles, Calendar, Presentation } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SlideWidgetProps {
  id: string;
  layer: WidgetLayer;
  onPointerDown: (e: React.PointerEvent, id: string) => void;
  onDataChange: (id: string, data: any) => void;
  selectionColor?: string;
}

export const SlideWidget = ({
  id,
  layer,
  onPointerDown,
  selectionColor,
}: SlideWidgetProps) => {
  const { x, y, width, height } = layer;

  const items = [
    { label: "Add blank slide", icon: Plus, color: "text-red-500", bg: "bg-red-50" },
    { label: "Add template", icon: Layout, color: "text-red-500", bg: "bg-red-50" },
    { label: "Create with AI", icon: Sparkles, color: "text-orange-500", bg: "bg-orange-50" },
    { label: "Add activity", icon: Calendar, color: "text-red-500", bg: "bg-red-50" },
  ];

  return (
    <foreignObject
      x={x}
      y={y}
      width={width}
      height={height}
      onPointerDown={(e) => onPointerDown(e, id)}
      style={{
        outline: selectionColor ? `2px solid ${selectionColor}` : "none",
        overflow: "visible",
      }}
    >
      <div 
        className="w-full h-full bg-white rounded-3xl shadow-2xl flex flex-col items-center justify-center border border-black/5 p-8 gap-8 select-none pointer-events-auto"
        style={{ width, height }}
      >
        <div className="absolute top-4 left-4 p-1 px-2 rounded bg-red-500/10 text-red-700 flex items-center gap-1">
            <Presentation className="size-3" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Slides</span>
        </div>

        <div className="text-center space-y-2 mb-4">
           <h3 className="text-lg font-bold text-slate-700">Drag and drop frames here or choose another quick start option</h3>
        </div>

        <div className="grid grid-cols-2 gap-6 w-full max-w-2xl">
          {items.map((item, i) => (
            <button 
              key={i} 
              className="group flex flex-col items-center justify-center gap-3 p-8 rounded-2xl border-2 border-dashed border-slate-200 hover:border-red-400 hover:bg-red-50/50 transition-all active:scale-95"
              onPointerDown={(e) => e.stopPropagation()}
            >
              <div className={`p-4 rounded-xl ${item.bg} group-hover:scale-110 transition`}>
                 <item.icon className={`size-6 ${item.color}`} />
              </div>
              <span className="text-sm font-bold text-slate-600 group-hover:text-red-600">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </foreignObject>
  );
};
