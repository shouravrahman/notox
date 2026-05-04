"use client";

import * as fabric from "fabric";
import debounce from "lodash.debounce";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Doc } from "@/convex/_generated/dataModel";

import { 
  ActiveTool, 
  selectionDependentTools,
} from "./types";
import { isTextType } from "./utils";
import { Navbar } from "./navbar";
import { Footer } from "./footer";
import { useEditor } from "./hooks/use-editor";
import { Sidebar } from "./sidebar";
import { Toolbar } from "./toolbar";
import { ShapeSidebar } from "./shape-sidebar";
import { ElementsSidebar } from "./elements-sidebar";
import { FillColorSidebar } from "./fill-color-sidebar";
import { StrokeColorSidebar } from "./stroke-color-sidebar";
import { StrokeWidthSidebar } from "./stroke-width-sidebar";
import { OpacitySidebar } from "./opacity-sidebar";
import { TextSidebar } from "./text-sidebar";
import { FontSidebar } from "./font-sidebar";
import { ImageSidebar } from "./image-sidebar";
import { FilterSidebar } from "./filter-sidebar";
import { DrawSidebar } from "./draw-sidebar";
import { SettingsSidebar } from "./settings-sidebar";
import { LayersSidebar } from "./layers-sidebar";
import { TemplateSidebar } from "./template-sidebar";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { useMediaQuery } from "usehooks-ts";

interface CanvaEditorProps {
  initialData: Doc<"documents">;
};

