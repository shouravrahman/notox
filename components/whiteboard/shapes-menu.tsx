"use client";

import { 
  Square, 
  Circle, 
  Minus, 
  ArrowRight, 
  ChevronRight, 
  GitFork, 
  Diamond, 
  Triangle as TriangleIcon,
  SeparatorHorizontal,
  MoveRight,
  CornerDownRight,
  LayoutGrid
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LayerType } from "@/types/canvas";

interface ShapesMenuProps {
  onSelect: (type: LayerType | "line" | "more" | "diagram" | "elbow" | "block_arrow" | "divider" | "rhombus" | "triangle") => void;
}

export const ShapesMenu = ({ onSelect }: ShapesMenuProps) => {
  const categories = [
    { id: "line", label: "Line", icon: Minus, shortcut: "L" },
    { id: LayerType.Arrow, label: "Arrow", icon: ArrowRight, shortcut: "A" },
    { id: "elbow", label: "Elbow arrow", icon: CornerDownRight },
    { id: "block_arrow", label: "Block arrow", icon: MoveRight },
    { separator: true },
    { id: LayerType.Rectangle, label: "Rectangle", icon: Square, shortcut: "R" },
    { id: LayerType.Ellipse, label: "Oval", icon: Circle, shortcut: "O" },
    { id: "rhombus", label: "Rhombus", icon: Diamond },
    { id: "triangle", label: "Triangle", icon: TriangleIcon },
    { separator: true },
    { id: "divider", label: "Divider", icon: SeparatorHorizontal },
    { id: "more", label: "More shapes", icon: LayoutGrid },
    { separator: true },
    { id: "diagram", label: "Diagram", icon: GitFork, color: "text-orange-500" },
  ];

  return (
    <div className="w-[220px] p-1.5 flex flex-col bg-background dark:bg-[#1f1f1f]">
      {categories.map((item, index) => {
        if (item.separator) {
          return <div key={index} className="h-[1px] bg-muted my-1 mx-2" />;
        }

        const Icon = item.icon!;
        return (
          <button
            key={item.id}
            onClick={() => onSelect(item.id as any)}
            className="flex items-center justify-between w-full px-3 py-2 rounded-lg hover:bg-primary/5 transition text-left group"
          >
            <div className="flex items-center gap-x-3">
              <Icon className={cn("h-4 w-4 text-muted-foreground group-hover:text-primary transition", item.color)} />
              <span className={cn("text-sm font-medium group-hover:text-primary transition", item.color)}>
                {item.label}
              </span>
            </div>
            {item.shortcut && (
              <span className="text-[10px] font-bold text-muted-foreground/50 tracking-tighter group-hover:text-primary/50">
                {item.shortcut}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
