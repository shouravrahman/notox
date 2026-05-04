"use client";

import { WidgetLayer } from "@/types/canvas";
import { Plus, MoreHorizontal, Trash2, Layout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCallback } from "react";
import { nanoid } from "nanoid";

interface KanbanWidgetProps {
  id: string;
  layer: WidgetLayer;
  onPointerDown: (e: React.PointerEvent, id: string) => void;
  onDataChange: (id: string, data: any) => void;
  selectionColor?: string;
}

export const KanbanWidget = ({
  id,
  layer,
  onPointerDown,
  onDataChange,
  selectionColor,
}: KanbanWidgetProps) => {
  const { x, y, width, height, data } = layer;

  const columns = data?.columns || [
    { id: "todo", title: "Not Started", items: [{ id: "1", text: "Create marketing assets" }], color: "bg-orange-100" },
    { id: "progress", title: "In Progress", items: [], color: "bg-blue-100" },
    { id: "done", title: "Complete", items: [], color: "bg-green-100" },
  ];

  const updateCardText = useCallback((colId: string, cardId: string, text: string) => {
    const newColumns = columns.map((col: any) => (
      col.id === colId 
        ? { ...col, items: col.items.map((item: any) => item.id === cardId ? { ...item, text } : item) }
        : col
    ));
    onDataChange(id, { ...data, columns: newColumns });
  }, [columns, onDataChange, id, data]);

  const addCard = useCallback((colId: string) => {
    const newColumns = columns.map((col: any) => (
      col.id === colId 
        ? { ...col, items: [...col.items, { id: nanoid(), text: "" }] }
        : col
    ));
    onDataChange(id, { ...data, columns: newColumns });
  }, [columns, onDataChange, id, data]);

  const removeCard = useCallback((colId: string, cardId: string) => {
    const newColumns = columns.map((col: any) => (
      col.id === colId 
        ? { ...col, items: col.items.filter((item: any) => item.id !== cardId) }
        : col
    ));
    onDataChange(id, { ...data, columns: newColumns });
  }, [columns, onDataChange, id, data]);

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
        className="w-full h-full bg-[#f9fafb] rounded-3xl shadow-xl flex flex-col border border-black/10 overflow-hidden select-none pointer-events-auto"
        style={{ width, height }}
      >
        {/* Header toolbar */}
        <div className="h-12 bg-white border-b flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-3">
             <div className="size-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                <Layout className="size-4 text-green-700" />
             </div>
             <div>
                <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Project Board</h3>
             </div>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
             <Button variant="ghost" size="icon" className="size-8"><Plus className="size-4" /></Button>
             <Button variant="ghost" size="icon" className="size-8"><MoreHorizontal className="size-4" /></Button>
          </div>
        </div>

        {/* Board Content */}
        <div className="flex-1 flex gap-4 p-6 overflow-x-auto">
          {columns.map((col: any) => (
            <div key={col.id} className="flex flex-col gap-4 min-w-[250px]">
              <div className="flex items-center justify-between group/col">
                <div className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                  col.color || "bg-muted"
                )}>
                  {col.title} <span className="ml-1 opacity-40 font-normal">{col.items.length}</span>
                </div>
                <Button 
                  onClick={() => addCard(col.id)}
                  variant="ghost" 
                  size="icon" 
                  className="size-6 opacity-0 group-hover/col:opacity-100 transition"
                >
                  <Plus className="size-3" />
                </Button>
              </div>
              
              <div className="flex flex-col gap-3">
                {col.items.map((item: any) => (
                  <div 
                    key={item.id} 
                    className="p-4 bg-white rounded-xl shadow-sm border border-black/5 flex flex-col gap-2 hover:border-primary/30 transition cursor-text pointer-events-auto group/card"
                    onPointerDown={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-start justify-between">
                       <textarea 
                         defaultValue={item.text}
                         onBlur={(e) => updateCardText(col.id, item.id, e.target.value)}
                         className="w-full bg-transparent border-none focus:ring-0 text-sm resize-none h-12 p-0 leading-tight font-medium text-slate-700"
                         placeholder="Type something..."
                       />
                       <button 
                         onClick={() => removeCard(col.id, item.id)}
                         className="size-5 rounded-md hover:bg-red-50 flex items-center justify-center opacity-0 group-hover/card:opacity-100 text-red-300 hover:text-red-500 transition"
                       >
                         <Trash2 className="size-3" />
                       </button>
                    </div>
                  </div>
                ))}
                {col.items.length === 0 && (
                  <button 
                    onClick={() => addCard(col.id)}
                    className="h-20 border-2 border-dashed border-black/5 rounded-xl flex items-center justify-center text-[10px] text-muted-foreground/30 font-bold uppercase tracking-wider hover:bg-black/5 transition"
                  >
                     Add Card
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </foreignObject>
  );
};

