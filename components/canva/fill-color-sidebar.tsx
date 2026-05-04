import { ActiveTool, Editor, FILL_COLOR } from "./types";
import { ToolSidebarClose } from "./tool-sidebar-close";
import { ToolSidebarHeader } from "./tool-sidebar-header";
import { ColorPicker } from "./color-picker";

import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import * as fabric from "fabric";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const GRADIENTS = [
  { colors: ["#ff9a9e", "#fecfef"], angle: 90 },
  { colors: ["#a18cd1", "#fbc2eb"], angle: 90 },
  { colors: ["#84fab0", "#8fd3f4"], angle: 90 },
  { colors: ["#fccb90", "#d57eeb"], angle: 90 },
  { colors: ["#e0c3fc", "#8ec5fc"], angle: 90 },
  { colors: ["#f093fb", "#f5576c"], angle: 90 },
  { colors: ["#4facfe", "#00f2fe"], angle: 90 },
  { colors: ["#43e97b", "#38f9d7"], angle: 90 },
  { colors: ["#fa709a", "#fee140"], angle: 90 },
];

interface FillColorSidebarProps {
  editor: Editor | undefined;
  activeTool: ActiveTool;
  onChangeActiveTool: (tool: ActiveTool) => void;
};

export const FillColorSidebar = ({
  editor,
  activeTool,
  onChangeActiveTool,
}: FillColorSidebarProps) => {
  const value = editor?.getActiveFillColor() || FILL_COLOR;

  const onClose = () => {
    onChangeActiveTool("select");
  };

  const onChange = (value: string) => {
    editor?.changeFillColor(value);
  };

  const onGradientSelect = (gradientConfig: { colors: string[]; angle: number }) => {
    const selectedObj = editor?.selectedObjects[0];
    if (!selectedObj) return;

    // Use relative coordinates to apply the gradient to the object bounds
    // In Fabric v7 we pass `x1, y1, x2, y2` generally with percent or bounds based on angle
    const gradient = new fabric.Gradient({
      type: "linear",
      coords: {
        x1: 0,
        y1: 0,
        x2: selectedObj.width || 100,
        y2: 0,
      },
      colorStops: [
        { offset: 0, color: gradientConfig.colors[0] },
        { offset: 1, color: gradientConfig.colors[1] },
      ],
    });
    
    // We update the active object
    editor?.changeFillColor(gradient);
  };

  return (
    <aside
      className={cn(
        "bg-background relative border-r z-[40] w-[360px] h-full flex flex-col",
        activeTool === "fill" ? "visible" : "hidden",
      )}
    >
      <ToolSidebarHeader
        title="Fill color"
        description="Add fill color to your element"
      />
      <ScrollArea>
        <div className="p-4 space-y-6">
          <Tabs defaultValue="solid" className="w-full">
            <TabsList className="w-full grid grid-cols-2">
              <TabsTrigger value="solid">Solid</TabsTrigger>
              <TabsTrigger value="gradient">Gradient</TabsTrigger>
            </TabsList>
            <TabsContent value="solid" className="mt-4">
              <ColorPicker
                value={typeof value === 'string' ? value : ""}
                onChange={onChange}
              />
            </TabsContent>
            <TabsContent value="gradient" className="mt-4">
              <div className="grid grid-cols-3 gap-2">
                {GRADIENTS.map((grad, i) => (
                  <button
                    key={i}
                    onClick={() => onGradientSelect(grad)}
                    className="h-10 w-full rounded-md border border-neutral-200"
                    style={{
                      background: `linear-gradient(${grad.angle}deg, ${grad.colors[0]} 0%, ${grad.colors[1]} 100%)`
                    }}
                  />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </ScrollArea>
      <ToolSidebarClose onClick={onClose} />
    </aside>
  );
};
