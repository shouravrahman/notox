"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu, Download, Share, ShieldCheck, Loader2, LayoutGrid, Map as MapIcon, Layers, Settings } from "lucide-react";
import { toast } from "sonner";

import { useQuery, useMutation as useConvexMutation } from "convex/react";
import { Poppins } from "next/font/google";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { Hint } from "@/components/hint";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { BsCloudCheck } from "react-icons/bs";
import { Id } from "@/convex/_generated/dataModel";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { exportToPng, exportToSvg } from "@/lib/canvas-export";
import { Publish } from "@/app/(main)/_components/publish";
import { Title } from "@/app/(main)/_components/title";
import { Menu as GlobalMenu } from "@/app/(main)/_components/menu";
import { useOrigin } from "@/hooks/use-origin";
import { useAdmin } from "@/hooks/use-admin";
import { useCallback } from "react";
import { updateSystemTemplateFromDraft } from "@/convex/admin";
import { CanvasSettings, GridType } from "@/types/canvas";
interface InfoProps {
  documentId: string;
  layers?: Record<string, any>;
  layerIds?: string[];
  onRepair?: () => void;
  showMinimap?: boolean;
  onToggleMinimap?: () => void;
  showLayers?: boolean;
  onToggleLayers?: () => void;
  canvasSettings: CanvasSettings;
  setCanvasSettings: (settings: CanvasSettings | ((prev: CanvasSettings) => CanvasSettings)) => void;
};

const font = Poppins({
  subsets: ["latin"],
  weight: ["600"],
});

