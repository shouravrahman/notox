"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { Wand2, Image, Check, Sparkles, ImagePlus, X, Settings, Layout, FileText, Loader } from "lucide-react";

import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
// Removed the hardcoded Layouts, Sizes, and Palettes as requested.

// Removed hardcoded Board and Notion presets as they satisfy the 'stupid' criteria.
// Canva sizes and palettes now come exclusively from Convex DB.

// ─── Layer helpers ────────────────────────────────────────────────────────────
const makeId = () => Math.random().toString(36).slice(2, 8);

const mkRect = (x: number, y: number, w: number, h: number, fill: string, extra?: any) => {
  const id = makeId();
  return {
    id,
    layer: { type: 1, x, y, width: w, height: h, fill: hexToRgb(fill), ...(extra ?? {}) },
  };
};

const mkNote = (x: number, y: number, text: string, fill: string) => {
  const id = makeId();
  return {
    id,
    layer: { type: 4, x, y, width: 160, height: 120, fill: hexToRgb(fill), value: text },
  };
};

const mkText = (x: number, y: number, w: number, h: number, text: string) => {
  const id = makeId();
  return {
    id,
    layer: { type: 5, x, y, width: w, height: h, fill: { r: 29, g: 29, b: 29 }, value: text },
  };
};

function hexToRgb(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}

// Removed generateBoardJson as it is no longer used.

// ─── Canvas JSON generation ────────────────────────────────────────────────────
function generateCanvasJson(
  w: number,
  h: number,
  palette: any
): string {
  const cx = w / 2;
  const cy = h / 2;

  const bgRect = {
    type: "rect",
    version: "7.3.1",
    originX: "center", originY: "center",
    left: cx, top: cy,
    width: w, height: h,
    fill: palette?.bg ?? "#ffffff",
    name: "clip",
    selectable: false, hasControls: false, evented: false,
  };

  const objects: any[] = [bgRect];

  objects.push({
    type: "textbox",
    version: "7.3.1",
    originX: "center", originY: "center",
    left: cx, top: cy - h * 0.05,
    width: w * 0.75,
    text: "Dynamic Headline",
    fontSize: Math.round(h * 0.07),
    fontWeight: "bold",
    textAlign: "center",
    fill: palette?.text ?? "#000000",
    fontFamily: "Arial",
  });
  
  objects.push({
    type: "textbox",
    version: "7.3.1",
    originX: "center", originY: "center",
    left: cx, top: cy + h * 0.1,
    width: w * 0.6,
    text: "Supporting subtitle generator",
    fontSize: Math.round(h * 0.03),
    textAlign: "center",
    fill: palette?.accent ?? "#0000ff",
    fontFamily: "Arial",
  });

  return JSON.stringify({ version: "7.3.1", objects });
}

// ─── Component ────────────────────────────────────────────────────────────────

interface Props {
  onClose: () => void;
  onComplete: () => void;
  initialType?: "canvas" | "board" | "notion";
}

