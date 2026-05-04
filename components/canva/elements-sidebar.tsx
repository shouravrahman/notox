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

interface ElementsSidebarProps {
  editor: Editor | undefined;
  activeTool: ActiveTool;
  onChangeActiveTool: (tool: ActiveTool) => void;
};

export const ElementsSidebar = ({
  editor,
  activeTool,
  onChangeActiveTool,
}: ElementsSidebarProps) => {
  const [value, setValue] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  
  const assets = useQuery((api as any).admin.getAssets) as any[];
  const dbAssetCategories = useQuery((api as any).admin.getSystemSetting, { key: "asset_categories" }) as string[] | null;

  const filteredAssets = assets?.filter((asset) => {
    const matchesSearch = asset.name.toLowerCase().includes(value.toLowerCase()) ||
                        asset.category.toLowerCase().includes(value.toLowerCase());
    const matchesCategory = selectedCategory === "all" || asset.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const onClose = () => {
    onChangeActiveTool("select");
  };

  return (
    <aside
      className={cn(
        "bg-background relative border-r z-[40] w-[360px] h-full flex flex-col",
        activeTool === "elements" ? "visible" : "hidden",
      )}
    >
      <ToolSidebarHeader
        title="Elements"
        description="Add stickers and elements to your design"
      />
      <div className="p-4">
        <div className="relative">
          <Search className="size-4 absolute top-1/2 left-3 transform -translate-y-1/2 text-muted-foreground" />
          <Input 
            placeholder="Search elements..."
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar mt-2 px-1">
          <Button 
            size="sm" 
            variant={selectedCategory === "all" ? "default" : "secondary"}
            onClick={() => setSelectedCategory("all")}
            className="h-7 rounded-full text-[10px] uppercase font-bold"
          >
            All
          </Button>
          {(dbAssetCategories || ["sticker", "element", "icon"])
            .filter(c => c !== "photo" && c !== "image")
            .map(c => (
            <Button 
              key={c}
              size="sm" 
              variant={selectedCategory === c ? "default" : "secondary"}
              onClick={() => setSelectedCategory(c)}
              className="h-7 rounded-full text-[10px] uppercase font-bold whitespace-nowrap"
            >
              {c}
            </Button>
          ))}
        </div>
      </div>
      <ScrollArea>
        <div className="p-4">
          {!assets && (
            <div className="flex items-center justify-center h-[200px]">
              <Loader className="size-8 animate-spin text-muted-foreground" />
            </div>
          )}
          {assets && (
            <div className="grid grid-cols-3 gap-4">
              {filteredAssets?.map((asset) => (
                <button
                  key={asset._id}
                  onClick={() => editor?.addImage(asset.url)}
                  className="relative w-full aspect-square group hover:opacity-75 transition bg-muted rounded-xl overflow-hidden border p-2 flex items-center justify-center"
                >
                   {/* eslint-disable-next-line @next/next/no-img-element */}
                   <img src={asset.url} alt={asset.name} className="max-h-full max-w-full object-contain" />
                </button>
              ))}
            </div>
          )}
          {assets && filteredAssets?.length === 0 && (
            <div className="flex items-center justify-center h-[200px] text-muted-foreground">
               <p className="text-sm">No elements found.</p>
            </div>
          )}
        </div>
      </ScrollArea>
      <ToolSidebarClose onClick={onClose} />
    </aside>
  );
};
