"use client";

import { 
  ActiveTool, 
  Editor,
} from "./types";
import { ToolSidebarClose } from "./tool-sidebar-close";
import { ToolSidebarHeader } from "./tool-sidebar-header";
import { cn } from "@/lib/utils";
import { TemplateGallery } from "@/components/template-gallery";

interface TemplateSidebarProps {
  editor: Editor | undefined;
  activeTool: ActiveTool;
  onChangeActiveTool: (tool: ActiveTool) => void;
};

export const TemplateSidebar = ({
  editor,
  activeTool,
  onChangeActiveTool,
}: TemplateSidebarProps) => {
  const onClose = () => {
    onChangeActiveTool("select");
  };

  const onLoadTemplate = (content: string) => {
    if (!editor) return;
    editor.loadJson(content);
  };

  return (
    <aside
      className={cn(
        "bg-background relative border-r z-[40] w-[360px] h-full flex flex-col",
        activeTool === "templates" ? "visible" : "hidden",
      )}
    >
      <ToolSidebarHeader
        title="Templates"
        description="Jumpstart your design with a template"
      />
      <div className="flex-1 overflow-hidden px-4 pb-4 flex flex-col">
        <TemplateGallery type="canvas" layout="compact" onSelect={onLoadTemplate} />
      </div>
      <ToolSidebarClose onClick={onClose} />
    </aside>
  );
};
