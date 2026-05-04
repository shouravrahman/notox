"use client";

import { GitFork, LayoutTemplate } from "lucide-react";
import { cn } from "@/lib/utils";

interface DiagramEntryPickerProps {
  onClose: () => void;
  onPickShapes: () => void;
  onPickTemplate: () => void;
}

const OPTIONS = [
  {
    id: "shapes",
    label: "Add shapes",
    description: "Flowchart, symbols & icons",
    icon: GitFork,
    gradient: "from-orange-500/10 to-amber-500/10",
    iconColor: "text-orange-500",
    border: "hover:border-orange-400/50",
  },
  {
    id: "template",
    label: "Start with a template",
    description: "Pre-made layouts & diagrams",
    icon: LayoutTemplate,
    gradient: "from-violet-500/10 to-purple-500/10",
    iconColor: "text-violet-500",
    border: "hover:border-violet-400/50",
  },
] as const;

export const DiagramEntryPicker = ({
  onClose,
  onPickShapes,
  onPickTemplate,
}: DiagramEntryPickerProps) => {
  const handlers = { shapes: onPickShapes, template: onPickTemplate };

  return (
    /* Backdrop */
    <div
      className="absolute inset-0 z-[250] flex items-center justify-center bg-black/30 backdrop-blur-[2px] animate-in fade-in duration-150"
      onClick={onClose}
    >
      {/* Card */}
      <div
        className="bg-background rounded-3xl shadow-2xl border border-border/60 p-8 w-[500px] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center mb-8">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">
            Diagramming Workspace
          </p>
          <h2 className="text-2xl font-bold tracking-tight">How do you want to start?</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Drag and drop shapes or choose a quick-start option below.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={handlers[opt.id as keyof typeof handlers]}
              className={cn(
                "flex flex-col items-center gap-y-3 p-6 rounded-2xl border border-border/60 transition-all duration-200 group",
                "hover:shadow-lg hover:scale-[1.02]",
                opt.border
              )}
            >
              <div className={cn(
                "w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center transition-transform group-hover:scale-110 duration-200",
                opt.gradient
              )}>
                <opt.icon className={cn("h-7 w-7", opt.iconColor)} />
              </div>
              <div className="text-center">
                <p className="font-semibold text-sm leading-tight">{opt.label}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{opt.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
