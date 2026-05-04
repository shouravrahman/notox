import { 
  ActiveTool, 
  Editor, 
} from "./types";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect } from "react";
import { ToolSidebarClose } from "./tool-sidebar-close";
import { ToolSidebarHeader } from "./tool-sidebar-header";

import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";

interface TextSidebarProps {
  editor: Editor | undefined;
  activeTool: ActiveTool;
  onChangeActiveTool: (tool: ActiveTool) => void;
};

export const TextSidebar = ({
  editor,
  activeTool,
  onChangeActiveTool,
}: TextSidebarProps) => {
  const adminFonts = useQuery((api as any).admin.getSystemSetting, { key: "custom_fonts" }) as string[] | null;
  const approvedFonts = adminFonts ?? [];
  const primaryFont = approvedFonts[0] || "Arial";

  // Google Fonts loader for TextSidebar previews
  useEffect(() => {
    if (activeTool !== "text" || approvedFonts.length === 0) return;

    const googleFonts = approvedFonts.filter(f => ![
      "Arial", "Arial Black", "Verdana", "Helvetica", "Tahoma", "Trebuchet MS", 
      "Times New Roman", "Georgia", "Garamond", "Courier New", "Brush Script MT", 
      "Palatino", "Bookman", "Comic Sans MS", "Impact", "Lucida Sans Unicode", 
      "Geneva", "Lucida Console"
    ].includes(f));
    
    if (googleFonts.length === 0) return;

    const linkId = "text-sidebar-google-fonts";
    let link = document.getElementById(linkId) as HTMLLinkElement;
    
    if (!link) {
      link = document.createElement("link");
      link.id = linkId;
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }

    const families = googleFonts.map(f => `family=${f.replace(/ /g, "+")}:wght@400;700`).join("&");
    link.href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
  }, [activeTool, approvedFonts]);

  const onClose = () => {
    onChangeActiveTool("select");
  };

  return (
    <aside
      className={cn(
        "bg-background relative border-r z-[40] w-[360px] h-full flex flex-col",
        activeTool === "text" ? "visible" : "hidden",
      )}
    >
      <ToolSidebarHeader
        title="Text"
        description="Add text to your canvas"
      />
      <ScrollArea>
        <div className="p-4 space-y-4 border-b">
          <Button
            className="w-full"
            onClick={() => editor?.addText("Textbox", {
              fontFamily: primaryFont,
            })}
          >
            Add a textbox
          </Button>
          <Button
            className="w-full h-16"
            variant="secondary"
            size="lg"
            style={{ fontFamily: primaryFont }}
            onClick={() => editor?.addText("Heading", {
              fontSize: 80,
              fontWeight: 700,
              fontFamily: primaryFont,
            })}
          >
            <span className="text-3xl font-bold">
              Add a heading
            </span>
          </Button>
          <Button
            className="w-full h-16"
            variant="secondary"
            size="lg"
            style={{ fontFamily: primaryFont }}
            onClick={() => editor?.addText("Subheading", {
              fontSize: 44,
              fontWeight: 600,
              fontFamily: primaryFont,
            })}
          >
            <span className="text-xl font-semibold">
              Add a subheading
            </span>
          </Button>
          <Button
            className="w-full h-16"
            variant="secondary"
            size="lg"
            style={{ fontFamily: primaryFont }}
            onClick={() => editor?.addText("Paragraph", {
              fontSize: 32,
              fontFamily: primaryFont,
            })}
          >
            Paragraph
          </Button>
        </div>
        {approvedFonts.length > 0 && (
          <div className="p-4 space-y-2">
            <h3 className="text-sm font-semibold mb-2">APPROVED FONTS</h3>
            <div className="space-y-1">
              {approvedFonts.map((font) => (
                <Button
                  key={font}
                  variant="ghost"
                  className="w-full h-12 justify-start text-left text-lg"
                  style={{ fontFamily: font }}
                  onClick={() => editor?.addText(font, {
                    fontFamily: font,
                    fontSize: 40,
                  })}
                >
                  {font}
                </Button>
              ))}
            </div>
          </div>
        )}
      </ScrollArea>
      <ToolSidebarClose onClick={onClose} />
    </aside>
  );
};
