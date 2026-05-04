"use client";

import { ArrowLayer, Color, Side } from "@/types/canvas";
import { colorToCss } from "@/lib/utils";

interface ArrowProps {
  id: string;
  layer: ArrowLayer;
  onPointerDown: (e: React.PointerEvent, id: string) => void;
  selectionColor?: string;
  layers?: Record<string, any>;
};

export const Arrow = ({
  id,
  layer,
  onPointerDown,
  selectionColor,
  layers,
}: ArrowProps) => {
  let { x, y, width, height, fill, startId, endId } = layer;

  // Resolve sticky coordinates
  if (layers && startId && layers[startId]) {
    const startLayer = layers[startId];
    x = startLayer.x + (layer.startSide === Side.Right ? startLayer.width : layer.startSide === Side.Left ? 0 : startLayer.width / 2);
    y = startLayer.y + (layer.startSide === Side.Bottom ? startLayer.height : layer.startSide === Side.Top ? 0 : startLayer.height / 2);
    
    if (endId && layers[endId]) {
      const endLayer = layers[endId];
      
      // Calculate intersection with the end layer's bounding box
      const targetCenter = {
        x: endLayer.x + endLayer.width / 2,
        y: endLayer.y + endLayer.height / 2
      };

      // Vector from start point (x, y) to target center
      const dx = targetCenter.x - x;
      const dy = targetCenter.y - y;
      
      // Determine which side of the target layer the arrow is hitting
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);
      
      const ratioX = (endLayer.width / 2) / absDx;
      const ratioY = (endLayer.height / 2) / absDy;
      
      const ratio = Math.min(ratioX, ratioY);
      
      width = dx * ratio;
      height = dy * ratio;
    }
  }

  return (
    <g
      onPointerDown={(e) => onPointerDown(e, id)}
      style={{
        transform: `translate(${x}px, ${y}px)`,
      }}
    >
      <line
        x1={0}
        y1={0}
        x2={width}
        y2={height}
        stroke="transparent"
        strokeWidth={20}
      />
      <line
        x1={0}
        y1={0}
        x2={width}
        y2={height}
        stroke={fill ? colorToCss(fill) : "#000"}
        strokeWidth={2}
        markerEnd={layer.variant === "line" ? undefined : `url(#arrowhead-${id})`}
      />
      <defs>
        <marker
          id={`arrowhead-${id}`}
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon
            points="0 0, 10 3.5, 0 7"
            fill={fill ? colorToCss(fill) : "#000"}
          />
        </marker>
      </defs>
    </g>
  );
};
