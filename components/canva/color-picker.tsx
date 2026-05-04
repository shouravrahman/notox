import { ChromePicker, CirclePicker } from "react-color";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

import { colors as DEFAULT_COLORS } from "./types";
import { rgbaObjectToString } from "./utils";

interface ColorPickerProps {
  value: string;
  onChange: (value: string) => void;
};

export const ColorPicker = ({
  value,
  onChange,
}: ColorPickerProps) => {
  const adminPalettes = useQuery((api as any).admin.getSystemSetting, { key: "canvas_palettes" }) as any[] | null;
  
  // Extract all colors from all admin palettes into one flat array for the CirclePicker
  const dynamicColors = adminPalettes?.flatMap(p => [p.bg, p.text, p.accent]).filter(Boolean) || [];
  
  // Combine with default colors, showing admin colors first
  const allColors = [
    ...dynamicColors,
    ...DEFAULT_COLORS.filter(c => !dynamicColors.includes(c))
  ].slice(0, 20); // Limit to top 20 for UI cleanliness

  return (
    <div className="w-full space-y-4">
      <ChromePicker
        color={value}
        onChange={(color) => {
          const formattedValue = rgbaObjectToString(color.rgb);
          onChange(formattedValue);
        }}
        className="border rounded-lg"
      />
      
      {adminPalettes && adminPalettes.length > 0 && (
        <div className="space-y-2">
           <p className="text-[10px] font-bold uppercase text-muted-foreground">Admin Palettes</p>
           <div className="flex flex-wrap gap-1">
             {adminPalettes.map(p => (
               <div key={p.id} className="flex border rounded-md overflow-hidden cursor-pointer" onClick={() => onChange(p.accent)}>
                  <div className="w-4 h-4" style={{ backgroundColor: p.bg }} title="Background" />
                  <div className="w-4 h-4" style={{ backgroundColor: p.text }} title="Text" />
                  <div className="w-4 h-4" style={{ backgroundColor: p.accent }} title="Accent" />
               </div>
             ))}
           </div>
        </div>
      )}

      <CirclePicker
        color={value}
        colors={allColors}
        onChangeComplete={(color) => {
          const formattedValue = rgbaObjectToString(color.rgb);
          onChange(formattedValue);
        }}
      />
    </div>
  );
};
