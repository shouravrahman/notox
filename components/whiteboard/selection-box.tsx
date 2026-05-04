"use client";

import { memo } from "react";

import { LayerType, Side, XYWH, Layer } from "@/types/canvas";
import { useSelectionBounds } from "@/hooks/use-selection-bounds";

interface SelectionBoxProps {
  onResizeHandlePointerDown: (corner: Side, initialBounds: XYWH) => void;
  onConnectionHandlePointerDown?: (side: Side, point: { x: number, y: number }, layerId: string) => void;
  layers: Record<string, Layer>;
  selection: string[];
};

const HANDLE_WIDTH = 8;
const CONNECTION_HANDLE_WIDTH = 12;

export const SelectionBox = memo(({
  onResizeHandlePointerDown,
  onConnectionHandlePointerDown,
  layers,
  selection,
}: SelectionBoxProps) => {
  const soleLayerId = selection.length === 1 ? selection[0] : null;

  const isShowingHandles = soleLayerId && layers[soleLayerId]?.type !== LayerType.Path;

  const bounds = useSelectionBounds(layers, selection);

  if (!bounds) {
    return null;
  }

  return (
    <>
      <rect
        className="fill-transparent stroke-blue-500 stroke-1 pointer-events-none"
        style={{
          transform: `translate(${bounds.x}px, ${bounds.y}px)`,
        }}
        x={0}
        y={0}
        width={bounds.width}
        height={bounds.height}
      />
      {isShowingHandles && (
        <>
          <rect
            className="fill-white stroke-1 stroke-blue-500"
            x={0}
            y={0}
            style={{
              cursor: "nwse-resize",
              width: `${HANDLE_WIDTH}px`,
              height: `${HANDLE_WIDTH}px`,
              transform: `
                translate(
                  ${bounds.x - HANDLE_WIDTH / 2}px,
                  ${bounds.y - HANDLE_WIDTH / 2}px
                )
              `
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandlePointerDown(Side.Top + Side.Left, bounds);
            }}
          />
          <rect
            className="fill-white stroke-1 stroke-blue-500"
            x={0}
            y={0}
            style={{
              cursor: "ns-resize",
              width: `${HANDLE_WIDTH}px`,
              height: `${HANDLE_WIDTH}px`,
              transform: `
                translate(
                  ${bounds.x + bounds.width / 2 - HANDLE_WIDTH / 2}px, 
                  ${bounds.y - HANDLE_WIDTH / 2}px
                )
              `
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandlePointerDown(Side.Top, bounds);
            }}
          />
          <rect
            className="fill-white stroke-1 stroke-blue-500"
            x={0}
            y={0}
            style={{
              cursor: "nesw-resize",
              width: `${HANDLE_WIDTH}px`,
              height: `${HANDLE_WIDTH}px`,
              transform: `
                translate(
                  ${bounds.x - HANDLE_WIDTH / 2 + bounds.width}px,
                  ${bounds.y - HANDLE_WIDTH / 2}px
                )`
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandlePointerDown(Side.Top + Side.Right, bounds);
            }}
          />
          <rect
            className="fill-white stroke-1 stroke-blue-500"
            x={0}
            y={0}
            style={{
              cursor: "ew-resize",
              width: `${HANDLE_WIDTH}px`,
              height: `${HANDLE_WIDTH}px`,
              transform: `
                translate(
                  ${bounds.x - HANDLE_WIDTH / 2 + bounds.width}px, 
                  ${bounds.y + bounds.height / 2 - HANDLE_WIDTH / 2}px
                )`
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandlePointerDown(Side.Right, bounds);
            }}
          />
          <rect
            className="fill-white stroke-1 stroke-blue-500"
            x={0}
            y={0}
            style={{
              cursor: "nwse-resize",
              width: `${HANDLE_WIDTH}px`,
              height: `${HANDLE_WIDTH}px`,
              transform: `
                translate(
                  ${bounds.x - HANDLE_WIDTH / 2 + bounds.width}px, 
                  ${bounds.y - HANDLE_WIDTH / 2 + bounds.height}px
                )`
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandlePointerDown(Side.Bottom + Side.Right, bounds);
            }}
          />
          <rect
            className="fill-white stroke-1 stroke-blue-500"
            x={0}
            y={0}
            style={{
              cursor: "ns-resize",
              width: `${HANDLE_WIDTH}px`,
              height: `${HANDLE_WIDTH}px`,
              transform: `
                translate(
                  ${bounds.x + bounds.width / 2 - HANDLE_WIDTH / 2}px,
                  ${bounds.y - HANDLE_WIDTH / 2 + bounds.height}px
                )`
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandlePointerDown(Side.Bottom, bounds);
            }}
          />
          <rect
            className="fill-white stroke-1 stroke-blue-500"
            x={0}
            y={0}
            style={{
              cursor: "nesw-resize",
              width: `${HANDLE_WIDTH}px`,
              height: `${HANDLE_WIDTH}px`,
              transform: `
                translate(
                  ${bounds.x - HANDLE_WIDTH / 2}px,
                  ${bounds.y - HANDLE_WIDTH / 2 + bounds.height}px
                )`
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandlePointerDown(Side.Bottom + Side.Left, bounds);
            }}
          />
          <rect
            className="fill-white stroke-1 stroke-blue-500"
            x={0}
            y={0}
            style={{
              cursor: "ew-resize",
              width: `${HANDLE_WIDTH}px`,
              height: `${HANDLE_WIDTH}px`,
              transform: `
                translate(
                  ${bounds.x - HANDLE_WIDTH / 2}px,
                  ${bounds.y - HANDLE_WIDTH / 2 + bounds.height / 2}px
                )`
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandlePointerDown(Side.Left, bounds);
            }}
          />

          {/* Connection Handles */}
          {onConnectionHandlePointerDown && (
            <>
              <circle
                className="fill-blue-500 hover:fill-blue-600 cursor-crosshair opacity-0 hover:opacity-100 transition-opacity"
                cx={bounds.x + bounds.width / 2}
                cy={bounds.y}
                r={CONNECTION_HANDLE_WIDTH / 2}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onConnectionHandlePointerDown(Side.Top, { x: bounds.x + bounds.width / 2, y: bounds.y }, soleLayerId!);
                }}
              />
              <circle
                className="fill-blue-500 hover:fill-blue-600 cursor-crosshair opacity-0 hover:opacity-100 transition-opacity"
                cx={bounds.x + bounds.width}
                cy={bounds.y + bounds.height / 2}
                r={CONNECTION_HANDLE_WIDTH / 2}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onConnectionHandlePointerDown(Side.Right, { x: bounds.x + bounds.width, y: bounds.y + bounds.height / 2 }, soleLayerId!);
                }}
              />
              <circle
                className="fill-blue-500 hover:fill-blue-600 cursor-crosshair opacity-0 hover:opacity-100 transition-opacity"
                cx={bounds.x + bounds.width / 2}
                cy={bounds.y + bounds.height}
                r={CONNECTION_HANDLE_WIDTH / 2}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onConnectionHandlePointerDown(Side.Bottom, { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height }, soleLayerId!);
                }}
              />
              <circle
                className="fill-blue-500 hover:fill-blue-600 cursor-crosshair opacity-0 hover:opacity-100 transition-opacity"
                cx={bounds.x}
                cy={bounds.y + bounds.height / 2}
                r={CONNECTION_HANDLE_WIDTH / 2}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onConnectionHandlePointerDown(Side.Left, { x: bounds.x, y: bounds.y + bounds.height / 2 }, soleLayerId!);
                }}
              />
            </>
          )}
        </>
      )}
    </>
  );
});

SelectionBox.displayName = "SelectionBox";
