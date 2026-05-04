"use client";

import { WidgetLayer } from "@/types/canvas";
import { Clock, Plus, Search, Settings2, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCallback } from "react";
import { nanoid } from "nanoid";

interface TimelineWidgetProps {
  id: string;
  layer: WidgetLayer;
  onPointerDown: (e: React.PointerEvent, id: string) => void;
  onDataChange: (id: string, data: any) => void;
  selectionColor?: string;
}

export const TimelineWidget = ({
  id,
  layer,
  onPointerDown,
  onDataChange,
  selectionColor,
}: TimelineWidgetProps) => {
  const { x, y, width, height, data } = layer;

  const tasks = data?.tasks || [
    { id: "1", title: "Project Kickoff", color: "bg-amber-100 border-amber-200", x: "10%", w: "20%" },
    { id: "2", title: "Strategy Phase", color: "bg-blue-100 border-blue-200", x: "32%", w: "25%" },
    { id: "3", title: "Execution", color: "bg-green-100 border-green-200", x: "60%", w: "30%" },
  ];

  const dates = data?.dates || ["May 3", "May 10", "May 17", "May 24", "June 1", "June 8", "June 15", "June 22"];

  const updateTaskTitle = useCallback((taskId: string, title: string) => {
    const nextTasks = tasks.map((t: any) => t.id === taskId ? { ...t, title } : t);
    onDataChange(id, { ...data, tasks: nextTasks });
  }, [tasks, onDataChange, id, data]);

  const addTask = useCallback(() => {
    const nextTasks = [...tasks, { 
      id: nanoid(), 
      title: "New Task", 
      color: "bg-slate-100 border-slate-200", 
      x: "40%", 
      w: "20%" 
    }];
    onDataChange(id, { ...data, tasks: nextTasks });
  }, [tasks, onDataChange, id, data]);

  const removeTask = useCallback((taskId: string) => {
    const nextTasks = tasks.filter((t: any) => t.id !== taskId);
    onDataChange(id, { ...data, tasks: nextTasks });
  }, [tasks, onDataChange, id, data]);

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
        className="w-full h-full bg-white rounded-2xl shadow-xl flex flex-col border border-black/10 overflow-hidden select-none pointer-events-auto"
        style={{ width, height }}
      >
        {/* Header toolbar */}
        <div className="h-10 bg-[#f9fafb] border-b flex items-center justify-between px-3 shrink-0">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 p-1 px-2 rounded-md bg-white border shadow-sm">
                <Clock className="size-3 text-blue-600" />
                <span className="text-[10px] font-bold">Timeline view</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
             <Button variant="ghost" size="icon" className="size-7" onClick={addTask} title="Add Task"><Plus className="size-3.5" /></Button>
             <Button variant="ghost" size="icon" className="size-7"><Search className="size-3.5" /></Button>
             <Button variant="ghost" size="icon" className="size-7"><Download className="size-3.5" /></Button>
          </div>
        </div>

        {/* Timeline Content */}
        <div className="flex-1 overflow-hidden flex flex-col">
           <div className="flex-1 relative overflow-auto bg-slate-50/30">
              {/* Vertical grid lines */}
              <div className="absolute inset-0 flex justify-between px-4 pointer-events-none opacity-20">
                 {dates.map((d: string, i: number) => (
                    <div key={i} className="flex flex-col items-center">
                       <div className="w-[1px] h-full bg-slate-300" />
                       <span className="text-[8px] font-bold text-slate-400 mt-1 uppercase transform -rotate-45">{d}</span>
                    </div>
                 ))}
              </div>

              <div className="p-8 pt-12 space-y-6">
                 {tasks.map((task: any, i: number) => (
                   <div key={task.id} className="relative h-12 flex items-center group/task">
                      <div className="relative flex-1 h-full">
                         <div 
                           className={cn(
                             "absolute h-10 rounded-lg border-2 shadow-sm flex items-center px-4 text-[10px] font-bold text-slate-700 cursor-pointer pointer-events-auto transition-all hover:shadow-md",
                             task.color
                           )}
                           style={{ left: task.x, width: task.w }}
                           onPointerDown={(e) => e.stopPropagation()}
                         >
                            <input 
                              className="w-full bg-transparent border-none focus:ring-0 p-0 text-[10px] font-bold"
                              defaultValue={task.title}
                              onBlur={(e) => updateTaskTitle(task.id, e.target.value)}
                            />
                            <button 
                              onClick={() => removeTask(task.id)}
                              className="absolute -right-2 -top-2 size-5 rounded-full bg-white border shadow-sm flex items-center justify-center opacity-0 group-hover/task:opacity-100 text-red-400 hover:text-red-600 transition"
                            >
                               <Trash2 className="size-3" />
                            </button>
                         </div>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </foreignObject>
  );
};

