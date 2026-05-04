import { useState, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ActiveTool, Editor, DESIGN_PRESETS } from "./types";
import { ToolSidebarClose } from "./tool-sidebar-close";
import { ToolSidebarHeader } from "./tool-sidebar-header";
import { ColorPicker } from "./color-picker";

import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

interface SettingsSidebarProps {
  editor: Editor | undefined;
  activeTool: ActiveTool;
  onChangeActiveTool: (tool: ActiveTool) => void;
};

export const SettingsSidebar = ({
  editor,
  activeTool,
  onChangeActiveTool,
}: SettingsSidebarProps) => {
  const workspace = editor?.getWorkspace();

  const adminSizes = useQuery((api as any).admin.getSystemSetting, { key: "canvas_sizes" }) as any[] | null;

  const initialWidth = `${workspace?.width || 0}`;
  const initialHeight = `${workspace?.height || 0}`;
  const initialBackground = workspace?.fill as string || "#ffffff";

  const [width, setWidth] = useState(initialWidth);
  const [height, setHeight] = useState(initialHeight);
  const [background, setBackground] = useState(initialBackground);

  // Combine admin sizes with hardcoded presets
  const allPresets = [
    ...(adminSizes || []).map(s => ({ name: s.label, width: s.w, height: s.h })),
    ...DESIGN_PRESETS.filter(p => !adminSizes?.some(as => as.label === p.name))
  ];

  useEffect(() => {
    setWidth(initialWidth);
    setHeight(initialHeight);
    setBackground(initialBackground);
  }, [initialWidth, initialHeight, initialBackground]);
  
  const changeWidth = (value: string) => setWidth(value);
  const changeHeight = (value: string) => setHeight(value);
  const changeBackground = (value: string) => {
    setBackground(value);
    editor?.changeBackground(value);
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    editor?.changeSize({
      width: parseInt(width, 10),
      height: parseInt(height, 10),
    });
  };

  const onClose = () => {
    onChangeActiveTool("select");
  };

  return (
    <aside
      className={cn(
        "bg-background relative border-r z-[40] w-[360px] h-full flex flex-col",
        activeTool === "settings" ? "visible" : "hidden",
      )}
    >
      <ToolSidebarHeader
        title="Settings"
        description="Change the appearance of your workspace"
      />
      <ScrollArea>
        <div className="p-4 space-y-2">
          <Label className="text-muted-foreground text-xs uppercase font-bold">Presets</Label>
          <div className="grid grid-cols-2 gap-2">
            {allPresets.map((preset) => (
              <Button
                key={preset.name}
                variant="outline"
                size="sm"
                className="justify-start text-xs h-auto py-2 px-3 flex flex-col items-start gap-y-1"
                onClick={() => {
                  setWidth(`${preset.width}`);
                  setHeight(`${preset.height}`);
                  editor?.changeSize({
                    width: preset.width,
                    height: preset.height,
                  });
                }}
              >
                <span className="font-semibold truncate w-full">{preset.name}</span>
                <span className="text-[10px] text-muted-foreground">{preset.width}x{preset.height}</span>
              </Button>
            ))}
          </div>
        </div>
        <Separator />
        <form className="p-4 space-y-4" onSubmit={onSubmit}>
          <Label className="text-muted-foreground text-xs uppercase font-bold">Custom Size</Label>
          <div className="space-y-2">
            <Label>Height</Label>
            <Input
              placeholder="Height"
              value={height}
              type="number"
              onChange={(e) => changeHeight(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Width</Label>
            <Input
              placeholder="Width"
              value={width}
              type="number"
              onChange={(e) => changeWidth(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full">
            Resize Custom
          </Button>
        </form>
        <div className="p-4">
          <ColorPicker
            value={background}
            onChange={changeBackground}
          />
        </div>
      </ScrollArea>
      <ToolSidebarClose onClick={onClose} />
    </aside>
  );
};
