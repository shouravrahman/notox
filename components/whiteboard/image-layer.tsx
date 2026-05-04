"use client";

import Image from "next/image";
import { ImageLayer } from "@/types/canvas";

interface ImageLayerProps {
  id: string;
  layer: ImageLayer;
  onPointerDown: (e: React.PointerEvent, id: string) => void;
  selectionColor?: string;
};

export const ImageLayerComponent = ({
  id,
  layer,
  onPointerDown,
  selectionColor,
}: ImageLayerProps) => {
  const { x, y, width, height, src } = layer;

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
      className="shadow-md"
    >
      <div className="h-full w-full relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt="Canvas Image"
          className="h-full w-full object-contain"
          draggable={false}
          crossOrigin="anonymous"
        />
      </div>
    </foreignObject>
  );
};