export const TemplateGenerator = ({ onClose, onComplete, initialType }: Props) => {
  const createTemplate = useMutation((api as any).admin.createSystemTemplate);
  const dbSizes = useQuery((api as any).admin.getSystemSetting, { key: "canvas_sizes" }) as any[] | null;
  const dbPalettes = useQuery((api as any).admin.getSystemSetting, { key: "canvas_palettes" }) as any[] | null;
  const dbCategories = useQuery((api as any).admin.getSystemSetting, { key: "template_categories" }) as string[] | null;
  const categories = dbCategories ?? ["General", "Marketing", "Education", "Business", "Personal", "AI Generated"];
  
  const sizes = dbSizes ?? [];
  const palettes = dbPalettes ?? [];

  // shared
  const [genType, setGenType] = useState<"canvas" | "board" | "notion">(initialType || "canvas");
  const [isSaving, setIsSaving] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("General");
  
  // ai specific
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiImage, setAiImage] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setAiImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Canvas only options
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedPalette, setSelectedPalette] = useState("");

  const handleSave = async () => {
    setIsSaving(true);
    let content = "";
    let icon = "📄";
    let resolvedTitle = aiPrompt.slice(0, 30) || "AI Generated Design";

    try {
      if (genType === "canvas") {
        const activeSizeId = selectedSize || (sizes.length ? sizes[0].id : "");
        const activePaletteId = selectedPalette || (palettes.length ? palettes[0].id : "");
        
        if (!aiPrompt.trim()) {
           toast.error("Please describe your design for the AI.");
           return setIsSaving(false);
        }

        icon = "🎨";
        const response = await fetch("/api/generate-template", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: aiPrompt, image: aiImage, type: "canvas" }),
        });
        
        if (!response.ok) throw new Error(await response.text());
        const data = await response.json();
        content = data.json;
        
      } else if (genType === "board") {
        if (!aiPrompt.trim()) {
          toast.error("Describe the whiteboard layout (e.g. Kanban board for marketing).");
          return setIsSaving(false);
        }
        icon = "🗂️";
        const response = await fetch("/api/generate-template", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: aiPrompt, type: "board" }),
        });
        if (!response.ok) throw new Error(await response.text());
        const data = await response.json();
        content = data.json;

      } else if (genType === "notion") {
        if (!aiPrompt.trim()) {
          toast.error("Describe the document (e.g. Meeting notes for project X).");
          return setIsSaving(false);
        }
        icon = "📝";
        const response = await fetch("/api/generate-template", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: aiPrompt, type: "notion" }),
        });
        if (!response.ok) throw new Error(await response.text());
        const data = await response.json();
        content = data.json;
      }

      await createTemplate({
        title: resolvedTitle,
        type: genType,
        content,
        icon,
        category: selectedCategory || "AI Generated",
        isFeatured: false,
      });

      toast.success(`Template generated and saved!`);
      onComplete();
    } catch (err: any) {
      console.error(err);
      toast.error("AI Generation failed: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-background border-2 border-primary/20 rounded-2xl overflow-hidden shadow-2xl mb-8 animate-in zoom-in-95 duration-300">
      {/* Header */}
      <div className="bg-primary/5 px-8 py-6 border-b flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-xl">Admin Template Hub</h3>
            <p className="text-xs text-muted-foreground font-medium">Generate professional starting points for any editor type</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
           <X className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex">
        {/* Left Nav */}
        <div className="w-64 border-r bg-muted/30 p-4 space-y-2">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-3 mb-2">Editor Type</p>
          {[
            { id: "canvas", label: "Canva Design", icon: <Image className="h-4 w-4" /> },
            { id: "board", label: "Whiteboard (Miro)", icon: <Layout className="h-4 w-4" /> },
            { id: "notion", label: "Document (Notion)", icon: <FileText className="h-4 w-4" /> },
          ].map(t => (
            <button
              key={t.id}
              disabled={!!initialType && initialType !== t.id}
              onClick={() => setGenType(t.id as any)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all",
                genType === t.id
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:bg-muted opacity-60"
              )}
            >
              {t.icon} {t.label}
              {initialType === t.id && <Check className="ml-auto h-3 w-3" />}
            </button>
          ))}
        </div>

        {/* Right Content */}
        <div className="flex-1 p-8 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-bold">Describe Your Ideal Template</Label>
              <div className="flex items-center gap-2 text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full ring-1 ring-primary/20">
                <Wand2 className="h-3 w-3" />
                POWERED BY GEMINI 1.5 FLASH
              </div>
            </div>
            
            <div className="relative group">
              <textarea
                className="w-full h-40 rounded-2xl border-2 border-input bg-background/50 px-5 py-4 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent transition-all overflow-y-auto resize-none"
                placeholder={
                  genType === "canvas" ? "e.g. Minimalist Coffee Shop Instagram Post with cream background and dark green text..." :
                  genType === "board" ? "e.g. Marketing Strategy Sprint Board with columns for Ideation, Design, and Review..." :
                  "e.g. Professional Onboarding Checklist for new remote hires..."
                }
                value={aiPrompt}
                onChange={e => setAiPrompt(e.target.value)}
              />
              <div className="absolute bottom-4 right-4 opacity-30 group-focus-within:opacity-100 transition-opacity">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
            </div>

            {genType === "canvas" && (
              <div className="flex items-center gap-3 py-2">
                <Input id="ai-image-upload" type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                <Label htmlFor="ai-image-upload" className="flex items-center gap-2 px-4 py-2 border-2 border-dashed rounded-xl hover:bg-muted cursor-pointer transition-all text-sm font-medium group">
                  <ImagePlus className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                  <span>{aiImage ? "Substitute Image" : "Upload Reference Image"}</span>
                </Label>
                {aiImage && (
                  <div className="flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-xl border border-primary/30">
                    <div className="w-8 h-8 rounded shrink-0 overflow-hidden relative border border-primary/20">
                      <img src={aiImage} alt="Reference" className="w-full h-full object-cover" />
                    </div>
                    <button onClick={() => setAiImage(null)} className="p-1 hover:bg-black/10 rounded-full"><X className="h-3 w-3" /></button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Category Selector */}
          <div className="space-y-2">
            <Label className="text-sm font-bold">Template Category</Label>
            <select
              className="flex h-10 w-full rounded-xl border-2 border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition"
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="flex items-center justify-between pt-6 border-t">
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-medium">
               <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
               SYSTEM READY
            </div>
            <div className="flex items-center gap-3">
               <Button variant="ghost" onClick={onClose} disabled={isSaving}>Cancel</Button>
               <Button onClick={handleSave} disabled={isSaving || !aiPrompt.trim()} className="gap-2 px-8 h-12 rounded-xl text-md font-bold shadow-xl shadow-primary/20">
                 {isSaving ? (
                   <Loader className="h-4 w-4 animate-spin" />
                 ) : (
                   <Wand2 className="h-4 w-4" />
                 )}
                 {isSaving ? "Generating Design..." : "Generate Template"}
               </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
