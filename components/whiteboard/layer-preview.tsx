"use client";

import { memo } from "react";

import { colorToCss } from "@/lib/utils";
import { LayerType, Layer, WidgetType, FRAME_PRESETS } from "@/types/canvas";

import { Text } from "./text";
import { Ellipse } from "./ellipse";
import { Rectangle } from "./rectangle";
import { Note } from "./note";
import { Path } from "./path";
import { ImageLayerComponent } from "./image-layer";
import { Arrow } from "./arrow";
import { Shape } from "./shape";
import { KanbanWidget } from "./widgets/kanban-widget";
import { TableWidget } from "./widgets/table-widget";
import { TimelineWidget } from "./widgets/timeline-widget";
import { SlideWidget } from "./widgets/slide-widget";

interface LayerPreviewProps {
  id: string;
  layer: Layer;
  onLayerPointerDown: (e: React.PointerEvent, layerId: string) => void;
  onLayerDataChange: (layerId: string, data: any) => void;
  selectionColor?: string;
  layers?: Record<string, Layer>;
};

export const LayerPreview = memo(({
  id,
  layer,
  onLayerPointerDown,
  onLayerDataChange,
  selectionColor,
  layers,
}: LayerPreviewProps) => {
  if (!layer) {
    return null;
  }

  switch (layer.type) {
    case LayerType.Path:
      return (
        <Path
          key={id}
          points={layer.points}
          onPointerDown={(e) => onLayerPointerDown(e, id)}
          x={layer.x}
          y={layer.y}
          fill={layer.fill ? colorToCss(layer.fill) : "#000"}
          stroke={selectionColor}
          strokeWidth={(layer as any).strokeWidth ?? 16}
        />
      )
    case LayerType.Frame:
      return (
        <g
          transform={`translate(${layer.x}, ${layer.y})`}
          onPointerDown={(e) => onLayerPointerDown(e, id)}
        >
          <rect
            className="drop-shadow-sm"
            x={0}
            y={0}
            width={layer.width}
            height={layer.height}
            fill="transparent"
            stroke={selectionColor || "#94a3b8"}
            strokeWidth={2}
            strokeDasharray="4 4"
          />
          <text 
            x={8} 
            y={20} 
            className="text-[10px] font-bold font-sans fill-slate-400 uppercase tracking-widest select-none"
          >
            {layer.variant ? (FRAME_PRESETS.find(p => p.id === layer.variant)?.label || layer.variant) : "Frame"}
          </text>
        </g>
      );

    case LayerType.Note:
      return (
        <Note
          id={id}
          layer={layer}
          onPointerDown={onLayerPointerDown}
          onLayerDataChange={onLayerDataChange}
          selectionColor={selectionColor}
        />
      );
    case LayerType.Text:
      return (
        <Text
          id={id}
          layer={layer}
          onPointerDown={onLayerPointerDown}
          selectionColor={selectionColor}
        />
      );
    case LayerType.Ellipse:
      return (
        <Ellipse
          id={id}
          layer={layer}
          onPointerDown={onLayerPointerDown}
          selectionColor={selectionColor}
        />
      );
    case LayerType.Rectangle:
      return (
        <Rectangle
          id={id}
          layer={layer}
          onPointerDown={onLayerPointerDown}
          selectionColor={selectionColor}
        />
      );
    case LayerType.Image:
      return (
        <ImageLayerComponent
          id={id}
          layer={layer}
          onPointerDown={onLayerPointerDown}
          selectionColor={selectionColor}
        />
      );
    case LayerType.Arrow:
      return (
        <Arrow
          id={id}
          layer={layer}
          onPointerDown={onLayerPointerDown}
          selectionColor={selectionColor}
          layers={layers}
        />
      );
    case LayerType.Shape:
      return (
        <Shape
          id={id}
          layer={layer}
          onPointerDown={onLayerPointerDown}
          onLayerDataChange={onLayerDataChange}
          selectionColor={selectionColor}
        />
      );
    case LayerType.Widget:
      const { widgetType } = layer;
      if (widgetType === WidgetType.Kanban) {
        return <KanbanWidget id={id} layer={layer} onPointerDown={onLayerPointerDown} onDataChange={onLayerDataChange} selectionColor={selectionColor} />;
      }
      if (widgetType === WidgetType.Table) {
        return <TableWidget id={id} layer={layer} onPointerDown={onLayerPointerDown} onDataChange={onLayerDataChange} selectionColor={selectionColor} />;
      }
      if (widgetType === WidgetType.Timeline) {
        return <TimelineWidget id={id} layer={layer} onPointerDown={onLayerPointerDown} onDataChange={onLayerDataChange} selectionColor={selectionColor} />;
      }
      if (widgetType === WidgetType.Slides) {
        return <SlideWidget id={id} layer={layer} onPointerDown={onLayerPointerDown} onDataChange={onLayerDataChange} selectionColor={selectionColor} />;
      }
      return null;
    default:
      console.warn("Unknown layer type");
      return null;
  }
});

LayerPreview.displayName = "LayerPreview";
