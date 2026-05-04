"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { 
  Check,
  ChevronDown,
  Type
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect } from "react";

interface FontPickerProps {
  value?: string;
  onChange: (font: string) => void;
}

const SYSTEM_FONTS = [
  "Arial", "Verdana", "Helvetica", "Tahoma", "Times New Roman", "Georgia", "Courier New"
];

export const FontPicker = ({
  value = "Arial",
  onChange,
}: FontPickerProps) => {
  const adminFonts = useQuery((api as any).admin.getSystemSetting, { key: "custom_fonts" }) as string[] | null;
  const allFonts = adminFonts ?? [];

  useEffect(() => {
    if (allFonts.length === 0) return;

    // Load full Google Fonts for previews
    const googleFonts = allFonts.filter(f => !SYSTEM_FONTS.includes(f));
    const linkId = "whiteboard-font-previews";

    const existing = document.getElementById(linkId);
    if (existing) existing.remove();

    if (googleFonts.length === 0) return;

    const link = document.createElement("link");
    link.id = linkId;
    link.rel = "stylesheet";
    const families = googleFonts.map(f => `family=${f.replace(/ /g, "+")}:wght@400;700`).join("&");
    link.href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
    document.head.appendChild(link);
  }, [JSON.stringify(allFonts)]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="board"
          className="h-9 px-3 w-[140px] justify-between font-normal"
        >
          <div className="flex items-center gap-x-2 truncate">
            <Type className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="truncate text-xs font-bold" style={{ fontFamily: value }}>
              {value}
            </span>
          </div>
          <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 ml-1" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[200px] p-1">
        <ScrollArea className="h-[300px]">
          {allFonts.map((font) => (
            <DropdownMenuItem
              key={font}
              className={cn(
                "flex items-center justify-between px-2 py-2 cursor-pointer rounded-md transition hover:bg-primary/5 group",
                value === font && "bg-primary/10"
              )}
              onClick={() => onChange(font)}
            >
              <span className="text-sm font-medium" style={{ fontFamily: font }}>
                {font}
              </span>
              {value === font && (
                <Check className="h-4 w-4 text-primary" />
              )}
            </DropdownMenuItem>
          ))}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
