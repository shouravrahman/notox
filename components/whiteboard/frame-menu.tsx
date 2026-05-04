"use client";

import { 
  Crop, 
  FileText, 
  RectangleHorizontal, 
  Square, 
  Smartphone, 
  Tablet, 
  Monitor,
  Presentation,
  GitFork,
  Gamepad2,
  Cpu
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FRAME_PRESETS } from "@/types/canvas";

interface FrameMenuProps {
  onSelect: (id: string) => void;
}

export const FrameMenu = ({ onSelect }: FrameMenuProps) => {
  const iconMap: Record<string, any> = {
    Crop,
    FileText,
    RectangleHorizontal,
    Square,
    Smartphone,
    Tablet,
    Monitor
  };

  const apps = [
    { id: "slides", label: "Slides", icon: Presentation, color: "text-red-500" },
    { id: "diagram", label: "Diagram", icon: GitFork, color: "text-orange-500" },
  ];

  return (
    <div className="w-[280px] p-4 flex flex-col bg-background dark:bg-[#1f1f1f] gap-y-6">
      {/* Grid of Presets */}
      <div className="grid grid-cols-3 gap-4">
        {FRAME_PRESETS.map((preset) => {
          const Icon = iconMap[preset.icon];
          return (
            <button
              key={preset.id}
              onClick={() => onSelect(preset.id)}
              className="flex flex-col items-center justify-center gap-y-2 p-2 rounded-xl hover:bg-primary/5 transition group"
            >
              <div className="p-2.5 rounded-lg bg-muted group-hover:bg-primary/10 transition border border-transparent group-hover:border-primary/20 shadow-sm">
                <Icon className={cn(
                   "h-5 w-5 text-muted-foreground group-hover:text-primary transition",
                   preset.id === "custom" && "rotate-45"
                )} />
              </div>
              <span className="text-[11px] font-bold text-muted-foreground group-hover:text-primary transition">
                {preset.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="h-[1px] bg-muted/60" />

      {/* Apps Section */}
      <div className="flex flex-col gap-y-1">
        {apps.map((app) => (
          <button
            key={app.id}
            onClick={() => onSelect(app.id)}
            className="flex items-center justify-between w-full px-3 py-2.5 rounded-xl hover:bg-primary/5 transition group text-left"
          >
            <div className="flex items-center gap-x-4">
              <div className={cn("p-2 rounded-lg bg-muted/50 group-hover:bg-white dark:group-hover:bg-black transition border border-transparent group-hover:border-muted-foreground/10", app.color)}>
                <app.icon className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold text-muted-foreground group-hover:text-foreground transition">
                {app.label}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