const CanvaEditor = ({ initialData }: CanvaEditorProps) => {
  const update = useMutation(api.documents.update);
  const isMobile = useMediaQuery("(max-width: 768px)");
  
  const adminFonts = useQuery((api as any).admin.getSystemSetting, { key: "custom_fonts" }) as string[] | null;

  // Global font loader to ensure ONLY approved fonts are available for rendering
  useEffect(() => {
    if (!adminFonts || adminFonts.length === 0) return;

    const linkId = "notox-global-fonts";
    let link = document.getElementById(linkId) as HTMLLinkElement;
    
    if (!link) {
      link = document.createElement("link");
      link.id = linkId;
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }

    const families = adminFonts.map(f => `family=${f.replace(/ /g, "+")}:wght@400;700`).join("&");
    link.href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
  }, [adminFonts]);



  const [isSaving, setIsSaving] = useState(false);
  const [isError, setIsError] = useState(false);

  const debouncedSave = useCallback(
    debounce(
      async (values: { 
        json: string,
        height: number,
        width: number,
      }) => {
        try {
          setIsSaving(true);
          setIsError(false);
          await update({
            id: initialData._id,
            // @ts-ignore
            canvaData: values.json,
          });
          setIsSaving(false);
        } catch (error) {
          setIsError(true);
          setIsSaving(false);
        }
    },
    1000
  ), [update, initialData._id]);

  const [activeTool, setActiveTool] = useState<ActiveTool>("select");

  const onClearSelection = useCallback(() => {
    if (selectionDependentTools.includes(activeTool)) {
      setActiveTool("select");
    }
  }, [activeTool]);

  const { init, editor } = useEditor({
    // @ts-ignore
    defaultState: initialData.canvaData || "{}", 
    defaultWidth: 900,
    defaultHeight: 1200,
    clearSelectionCallback: onClearSelection,
    saveCallback: debouncedSave,
  });

  // Auto-switch to font tool when at least one text object is selected
  useEffect(() => {
    const selectedObjects = editor?.selectedObjects || [];
    
    if (selectedObjects.length > 0 && isTextType(selectedObjects[0].type)) {
      if (activeTool === "select" || activeTool === "text") {
        setActiveTool("font");
      }
    }
  }, [editor?.selectedObjects, activeTool]);

  const onChangeActiveTool = useCallback((tool: ActiveTool) => {
    if (tool === "draw") {
      editor?.enableDrawingMode();
    }

    if (activeTool === "draw") {
      editor?.disableDrawingMode();
    }

    if (tool === activeTool) {
      return setActiveTool("select");
    }
    
    setActiveTool(tool);
  }, [activeTool, editor]);

  const canvasRef = useRef(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new fabric.Canvas(canvasRef.current, {
      controlsAboveOverlay: true,
      preserveObjectStacking: true,
    });

    init({
      initialCanvas: canvas,
      initialContainer: containerRef.current!,
    });

    return () => {
      canvas.dispose();
    };
  }, [init]);

  return (
    <div className="h-full flex flex-col bg-background relative">
      <Navbar
        initialData={initialData}
        editor={editor}
        activeTool={activeTool}
        onChangeActiveTool={onChangeActiveTool}
        isPending={isSaving}
        isError={isError}
      />
      <div className="flex-1 w-full flex relative overflow-hidden">
        <Sidebar
          activeTool={activeTool}
          onChangeActiveTool={onChangeActiveTool}
        />
        
        {isMobile ? (
           <Drawer open={activeTool !== "select" && activeTool !== "images" && activeTool !== "draw"} onOpenChange={(open: boolean) => !open && onChangeActiveTool("select")}>
             <DrawerContent className="max-h-[80vh] flex flex-col p-0">
               <div className="overflow-y-auto w-full flex-1">
                 {/* Mobile overrides inline logic handles width 100% inside their respective sidebars usually, but we inject them here. */}
                 {activeTool === "templates" && <TemplateSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />}
                 {activeTool === "shapes" && <ShapeSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />}
                 {activeTool === "elements" && <ElementsSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />}
                 {activeTool === "fill" && <FillColorSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />}
                 {activeTool === "stroke-color" && <StrokeColorSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />}
                 {activeTool === "stroke-width" && <StrokeWidthSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />}
                 {activeTool === "opacity" && <OpacitySidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />}
                 {activeTool === "text" && <TextSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />}
                 {activeTool === "font" && <FontSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />}
                 {activeTool === "filter" && <FilterSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />}
                 {activeTool === "settings" && <SettingsSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />}
                 {activeTool === "layers" && <LayersSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />}
               </div>
             </DrawerContent>
           </Drawer>
        ) : (
          <>
            <TemplateSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />
            <ShapeSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />
            <ElementsSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />
            <FillColorSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />
            <StrokeColorSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />
            <StrokeWidthSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />
            <OpacitySidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />
            <TextSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />
            <FontSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />
            <FilterSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />
            <SettingsSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />
            <LayersSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />
          </>
        )}
        
        {/* Images and draw sidebars handled separately due to constant fetching state or unique flows */}
        {!isMobile && (
          <ImageSidebar
            editor={editor}
            activeTool={activeTool}
            onChangeActiveTool={onChangeActiveTool}
          />
        )}
        {isMobile && activeTool === "images" && (
           <Drawer open={activeTool === "images"} onOpenChange={(open: boolean) => !open && onChangeActiveTool("select")}>
             <DrawerContent className="max-h-[80vh] flex flex-col p-4">
                <ImageSidebar editor={editor} activeTool={activeTool} onChangeActiveTool={onChangeActiveTool} />
             </DrawerContent>
           </Drawer>
        )}

        <DrawSidebar
          editor={editor}
          activeTool={activeTool}
          onChangeActiveTool={onChangeActiveTool}
        />
        <main className="bg-[#F1F3F4] dark:bg-[#1E1E1E] flex-1 overflow-auto relative flex flex-col">
          <Toolbar
            editor={editor}
            activeTool={activeTool}
            onChangeActiveTool={onChangeActiveTool}
            key={JSON.stringify(editor?.canvas.getActiveObject())}
          />
          <div className="flex-1 relative" ref={containerRef}>
            <canvas ref={canvasRef} />
          </div>
          <Footer editor={editor} />
        </main>
      </div>
    </div>
  );
};

export default CanvaEditor;
