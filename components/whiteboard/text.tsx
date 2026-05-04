import ContentEditable, { ContentEditableEvent } from "react-contenteditable";

import { TextLayer } from "@/types/canvas";
import { cn, colorToCss } from "@/lib/utils";

interface TextProps {
  id: string;
  layer: TextLayer;
  onPointerDown: (e: React.PointerEvent, id: string) => void;
  selectionColor?: string;
};

export const Text = ({
  layer,
  onPointerDown,
  id,
  selectionColor,
}: TextProps) => {
  const { x, y, width, height, fill, value, fontFamily, fontSize, fontWeight, textAlign } = layer;

  const updateValue = (newValue: string) => {
    layer.value = newValue;
  };

  const handleContentChange = (e: ContentEditableEvent) => {
    updateValue(e.target.value);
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
      }}
    >
      <ContentEditable
        html={value || ""}
        onChange={handleContentChange}
        className={cn(
          "h-full w-full flex items-center justify-center drop-shadow-md outline-none"
        )}
        style={{
          fontSize: fontSize || Math.min(width, height) * 0.15,
          color: fill ? colorToCss(fill) : "#000",
          fontFamily: fontFamily || "Arial",
          fontWeight: fontWeight || "normal",
          textAlign: textAlign || "center",
        }}
      />
    </foreignObject>
  );
};
