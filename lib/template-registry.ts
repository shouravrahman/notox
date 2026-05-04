import { FileText, LayoutDashboard, Palette } from "lucide-react";
import React from "react";

export interface TemplateTypeConfig {
  type: string;
  label: string;
  defaultContent: () => string;
  icon: React.ElementType | string;
}

export const TEMPLATE_TYPE_CONFIGS: Record<string, TemplateTypeConfig> = {
  notion: {
    type: "notion",
    label: "Notion Document",
    icon: FileText,
    defaultContent: () => JSON.stringify([{ type: "paragraph", content: "" }]),
  },
  canvas: {
    type: "canvas",
    label: "Canvas Design",
    icon: Palette,
    defaultContent: () => JSON.stringify({ version: "5.3.0", objects: [] }),
  },
  board: {
    type: "board",
    label: "Whiteboard",
    icon: LayoutDashboard,
    defaultContent: () => JSON.stringify({ layers: {}, layerIds: [] }),
  },
};
