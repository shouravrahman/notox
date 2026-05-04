"use client";

import { useState } from "react";
import { 
  ActiveTool, 
  Editor,
} from "./types";
import { ToolSidebarClose } from "./tool-sidebar-close";
import { ToolSidebarHeader } from "./tool-sidebar-header";

import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Lock, Unlock, Trash, ChevronUp, ChevronDown, GripVertical } from "lucide-react";

interface LayersSidebarProps {
  editor: Editor | undefined;
  activeTool: ActiveTool;
  onChangeActiveTool: (tool: ActiveTool) => void;
};

export const LayersSidebar = ({
  editor,
  activeTool,
  onChangeActiveTool,
}: LayersSidebarProps) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  
  const objects = editor?.canvas.getObjects().filter((obj: any) => obj.name !== "clip").reverse() || [];

  const onClose = () => {
    onChangeActiveTool("select");
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "textbox": return "Text";
      case "image": return "Image";
      case "circle": return "Circle";
      case "rect": return "Rectangle";
      case "triangle": return "Triangle";
      case "polygon": return "Shape";
      default: return "Object";
    }
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (!editor || draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      return;
    }

    const allObjects = editor.canvas.getObjects();
    const clip = allObjects.find((o: any) => o.name === "clip");
    
    const newVisualOrder = [...objects];
    const [moved] = newVisualOrder.splice(draggedIndex, 1);
    newVisualOrder.splice(dropIndex, 0, moved);

    editor.canvas.remove(...allObjects);
    if (clip) {
      editor.canvas.add(clip);
    }

    const reversed = [...newVisualOrder].reverse(); 
    reversed.forEach((obj) => {
      editor.canvas.add(obj);
    });

    editor.canvas.renderAll();
    setDraggedIndex(null);
  };

  return (
    <aside
      className={cn(
        "bg-background relative border-r z-[40] w-[360px] h-full flex flex-col",
        activeTool === "layers" ? "visible" : "hidden",
      )}
    >
      <ToolSidebarHeader
        title="Layers"
        description="Manage and reorder your canvas objects"
      />
      <ScrollArea>
        <div className="p-4 space-y-2">
          {objects.length === 0 && (
            <div className="flex flex-col items-center justify-center p-8 text-muted-foreground text-sm">
              <p>No layers yet</p>
            </div>
          )}
          {objects.map((object: any, index) => (
            <div
              key={index}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={() => setDraggedIndex(null)}
              className={cn(
                "flex items-center gap-x-2 p-2 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 transition group border cursor-grab active:cursor-grabbing",
                editor?.selectedObjects.includes(object) && "border-primary bg-primary/5",
                draggedIndex === index && "opacity-50 border-dashed border-primary"
              )}
              onClick={() => {
                editor?.canvas.setActiveObject(object);
                editor?.canvas.renderAll();
              }}
            >
              <GripVertical className="size-4 text-muted-foreground mr-1 shrink-0" />
              <div className="size-8 rounded bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-[10px] font-bold shrink-0">
                {getIcon(object.type)}
              </div>
              <div className="flex-1 truncate text-xs font-medium">
                {object.text || object.type}
              </div>
              <div className="flex items-center gap-x-1 opacity-0 group-hover:opacity-100 transition shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  onClick={(e) => {
                    e.stopPropagation();
                    object.set("visible", !object.visible);
                    editor?.canvas.renderAll();
                  }}
                >
                  {object.visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  onClick={(e) => {
                    e.stopPropagation();
                    object.set("lockMovementX", !object.lockMovementX);
                    object.set("lockMovementY", !object.lockMovementY);
                    object.set("lockScalingX", !object.lockScalingX);
                    object.set("lockScalingY", !object.lockScalingY);
                    object.set("lockRotation", !object.lockRotation);
                    editor?.canvas.renderAll();
                  }}
                >
                  {object.lockMovementX ? <Lock className="size-3.5" /> : <Unlock className="size-3.5" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 text-red-500"
                  onClick={(e) => {
                    e.stopPropagation();
                    editor?.canvas.remove(object);
                    editor?.canvas.renderAll();
                  }}
                >
                  <Trash className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
      <ToolSidebarClose onClick={onClose} />
    </aside>
  );
};
