"use client";

import { useQuery } from "convex/react";
import { Loader, Search } from "lucide-react";
import { useState } from "react";

import { 
  ActiveTool, 
  Editor,
} from "./types";
import { ToolSidebarClose } from "./tool-sidebar-close";
import { ToolSidebarHeader } from "./tool-sidebar-header";
import { cn } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface ShapeSidebarProps {
  editor: Editor | undefined;
  activeTool: ActiveTool;
  onChangeActiveTool: (tool: ActiveTool) => void;
};

export const ShapeSidebar = ({
  editor,
  activeTool,
  onChangeActiveTool,
}: ShapeSidebarProps) => {
  const [value, setValue] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const categories = useQuery(api.shapes.getCategories, { appType: "canva" });
  const shapes = useQuery(api.shapes.getShapes, selectedCategoryId ? { categoryId: selectedCategoryId as any } : "skip" as any);

  const filteredShapes = shapes?.filter((shape) => 
    shape.name.toLowerCase().includes(value.toLowerCase())
  );

  const onClose = () => {
    onChangeActiveTool("select");
  };

  return (
    <aside
      className={cn(
        "bg-background relative border-r z-[40] w-[360px] h-full flex flex-col",
        activeTool === "shapes" ? "visible" : "hidden",
      )}
    >
      <ToolSidebarHeader
        title="Shapes"
        description="Add dynamic SVG shapes to your design"
      />
      <div className="p-4">
        <div className="relative">
          <Search className="size-4 absolute top-1/2 left-3 transform -translate-y-1/2 text-muted-foreground" />
          <Input 
            placeholder="Search shapes..."
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar mt-2 px-1">
          {categories?.map((cat) => (
            <Button 
              key={cat._id}
              size="sm" 
              variant={selectedCategoryId === cat._id ? "default" : "secondary"}
              onClick={() => setSelectedCategoryId(cat._id)}
              className="h-7 rounded-full text-[10px] uppercase font-bold whitespace-nowrap"
            >
              {cat.name}
            </Button>
          ))}
          {categories?.length === 0 && (
            <p className="text-[10px] text-muted-foreground py-1">No custom categories found.</p>
          )}
        </div>
      </div>
      <ScrollArea>
        <div className="p-4 pt-0">
          {!categories && (
            <div className="flex items-center justify-center h-[200px]">
              <Loader className="size-8 animate-spin text-muted-foreground" />
            </div>
          )}
          
          {selectedCategoryId && !shapes && (
             <div className="flex items-center justify-center h-[100px]">
               <Loader className="size-4 animate-spin text-muted-foreground" />
             </div>
          )}

          {shapes && (
            <div className="grid grid-cols-3 gap-4">
              {filteredShapes?.map((shape) => (
                <button
                  key={shape._id}
                  onClick={() => editor?.addShape(shape.svgData)}
                  className="relative w-full aspect-square group hover:opacity-75 transition bg-muted rounded-xl overflow-hidden border p-3 flex items-center justify-center"
                >
                   <svg
                     viewBox={`0 0 ${shape.defaultWidth} ${shape.defaultHeight}`}
                     className="w-full h-full text-foreground fill-none stroke-current"
                     dangerouslySetInnerHTML={{ __html: shape.svgData }}
                   />
                </button>
              ))}
            </div>
          )}
          
          {selectedCategoryId && shapes && filteredShapes?.length === 0 && (
            <div className="flex items-center justify-center h-[100px] text-muted-foreground">
               <p className="text-sm">No shapes found.</p>
            </div>
          )}

          {!selectedCategoryId && categories && categories.length > 0 && (
             <div className="py-20 text-center text-muted-foreground">
                <p className="text-sm italic">Select a category to browse shapes</p>
             </div>
          )}
        </div>
      </ScrollArea>
      <ToolSidebarClose onClick={onClose} />
    </aside>
  );
};
