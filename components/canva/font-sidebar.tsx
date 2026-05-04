import { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { 
  ActiveTool, 
  Editor,
  fonts, 
} from "./types";
import { ToolSidebarClose } from "./tool-sidebar-close";
import { ToolSidebarHeader } from "./tool-sidebar-header";

import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

interface FontSidebarProps {
  editor: Editor | undefined;
  activeTool: ActiveTool;
  onChangeActiveTool: (tool: ActiveTool) => void;
};

const SYSTEM_FONTS = [
  "Arial", "Arial Black", "Verdana", "Helvetica", "Tahoma", "Trebuchet MS", 
  "Times New Roman", "Georgia", "Garamond", "Courier New", "Brush Script MT", 
  "Palatino", "Bookman", "Comic Sans MS", "Impact", "Lucida Sans Unicode", 
  "Geneva", "Lucida Console"
];

export const FontSidebar = ({
  editor,
  activeTool,
  onChangeActiveTool,
}: FontSidebarProps) => {
  const value = editor?.getActiveFontFamily();
  const adminFonts = useQuery((api as any).admin.getSystemSetting, { key: "custom_fonts" }) as string[] | null;

  // ONLY use approved fonts from the admin panel
  const allFonts = adminFonts ?? [];

  useEffect(() => {
    if (activeTool !== "font" || allFonts.length === 0) return;

    // Load full Google Fonts for both preview and editor
    const googleFonts = allFonts.filter(f => !SYSTEM_FONTS.includes(f));
    const linkId = "google-fonts-previews";

    // Remove old link to refresh
    const existing = document.getElementById(linkId);
    if (existing) existing.remove();

    if (googleFonts.length === 0) return;

    const link = document.createElement("link");
    link.id = linkId;
    link.rel = "stylesheet";
    const families = googleFonts.map(f => `family=${f.replace(/ /g, "+")}:wght@400;700`).join("&");
    link.href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
    document.head.appendChild(link);
  }, [activeTool, JSON.stringify(adminFonts)]);

  const [lineHeight, setLineHeight] = useState<number>(1.16);
  const [charSpacing, setCharSpacing] = useState<number>(0);

  useEffect(() => {
    setLineHeight(editor?.getActiveLineHeight() || 1.16);
    setCharSpacing(editor?.getActiveCharSpacing() || 0);
  }, [editor?.selectedObjects, editor]);

  const onClose = () => {
    onChangeActiveTool("select");
  };

  return (
    <aside
      className={cn(
        "bg-background relative border-r z-[40] w-[360px] h-full flex flex-col",
        activeTool === "font" ? "visible" : "hidden",
      )}
    >
      <ToolSidebarHeader
        title="Font"
        description="Change the text font"
      />
      <ScrollArea>
        <div className="p-4 space-y-6 border-b">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold">LINE HEIGHT</Label>
              <Slider 
                value={[lineHeight]} 
                min={0.5} max={2.5} step={0.1} 
                onValueChange={(vals) => {
                  setLineHeight(vals[0]);
                  editor?.changeLineHeight(vals[0]);
                }} 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold">LETTER SPACING</Label>
              <Slider 
                value={[charSpacing]} 
                min={-200} max={800} step={10} 
                onValueChange={(vals) => {
                  setCharSpacing(vals[0]);
                  editor?.changeCharSpacing(vals[0]);
                }} 
              />
            </div>
          </div>
        </div>
        <div className="p-4 space-y-1 border-b">
          {allFonts.map((font) => (
            <Button
              key={font}
              variant="secondary"
              size="lg"
              className={cn(
                "w-full h-16 justify-start text-left",
                value === font && "border-2 border-primary",
              )}
              style={{
                fontFamily: font,
                fontSize: "16px",
                padding: "8px 16px"
              }}
              onClick={() => editor?.changeFontFamily(font)}
            >
              {font}
            </Button>
          ))}
        </div>
      </ScrollArea>
      <ToolSidebarClose onClick={onClose} />
    </aside>
  );
};
