"use client";

import { Kalam } from "next/font/google";
import ContentEditable, { ContentEditableEvent } from "react-contenteditable";

import { NoteLayer } from "@/types/canvas";
import { cn, colorToCss, getContrastingTextColor } from "@/lib/utils";

const kalam = Kalam({
  subsets: ["latin"],
  weight: ["400"],
});

interface NoteProps {
  id: string;
  layer: NoteLayer;
  onPointerDown: (e: React.PointerEvent, id: string) => void;
  onLayerDataChange: (layerId: string, data: any) => void;
  selectionColor?: string;
};

export const Note = ({
  layer,
  onPointerDown,
  id,
  onLayerDataChange,
  selectionColor,
}: NoteProps) => {
  const { x, y, width, height, fill, value, fontFamily, fontSize, fontWeight, textAlign } = layer;

  const handleContentChange = (e: ContentEditableEvent) => {
    onLayerDataChange(id, { value: e.target.value });
  };

  return (
    <foreignObject
      x={x}
      y={y}
      width={width}
      height={height}
      onPointerDown={(e) => onPointerDown(e, id)}
      style={{
        outline: selectionColor ? `1px solid ${selectionColor}` : "none",
        backgroundColor: fill ? colorToCss(fill) : "#FEF3C7",
      }}
      className="shadow-md drop-shadow-xl"
    >
      <ContentEditable
        html={value || ""}
        onChange={handleContentChange}
        className={cn(
          "h-full w-full flex items-center justify-center outline-none",
          !fontFamily && kalam.className
        )}
        style={{
          fontSize: fontSize || Math.min(width, height) * 0.15,
          color: fill ? getContrastingTextColor(fill) : "#000",
          fontFamily: fontFamily || undefined,
          fontWeight: fontWeight || "normal",
          textAlign: textAlign || "center",
        }}
      />
    </foreignObject>
  );
};
