"use client";

import { useState } from "react";
import { Search, ChevronDown, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

interface DiagramTemplatesSidebarProps {
  onSelect: (template: any) => void;
}

export const DiagramTemplatesSidebar = ({ onSelect }: DiagramTemplatesSidebarProps) => {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(true);

  const templates = useQuery(api.admin.getSystemTemplates, { type: "board", appType: "miro" } as any);

  const filtered = templates?.filter((t: any) =>
    t.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="w-72 border-r bg-background flex flex-col h-full">
      {/* Search */}
      <div className="px-4 pt-4 pb-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search templates"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 bg-muted/40 border-primary/20 focus-visible:ring-orange-500 rounded-lg h-10 text-sm"
          />
        </div>
      </div>

      <ScrollArea className="flex-1 px-3">
        {/* Category header */}
        <button
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center justify-between w-full px-2 py-2 mb-2 rounded-lg hover:bg-muted transition text-left"
        >
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Diagram Templates
          </span>
          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          )}
        </button>

        {expanded && (
          <div className="grid grid-cols-2 gap-3 pb-8">
            {(filtered || []).map((tmpl: any) => (
              <button
                key={tmpl._id}
                onClick={() => onSelect(tmpl)}
                className="flex flex-col gap-y-1.5 group"
              >
                {/* Thumbnail */}
                <div
                  className={cn(
                    "w-full aspect-[4/3] rounded-xl border border-border/60 overflow-hidden transition-all duration-200 bg-muted/20 flex items-center justify-center",
                    "group-hover:border-orange-400/60 group-hover:shadow-md group-hover:scale-[1.02]"
                  )}
                >
                  {tmpl.thumbnailUrl ? (
                    <img src={tmpl.thumbnailUrl} alt={tmpl.title} className="w-full h-full object-cover" />
                  ) : (
                    <svg viewBox="0 0 120 90" className="w-full h-full p-2 opacity-40">
                      <rect x="10" y="10" width="30" height="20" rx="3" fill="currentColor" />
                      <line x1="40" y1="20" x2="55" y2="20" stroke="currentColor" strokeWidth="1.5" />
                      <rect x="55" y="10" width="30" height="20" rx="3" fill="currentColor" fillOpacity="0.5" />
                    </svg>
                  )}
                </div>
                <span className="text-[11px] font-medium text-muted-foreground group-hover:text-primary transition leading-tight text-left px-0.5">
                  {tmpl.title}
                </span>
              </button>
            ))}
            {filtered?.length === 0 && (
              <p className="col-span-2 text-center text-xs text-muted-foreground py-8">
                No templates match your search.
              </p>
            )}
          </div>
        )}
      </ScrollArea>
    </div>
  );
};