const TabSeparator = () => {
  return (
    <div className="text-muted-foreground/30 px-1.5">
      |
    </div>
  );
};
export const Info = ({
  documentId,
  layers = {},
  layerIds = [],
  onRepair,
  showMinimap,
  onToggleMinimap,
  showLayers,
  onToggleLayers,
  canvasSettings,
  setCanvasSettings,
}: InfoProps) => {
  const router = useRouter();
  const { isAdmin } = useAdmin();
  const origin = useOrigin();

  const data = useQuery(api.documents.getById, {
    documentId: documentId as Id<"documents">,
  });
  
  const updateDraft = useConvexMutation(api.admin.updateSystemTemplateFromDraft);
  const promote = useConvexMutation(api.admin.promoteWhiteboardTemplate);

  const isDraftTemplate = !!(data as any)?.templateDraftId;

  const onUpdateSettings = useCallback((updates: Partial<CanvasSettings>) => {
    setCanvasSettings((prev: CanvasSettings) => ({ ...prev, ...updates }));
  }, [setCanvasSettings]);

  const bgColors = [
    { name: "Pure", value: "#ffffff" },
    { name: "Frost", value: "#f9fafb" },
    { name: "Sage", value: "#f1f8f6" },
    { name: "Mist", value: "#f1f5f9" },
    { name: "Cream", value: "#fffbeb" },
    { name: "Dusk", value: "#1e1e1e" },
  ];

  const onPromoteToGlobalTemplate = useCallback(() => {
    if (isDraftTemplate) {
      const promise = updateDraft({ 
        documentId: data!._id,
        layersJson: JSON.stringify({ layers, layerIds, canvasSettings })
      }).then(() => router.push("/admin"));

      toast.promise(promise, {
        loading: "Updating global template...",
        success: "Template updated!",
        error: "Failed to update."
      });
    } else {
      const promise = promote({ 
        title: data?.title || "Board Template",
        layersJson: JSON.stringify({ layers, layerIds, canvasSettings })
      });

      toast.promise(promise, {
        loading: "Saving as global template...",
        success: "Published to the admin Template Gallery!",
        error: "Failed to promote template."
      });
    }
  }, [data?._id, data?.title, layers, layerIds, isDraftTemplate, router, updateDraft, promote, canvasSettings]);

  if (!data) return <InfoSkeleton />;

  return (
    <div className="absolute top-2 left-2 bg-background dark:bg-[#1f1f1f] rounded-md px-1.5 h-12 flex items-center shadow-md border">
      <Hint label="Go to documents" side="bottom" sideOffset={10}>
        <Button asChild variant="board" className="px-2">
          <Link href="/documents">
            <Image
              src="/logo.svg"
              alt="NotoX logo"
              height={32}
              width={32}
              className="dark:hidden"
            />
            <Image
              src="/logo-dark.svg"
              alt="NotoX logo"
              height={32}
              width={32}
              className="hidden dark:block"
            />
            <span className={cn(
              "font-semibold text-xl ml-2 text-foreground hidden md:block",
              font.className,
            )}>
              NotoX
            </span>
          </Link>
        </Button>
      </Hint>
      <TabSeparator />
      <Title initialData={data} />
      <TabSeparator />
      
      <div className="flex items-center gap-x-2">
        <Hint label="Saved to cloud" side="bottom" sideOffset={10}>
          <div className="text-muted-foreground ml-2">
            <BsCloudCheck className="h-4 w-4" />
          </div>
        </Hint>

        <Popover>
          <Hint label="Board Settings" side="bottom" sideOffset={10}>
            <PopoverTrigger asChild>
              <Button variant="board" size="icon" className="h-8 w-8">
                <Settings className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
          </Hint>
          <PopoverContent side="bottom" align="start" className="w-64 p-4 rounded-xl shadow-xl border-2">
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest mb-3">Background Color</p>
                <div className="grid grid-cols-6 gap-2">
                  {bgColors.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => onUpdateSettings({ background: color.value })}
                      className={cn(
                        "h-6 w-6 rounded-md border transition-all hover:scale-110",
                        canvasSettings.background === color.value ? "ring-2 ring-primary ring-offset-1" : "border-muted"
                      )}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
              
              <div className="pt-2 border-t">
                <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest mb-3">Canvas Pattern</p>
                <div className="flex items-center gap-x-2">
                  <Button 
                    variant={canvasSettings.gridType === GridType.None ? "boardActive" : "board"}
                    size="sm"
                    className="flex-1 text-[11px] h-8"
                    onClick={() => onUpdateSettings({ gridType: GridType.None })}
                  >
                    None
                  </Button>
                  <Button 
                    variant={canvasSettings.gridType === GridType.Dots ? "boardActive" : "board"}
                    size="sm"
                    className="flex-1 text-[11px] h-8"
                    onClick={() => onUpdateSettings({ gridType: GridType.Dots })}
                  >
                    Dots
                  </Button>
                  <Button 
                    variant={canvasSettings.gridType === GridType.Grid ? "boardActive" : "board"}
                    size="sm"
                    className="flex-1 text-[11px] h-8"
                    onClick={() => onUpdateSettings({ gridType: GridType.Grid })}
                  >
                    Squares
                  </Button>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex items-center gap-x-1.5 ml-4">
        <Hint label={showLayers ? "Hide layers" : "Show layers"} side="bottom" sideOffset={10}>
          <Button 
            onClick={onToggleLayers}
            variant={showLayers ? "boardActive" : "board"} 
            size="icon"
          >
            <Layers className="h-4 w-4" />
          </Button>
        </Hint>
        <Hint label={showMinimap ? "Hide minimap" : "Show minimap"} side="bottom" sideOffset={10}>
          <Button 
            onClick={onToggleMinimap}
            variant={showMinimap ? "boardActive" : "board"} 
            size="icon"
          >
            <MapIcon className="h-4 w-4" />
          </Button>
        </Hint>
      </div>
      <div className="flex items-center gap-x-2 ml-2">
        <Publish initialData={data} />
        <GlobalMenu documentId={data._id} />
        <Hint label="Export as PNG" side="bottom" sideOffset={10}>
          <Button 
            size="icon" 
            variant="board"
            onClick={() => {
              const layersMap = new Map();
              for (const id of layerIds) {
                const layer = layers[id];
                if (layer) layersMap.set(id, layer);
              }

              exportToPng(layersMap, layerIds, data.title || "board");
            }}
          >
            <Download />
          </Button>
        </Hint>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon" variant="board">
              <Menu />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="bottom" align="start" sideOffset={10}>
            {isAdmin && (
              <DropdownMenuItem 
                onClick={onPromoteToGlobalTemplate}
                className="cursor-pointer text-primary"
              >
                <ShieldCheck className="h-4 w-4 mr-2" />
                {isDraftTemplate ? "Update Global Template" : "Save as Global Template"}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem 
              onClick={() => {
                const svg = document.getElementById("canvas-svg") as unknown as SVGSVGElement;
                if (svg) exportToSvg(svg, data.title || "board");
              }}
              className="cursor-pointer"
            >
              <Download className="h-4 w-4 mr-2" />
              Export as SVG
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => {
                if (onRepair) {
                  onRepair();
                  toast.success("Board repaired! Corrupted elements reset to 0,0.");
                }
              }}
              className="cursor-pointer text-amber-600 dark:text-amber-400"
            >
              <ShieldCheck className="h-4 w-4 mr-2" />
              Repair Board (Fix NaN)
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

export const InfoSkeleton = () => {
  return (
    <div 
      className="absolute top-2 left-2 bg-background dark:bg-[#1f1f1f] rounded-md px-1.5 h-12 flex items-center shadow-md w-[300px] border"
    />
  );
};
