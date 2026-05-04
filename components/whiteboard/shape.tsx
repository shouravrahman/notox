import ContentEditable, { ContentEditableEvent } from "react-contenteditable";
import { Kalam } from "next/font/google";
import { cn, colorToCss, getContrastingTextColor } from "@/lib/utils";
import { ShapeLayer } from "@/types/canvas";

const kalam = Kalam({
  subsets: ["latin"],
  weight: ["400"],
});

interface ShapeProps {
  id: string;
  layer: ShapeLayer;
  onPointerDown: (e: React.PointerEvent, id: string) => void;
  onLayerDataChange: (layerId: string, data: any) => void;
  selectionColor?: string;
};

export const Shape = ({
  id,
  layer,
  onPointerDown,
  onLayerDataChange,
  selectionColor,
}: ShapeProps) => {
  const { 
    x, y, width, height, fill, svgData, value, 
    fontFamily, fontSize, fontWeight, textAlign 
  } = layer;

  const handleContentChange = (e: ContentEditableEvent) => {
    onLayerDataChange(id, { value: e.target.value });
  };

  return (
    <g
      onPointerDown={(e) => onPointerDown(e, id)}
      style={{
        transform: `translate(${x}px, ${y}px)`,
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{
           fill: fill ? colorToCss(fill) : "none",
           stroke: selectionColor || "currentColor",
           strokeWidth: selectionColor ? 2 : 1.5,
        }}
        className="text-slate-600 transition-all overflow-visible"
        dangerouslySetInnerHTML={{ __html: svgData }}
      />
      <foreignObject
        x={0}
        y={0}
        width={width}
        height={height}
        className="pointer-events-none"
      >
        <ContentEditable
          html={value || ""}
          onChange={handleContentChange}
          className={cn(
            "h-full w-full flex items-center justify-center outline-none pointer-events-auto",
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
    </g>
  );
};
