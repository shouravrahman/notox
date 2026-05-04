"use client";

import { useEffect, useRef, useState } from "react";
import * as fabric from "fabric";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useEdgeStore } from "@/lib/edgestore";
import { Button } from "@/components/ui/button";
import { Loader, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface ThumbnailCapturerProps {
  templates: any[];
  type: "canvas" | "board" | "notion";
}

export const ThumbnailCapturer = ({ templates, type }: ThumbnailCapturerProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const updateTemplate = useMutation(api.admin.updateSystemTemplate);
  const { edgestore } = useEdgeStore();

  const captureCanvasThumbnail = async (template: any) => {
    if (!canvasRef.current) return null;

    return new Promise<string | null>((resolve) => {
      try {
        const json = JSON.parse(template.content);
        if (!canvasRef.current) return resolve(null);

        // Detect dimensions from the background/clip object if it exists
        // fallback to 1080x1080 if not found
        let width = 1080;
        let height = 1080;

        const backgroundObject = json.objects?.find((obj: any) => obj.name === "clip" || obj.type === "rect" && obj.width > 200);
        if (backgroundObject) {
          width = backgroundObject.width || 1080;
          height = backgroundObject.height || 1080;
        }
        
        const tempCanvas = new fabric.StaticCanvas(canvasRef.current, {
          width,
          height,
        });

        tempCanvas.loadFromJSON(json, () => {
          setTimeout(() => {
            try {
              tempCanvas.renderAll();
              const dataUrl = tempCanvas.toDataURL({
                format: "png",
                quality: 1.0,
                multiplier: 1.5, // Increased from 0.5 for much better sharpness
              });
              
              if (dataUrl.length < 1000) {
                 console.warn("Captured dataUrl seems too small, might be blank.");
              }

              tempCanvas.dispose();
              resolve(dataUrl);
            } catch (err) {
              console.error("Capture runtime failed:", err);
              tempCanvas.dispose();
              resolve(null);
            }
          }, 500);
        });
      } catch (e) {
        console.error("JSON Parse failed for template", template.title, e);
        resolve(null);
      }
    });
  };

  const syncPreviews = async (toProcess: any[]) => {
    if (isProcessing || toProcess.length === 0) return;
    setIsProcessing(true);
    setProgress(0);

    toast.loading(`Auto-syncing ${toProcess.length} design previews...`, { id: "sync-previews" });

    for (let i = 0; i < toProcess.length; i++) {
        const tpl = toProcess[i];
        const dataUrl = await captureCanvasThumbnail(tpl);
        
        if (dataUrl) {
            try {
                const res = await fetch(dataUrl);
                const blob = await res.blob();
                const file = new File([blob], `thumb-${tpl._id}.png`, { type: "image/png" });
                
                const uploadRes = await edgestore.publicFiles.upload({
                    file,
                    options: { replaceTargetUrl: tpl.thumbnailUrl || undefined }
                });

                await updateTemplate({
                    id: tpl._id,
                    thumbnailUrl: uploadRes.url
                });
            } catch (err) {
                console.error("Upload failed for", tpl.title, err);
            }
        }
        setProgress(Math.round(((i + 1) / toProcess.length) * 100));
    }

    toast.success("Design previews synchronized!", { id: "sync-previews" });
    setIsProcessing(false);
  };

  // Automated sync effect
  useEffect(() => {
    if (type === "canvas" && templates && !isProcessing) {
      const missing = templates.filter(t => t.type === "canvas" && (!t.thumbnailUrl || t.thumbnailUrl.includes("unsplash.com") || t.thumbnailUrl.includes("placeholder")));
      if (missing.length > 0) {
        syncPreviews(missing);
      }
    }
  }, [templates, type]);

  if (type !== "canvas") return null;

  return (
    <div className="flex items-center gap-4 bg-primary/5 p-3 rounded-xl border border-primary/20 mb-6 animate-in slide-in-from-top-2 duration-500">
      {/* 
        CRITICAL: Keep canvas in DOM but invisible. 
        'hidden' (display: none) can break getContext('2d') or result in 0x0 thumbnails in some browsers.
      */}
      <div className="fixed -top-[2000px] -left-[2000px] pointer-events-none opacity-0">
        <canvas ref={canvasRef} width={1200} height={1200} />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h4 className="text-sm font-bold text-primary">Live Preview Engine</h4>
          {isProcessing && <Loader className="h-3 w-3 animate-spin text-primary" />}
        </div>
        <p className="text-[11px] text-muted-foreground">
          {isProcessing 
            ? `Synchronizing design views (${progress}% complete)...` 
            : "All designs are visually synchronized with the editor."
          }
        </p>
      </div>
      <Button 
        variant="outline" 
        size="sm" 
        onClick={() => syncPreviews(templates.filter(t => t.type === "canvas"))}
        disabled={isProcessing}
        className="h-8 text-[11px] font-bold gap-2"
      >
        <RefreshCw className={`h-3 w-3 ${isProcessing ? "animate-spin" : ""}`} />
        Force Re-Sync
      </Button>
    </div>
  );
};
