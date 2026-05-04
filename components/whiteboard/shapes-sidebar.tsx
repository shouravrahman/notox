"use client";

import { useState } from "react";
import { Search, ChevronRight, ChevronDown, Plus, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

interface ShapesSidebarProps {
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  onSelectShape: (shape: any) => void;
};

export const ShapesSidebar = ({
  activeCategory,
  onSelectCategory,
  onSelectShape,
}: ShapesSidebarProps) => {
  const [expanded, setExpanded] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  const categories = useQuery(api.shapes.getCategories, { appType: "miro" });
  
  const toggleExpand = (name: string) => {
    setExpanded(prev => 
      prev.includes(name) 
        ? prev.filter(i => i !== name) 
        : [...prev, name]
    );
  };

  return (
    <div className="w-80 border-r bg-background flex flex-col pt-4">
      <div className="px-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search shapes" 
            className="pl-9 bg-muted/40 border-primary/20 focus-visible:ring-orange-500 rounded-lg h-10 text-sm font-medium" 
          />
        </div>
      </div>

      <ScrollArea className="flex-1 px-2">
        <div className="space-y-1 mb-8">
          {categories?.map((cat) => (
            <CategorySection 
              key={cat._id}
              category={cat}
              isActive={activeCategory === cat.name}
              isExpanded={expanded.includes(cat.name)}
              onToggle={() => toggleExpand(cat.name)}
              onSelectCategory={() => onSelectCategory(cat.name)}
              onSelectShape={onSelectShape}
            />
          ))}
          {!categories && (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-10 bg-muted/40 animate-pulse rounded-xl" />
              ))}
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t bg-muted/20">
        <Button variant="outline" className="w-full h-11 font-bold text-sm bg-stone-100 hover:bg-stone-200 border-none rounded-xl">
          Manage shapes
        </Button>
      </div>
    </div>
  );
};

const CategorySection = ({ 
  category, 
  isActive, 
  isExpanded, 
  onToggle, 
  onSelectCategory,
  onSelectShape
}: { 
  category: any, 
  isActive: boolean, 
  isExpanded: boolean, 
  onToggle: () => void,
  onSelectCategory: () => void,
  onSelectShape: (shape: any) => void
}) => {
  const shapes = useQuery(api.shapes.getShapes, { categoryId: category._id });

  return (
    <div className="flex flex-col">
      <button
        onClick={() => {
          onToggle();
          onSelectCategory();
        }}
        className={cn(
          "flex items-center justify-between w-full p-3 rounded-xl transition text-left group",
          isActive ? "bg-orange-500/5 text-orange-600" : "hover:bg-muted text-muted-foreground"
        )}
      >
        <div className="flex items-center gap-x-2">
          <span className="text-xs font-bold tracking-tight group-hover:text-primary transition">
            {category.name}
          </span>
        </div>
        {isExpanded ? (
          <ChevronDown className="h-4 w-4 opacity-40 shrink-0" />
        ) : (
          <ChevronRight className="h-4 w-4 opacity-40 shrink-0" />
        )}
      </button>

      {isExpanded && (
        <div className="grid grid-cols-4 gap-2 p-3 pt-1">
          {shapes?.map((shape) => (
            <button
              key={shape._id}
              onClick={() => onSelectShape(shape)}
              className="aspect-square rounded-lg border border-transparent hover:border-orange-500/30 hover:bg-white hover:shadow-sm flex items-center justify-center transition group bg-slate-50/50 p-2 overflow-hidden"
              title={shape.name}
            >
              <div className="w-full h-full flex items-center justify-center opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all text-slate-500 group-hover:text-orange-500 shrink-0">
                <svg
                  viewBox={`0 0 ${shape.defaultWidth} ${shape.defaultHeight}`}
                  className="w-full h-full fill-none stroke-current stroke-[2px]"
                  dangerouslySetInnerHTML={{ __html: shape.svgData }}
                />
              </div>
            </button>
          ))}
          {shapes && shapes.length === 0 && (
            <div className="col-span-full py-4 text-center">
              <p className="text-[10px] text-muted-foreground italic">No shapes in this category.</p>
            </div>
          )}
          {!shapes && (
            <div className="col-span-full grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="aspect-square bg-muted/30 animate-pulse rounded-lg" />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
