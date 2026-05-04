import { Minimize, ZoomIn, ZoomOut } from "lucide-react";

import { Editor } from "./types";

import { Hint } from "@/components/hint";
import { Button } from "@/components/ui/button";

interface FooterProps {
  editor: Editor | undefined;
};

export const Footer = ({ editor }: FooterProps) => {
  const workspace = editor?.getWorkspace() as unknown as fabric.Rect;
  const zoom = Math.round((editor?.canvas.getZoom() || 0) * 100);

  return (
    <footer className="h-[52px] border-t bg-background w-full flex items-center justify-between overflow-x-auto z-[49] p-2 gap-x-1 shrink-0 px-4">
      <div className="flex items-center gap-x-4">
        {workspace && (
          <div className="text-[11px] font-medium text-muted-foreground flex items-center gap-x-1 bg-muted/50 px-2 py-1 rounded-md">
            <span className="font-bold text-foreground">{workspace.width}</span> x <span className="font-bold text-foreground">{workspace.height}</span>
          </div>
        )}
        <div className="text-[11px] font-medium text-muted-foreground bg-muted/50 px-2 py-1 rounded-md">
          Zoom: <span className="font-bold text-foreground">{zoom}%</span>
        </div>
      </div>
      <div className="flex items-center gap-x-1 flex-row-reverse">
        <Hint label="Reset" side="top" sideOffset={10}>
          <Button
            onClick={() => editor?.autoZoom()}
            size="icon"
            variant="ghost"
            className="h-full"
          >
            <Minimize className="size-4" />
          </Button>
        </Hint>
        <Hint label="Zoom in" side="top" sideOffset={10}>
          <Button
            onClick={() => editor?.zoomIn()}
            size="icon"
            variant="ghost"
            className="h-full"
          >
            <ZoomIn className="size-4" />
          </Button>
        </Hint>
        <Hint label="Zoom out" side="top" sideOffset={10}>
          <Button
            onClick={() => editor?.zoomOut()}
            size="icon"
            variant="ghost"
            className="h-full"
          >
            <ZoomOut className="size-4" />
          </Button>
        </Hint>
      </div>
    </footer>
  );
};
