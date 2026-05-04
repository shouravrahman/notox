"use client";

import { 
  MousePointer2, 
  Pencil, 
  Square, 
  StickyNote, 
  Undo2,
  Redo2,
  Image,
  ArrowRight,
  LayoutTemplate,
  GitFork,
  Plus,
  Frame,
  Eraser,
  Type,
} from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

import { CanvasMode, CanvasState, LayerType } from "@/types/canvas";
import { ToolButton } from "./tool-button";

interface ToolbarProps {
  canvasState: CanvasState;
  setCanvasState: (newState: CanvasState) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onOpenDiagram?: () => void;
};

export const Toolbar = ({
  canvasState,
  setCanvasState,
  undo,
  redo,
  canUndo,
  canRedo,
  onOpenDiagram,
}: ToolbarProps) => {
  const boardFeatures = useQuery((api as any).admin.getSystemSetting, { key: "board_feature_flags" }) as Record<string, boolean> | null;

  return (
    <div className="absolute top-[50%] -translate-y-[50%] left-2 flex flex-col gap-y-4">
      <div className="bg-background dark:bg-[#1f1f1f] rounded-xl p-1.5 flex gap-y-1 flex-col items-center shadow-lg border-2 border-primary/10">
        <ToolButton 
          label="Select"
          icon={MousePointer2}
          onClick={() => setCanvasState({ mode: CanvasMode.None })}
          isActive={
            canvasState.mode === CanvasMode.None ||
            canvasState.mode === CanvasMode.Translating ||
            canvasState.mode === CanvasMode.SelectionNet ||
            canvasState.mode === CanvasMode.Pressing ||
            canvasState.mode === CanvasMode.Resizing
          }
        />
        <ToolButton 
          label="Templates"
          icon={LayoutTemplate}
          onClick={() => setCanvasState({ 
            mode: CanvasMode.None,
            // @ts-ignore
            showTemplates: true,
          })}
        />
        <ToolButton 
          label="Sticky note"
          icon={StickyNote}
          onClick={() => setCanvasState({ 
            mode: CanvasMode.Inserting,
            layerType: LayerType.Note,
          })}
          isActive={
            canvasState.mode === CanvasMode.Inserting &&
            canvasState.layerType === LayerType.Note
          }
        />
        <ToolButton 
          label="Text"
          icon={Type}
          onClick={() => setCanvasState({ 
            mode: CanvasMode.Inserting,
            layerType: LayerType.Text,
          })}
          isActive={
            canvasState.mode === CanvasMode.Inserting &&
            canvasState.layerType === LayerType.Text
          }
        />
        <ToolButton 
          label="Shapes"
          icon={Square}
          onClick={() => setCanvasState({ 
            ...canvasState,
            showShapesMenu: true,
          })}
          isActive={!!canvasState.showShapesMenu}
        />
        <ToolButton 
          label="Pen"
          icon={Pencil}
          onClick={() => setCanvasState(
            canvasState.mode === CanvasMode.Pencil 
              ? { mode: CanvasMode.None } 
              : { mode: CanvasMode.Pencil }
          )}
          isActive={canvasState.mode === CanvasMode.Pencil}
        />
        <ToolButton 
          label="Eraser"
          icon={Eraser}
          onClick={() => setCanvasState(
            canvasState.mode === CanvasMode.Eraser 
              ? { mode: CanvasMode.None } 
              : { mode: CanvasMode.Eraser }
          )}
          isActive={canvasState.mode === CanvasMode.Eraser}
        />
        <ToolButton 
          label="Arrow"
          icon={ArrowRight}
          onClick={() => setCanvasState({ 
            mode: CanvasMode.Inserting,
            layerType: LayerType.Arrow,
          })}
          isActive={
            canvasState.mode === CanvasMode.Inserting &&
            canvasState.layerType === LayerType.Arrow
          }
        />
        <ToolButton 
          label="Frame"
          icon={Frame}
          onClick={() => setCanvasState({ 
            ...canvasState,
            showFrameMenu: true,
          })}
          isActive={!!canvasState.showFrameMenu}
        />
        <ToolButton 
          label="Image"
          icon={Image}
          onClick={() => setCanvasState({ 
            mode: CanvasMode.Inserting,
            layerType: "library" as any,
          })}
          isActive={
            canvasState.mode === CanvasMode.Inserting &&
            (canvasState.layerType as any) === "library"
          }
        />
        {/* Diagram tool — opens Miro-style entry picker */}
        <ToolButton
          label="Diagram"
          icon={GitFork}
          onClick={() => onOpenDiagram?.()}
        />
        <div className="h-[1px] w-8 bg-muted my-1" />
        <ToolButton 
          label="More tools"
          icon={Plus}
          onClick={() => setCanvasState({ 
            mode: CanvasMode.None,
            // @ts-ignore
            showApps: true,
          })}
        />
      </div>
      <div className="bg-background dark:bg-[#1f1f1f] rounded-md p-1.5 flex flex-col items-center shadow-md border">
        <ToolButton 
          label="Undo"
          icon={Undo2}
          onClick={undo}
          isDisabled={!canUndo}
        />
        <ToolButton 
          label="Redo"
          icon={Redo2}
          onClick={redo}
          isDisabled={!canRedo}
        />
      </div>
    </div>
  );
};

export const ToolbarSkeleton = () => {
  return (
    <div className="absolute top-[50%] -translate-y-[50%] left-2 flex flex-col gap-y-4 bg-background dark:bg-[#1f1f1f] border h-[360px] w-[52px] shadow-md rounded-md" />
  );
};
