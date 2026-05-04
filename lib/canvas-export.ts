import { Layer, LayerType } from "@/types/canvas";
import { colorToCss, drawLayerToCanvas } from "./utils";

export const exportToSvg = (svgElement: SVGSVGElement, fileName: string) => {
  const serializer = new XMLSerializer();
  let source = serializer.serializeToString(svgElement);

  if (!source.match(/^<svg[^>]+xmlns="http\:\/\/www\.w3\.org\/2000\/svg"/)) {
    source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!source.match(/^<svg[^>]+xmlns\:xlink="http\:\/\/www\.w3\.org\/1999\/xlink"/)) {
    source = source.replace(/^<svg/, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
  }

  const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
  const downloadLink = document.createElement("a");
  downloadLink.href = url;
  downloadLink.download = `${fileName}.svg`;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
};

export const exportToPng = async (
  layers: ReadonlyMap<string, Layer>,
  layerIds: string[],
  fileName: string
) => {
  if (layerIds.length === 0) return;

  // Calculate bounding box of all layers
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const id of layerIds) {
    const layer = layers.get(id);
    if (layer) {
      const access = (obj: any, prop: string) => {
        if (obj && typeof obj.get === "function") {
          return obj.get(prop);
        }
        return obj ? obj[prop] : undefined;
      };

      const getSafe = (val: any) => {
        const n = Number(val);
        return Number.isFinite(n) ? n : 0;
      };

      const type = access(layer, "type");
      const lx = getSafe(access(layer, "x"));
      const ly = getSafe(access(layer, "y"));
      const lw = getSafe(access(layer, "width"));
      const lh = getSafe(access(layer, "height"));

      if (lx === 0 && ly === 0 && lw === 0 && lh === 0 && type !== LayerType.Path) {
        continue;
      }

      const x1 = lx;
      const y1 = ly;
      const x2 = lx + lw;
      const y2 = ly + lh;
      
      minX = Math.min(minX, x1, x2);
      minY = Math.min(minY, y1, y2);
      maxX = Math.max(maxX, x1, x2);
      maxY = Math.max(maxY, y1, y2);
    }
  }

  // Padding
  const padding = 50;
  
  // If no valid layers found
  if (minX === Infinity) {
    console.warn("No layers found or all layers are invalid");
    return;
  }

  const rawWidth = maxX - minX;
  const rawHeight = maxY - minY;

  // Safety check for empty or invalid boards
  if (!isFinite(rawWidth) || !isFinite(rawHeight)) {
    console.error("Invalid board bounds", { minX, minY, maxX, maxY, rawWidth, rawHeight });
    return;
  }

  const width = Math.max(50, rawWidth + padding * 2);
  const height = Math.max(50, rawHeight + padding * 2);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (!ctx) return;

  // Background
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, width, height);

  ctx.translate(-minX + padding, -minY + padding);

  for (const id of layerIds) {
    const layer = layers.get(id);
    if (layer) {
      await drawLayerToCanvas(ctx, layer);
    }
  }

  try {
    canvas.toBlob((blob) => {
      if (!blob) {
        console.error("Failed to generate blob from canvas");
        return;
      }
      const url = URL.createObjectURL(blob);
      const downloadLink = document.createElement("a");
      downloadLink.href = url;
      downloadLink.download = `${fileName}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(url);
    }, "image/png");
  } catch (err) {
    console.error("Failed to export PNG", err);
  }
};
