import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import getStroke from "perfect-freehand";
import { 
  Camera, 
  Color, 
  Layer, 
  LayerType, 
  PathLayer, 
  Point, 
  Side, 
  XYWH
} from "@/types/canvas";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const COLORS = [
  "#DC2626", 
  "#D97706", 
  "#059669", 
  "#7C3AED", 
  "#DB2777"
];

export function connectionIdToColor(connectionId: number): string {
  return COLORS[connectionId % COLORS.length];
};

export function pointerEventToCanvasPoint(
  e: React.PointerEvent | React.WheelEvent | MouseEvent,
  camera: Camera,
) {
  const svg = (e.currentTarget || document.getElementById("canvas-svg")) as SVGSVGElement;
  if (!svg) return { x: 0, y: 0 };
  
  const bounds = svg.getBoundingClientRect();
  const scale = camera.scale || 1;

  const x = (e.clientX - bounds.left - camera.x) / scale;
  const y = (e.clientY - bounds.top - camera.y) / scale;
  
  return {
    x: isFinite(x) ? x : 0,
    y: isFinite(y) ? y : 0,
  };
};

export function colorToCss(color: Color) {
  return `#${color.r.toString(16).padStart(2, "0")}${color.g.toString(16).padStart(2, "0")}${color.b.toString(16).padStart(2, "0")}`;
}

export function resizeBounds(
  bounds: XYWH, 
  corner: Side, 
  point: Point
): XYWH {
  const result = {
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,
  };

  if ((corner & Side.Left) === Side.Left) {
    result.x = Math.min(point.x, bounds.x + bounds.width);
    result.width = Math.abs(bounds.x + bounds.width - point.x);
  }

  if ((corner & Side.Right) === Side.Right) {
    result.x = Math.min(point.x, bounds.x);
    result.width = Math.abs(point.x - bounds.x);
  }

  if ((corner & Side.Top) === Side.Top) {
    result.y = Math.min(point.y, bounds.y + bounds.height);
    result.height = Math.abs(bounds.y + bounds.height - point.y);
  }

  if ((corner & Side.Bottom) === Side.Bottom) {
    result.y = Math.min(point.y, bounds.y);
    result.height = Math.abs(point.y - bounds.y);
  }

  // Final safety check to prevent NaN/Infinity from entering storage
  const sanitize = (val: number, fallback: number) => Number.isFinite(val) ? val : fallback;

  return {
    x: sanitize(result.x, bounds.x),
    y: sanitize(result.y, bounds.y),
    width: sanitize(result.width, bounds.width),
    height: sanitize(result.height, bounds.height),
  };
};

export function findIntersectingLayersWithRectangle(
  layerIds: readonly string[],
  layers: ReadonlyMap<string, Layer> | Record<string, Layer>,
  a: Point,
  b: Point,
) {
  const rect = {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    width: Math.abs(a.x - b.x),
    height: Math.abs(a.y - b.y),
  };

  const ids = [];

  for (const layerId of layerIds) {
    const layer = typeof layers.get === "function" ? (layers as ReadonlyMap<string, Layer>).get(layerId) : (layers as Record<string, Layer>)[layerId];

    if (layer == null) {
      continue;
    }

    const { x, y, height, width } = layer;

    if (
      rect.x + rect.width > x &&
      rect.x < x + width && 
      rect.y + rect.height > y &&
      rect.y < y + height
    ) {
      ids.push(layerId);
    }
  }

  return ids;
};

export function getContrastingTextColor(color: Color) {
  const luminance = 0.299 * color.r + 0.587 * color.g + 0.114 * color.b;

  return luminance > 182 ? "black" : "white";
};

export function penPointsToPathLayer(
  points: number[][],
  color: Color,
  strokeWidth?: number,
): PathLayer {
  if (points.length < 2) {
    throw new Error("Cannot transform points with less than 2 points");
  }

  let left = Number.POSITIVE_INFINITY;
  let top = Number.POSITIVE_INFINITY;
  let right = Number.NEGATIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;

  for (const point of points) {
    const [x, y] = point;

    if (left > x) { left = x; }
    if (top > y) { top = y; }
    if (right < x) { right = x; }
    if (bottom < y) { bottom = y; }
  }

  return {
    type: LayerType.Path,
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
    fill: color,
    strokeWidth: strokeWidth ?? 4,
    points: points.map(([x, y, pressure]) => [x - left, y - top, pressure]),
  } as any;
};

export function getSvgPathFromStroke(stroke: number[][]) {
  if (!stroke.length) return "";

  const d = stroke.reduce(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length];
      acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
      return acc;
    },
    ["M", ...stroke[0], "Q"]
  );

  d.push("Z");
  return d.join(" ");
};

export async function drawLayerToCanvas(
  ctx: CanvasRenderingContext2D,
  layer: Layer,
) {
  const access = (obj: any, prop: string) => {
    if (obj && typeof obj.get === "function") {
      return obj.get(prop);
    }
    return obj ? obj[prop] : undefined;
  };

  const x = access(layer, "x");
  const y = access(layer, "y");
  const width = access(layer, "width");
  const height = access(layer, "height");
  const type = access(layer, "type");
  const fill = access(layer, "fill");
  const value = access(layer, "value");
  const src = access(layer, "src");
  const points = access(layer, "points");
  ctx.save();
  
  switch (type) {
    case LayerType.Rectangle:
      ctx.fillStyle = colorToCss(fill);
      ctx.fillRect(x, y, width, height);
      break;
    case LayerType.Ellipse:
      ctx.beginPath();
      ctx.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, 2 * Math.PI);
      ctx.fillStyle = colorToCss(fill);
      ctx.fill();
      break;
    case LayerType.Text:
    case LayerType.Note:
      ctx.fillStyle = type === LayerType.Note ? "#FEF3C7" : "transparent";
      if (type === LayerType.Note) ctx.fillRect(x, y, width, height);
      
      ctx.fillStyle = colorToCss(fill);
      ctx.font = `${Math.min(width, height) * 0.2}px Kalam, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(value || (type === LayerType.Text ? "Text" : "Note"), x + width / 2, y + height / 2);
      break;
    case LayerType.Path:
      ctx.beginPath();
      const path = new Path2D(getSvgPathFromStroke(
        getStroke(points, {
          size: 16,
          thinning: 0.5,
          smoothing: 0.5,
          streamline: 0.5,
        })
      ));
      ctx.translate(x, y);
      ctx.fillStyle = colorToCss(fill);
      ctx.fill(path);
      break;
    case LayerType.Image:
      if (src) {
        const image = new Image();
        image.crossOrigin = "anonymous";
        image.src = src;
        await new Promise((resolve) => {
          image.onload = () => {
            ctx.drawImage(image, x, y, width, height);
            resolve(true);
          };
          image.onerror = () => resolve(false);
        });
      }
      break;
    case LayerType.Arrow:
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + width, y + height);
      ctx.strokeStyle = colorToCss(fill);
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Draw arrowhead
      const angle = Math.atan2(height, width);
      ctx.translate(x + width, y + height);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-10, -5);
      ctx.lineTo(-10, 5);
      ctx.closePath();
      ctx.fillStyle = colorToCss(fill);
      ctx.fill();
      break;
  }
  
  ctx.restore();
}

