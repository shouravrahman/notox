"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { AlertTriangle, Loader, Upload, Search } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { toast } from "sonner";

import { 
  ActiveTool, 
  Editor,
} from "./types";
import { ToolSidebarClose } from "./tool-sidebar-close";
import { ToolSidebarHeader } from "./tool-sidebar-header";

import { cn } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { useEdgeStore } from "@/lib/edgestore";

interface ImageSidebarProps {
  editor: Editor | undefined;
  activeTool: ActiveTool;
  onChangeActiveTool: (tool: ActiveTool) => void;
};

export const ImageSidebar = ({
  editor,
  activeTool,
  onChangeActiveTool,
}: ImageSidebarProps) => {
  const [value, setValue] = useState("");
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { edgestore } = useEdgeStore();
  
  const libraryAssetsRaw = useQuery((api as any).admin.getAssets) as any[];
  const libraryAssets = libraryAssetsRaw?.filter((asset) => 
    asset.category === "image" || asset.category === "photo"
  ) || [];

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const res = await edgestore.publicFiles.upload({
        file,
      });
      editor?.addImage(res.url);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      toast.error("Failed to upload image");
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    const fetchImages = async () => {
      try {
        setLoading(true);
        setError(false);
        const response = await fetch(`/api/unsplash?query=${value}`);
        
        if (!response.ok) {
          throw new Error("Failed to fetch");
        }

        const images = await response.json();
        setData(images);
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    const timeout = setTimeout(() => {
      fetchImages();
    }, 500);

    return () => clearTimeout(timeout);
  }, [value]);

  const onClose = () => {
    onChangeActiveTool("select");
  };

  return (
    <aside
      className={cn(
        "bg-background relative border-r z-[40] w-[360px] h-full flex flex-col",
        activeTool === "images" ? "visible" : "hidden",
      )}
    >
      <ToolSidebarHeader
        title="Images"
        description="Add images to your canvas"
      />
      <div className="p-4 space-y-4">
        <div className="relative">
          <Search className="size-4 absolute top-1/2 left-3 transform -translate-y-1/2 text-muted-foreground" />
          <Input 
            placeholder="Search images..."
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="pl-10"
          />
        </div>
        <input 
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={onUpload}
          className="hidden"
        />
        <Button
           variant="outline"
           className="w-full"
           disabled={isUploading}
           onClick={() => fileInputRef.current?.click()}
        >
          {isUploading ? (
            <Loader className="size-4 mr-2 animate-spin" />
          ) : (
            <Upload className="size-4 mr-2" />
          )}
          {isUploading ? "Uploading..." : "Upload Image"}
        </Button>
      </div>
      <ScrollArea>
        <div className="p-4">
          {loading && (
            <div className="flex items-center justify-center h-[200px]">
              <Loader className="size-8 animate-spin text-muted-foreground" />
            </div>
          )}
          {error && (
            <div className="flex flex-col items-center justify-center h-[200px] text-muted-foreground">
              <AlertTriangle className="size-8 mb-2" />
              <p className="text-sm">
                Failed to load images.
              </p>
              <p className="text-xs mt-1">
                Check your Unsplash API Key.
              </p>
            </div>
          )}
          <div className="space-y-6">
            {libraryAssets && libraryAssets.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Admin Library
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {libraryAssets.map((asset) => (
                    <button
                      key={asset._id}
                      onClick={() => editor?.addImage(asset.url)}
                      className="relative w-full h-[150px] group hover:opacity-75 transition bg-muted rounded-xl overflow-hidden border"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset.url}
                        alt={asset.name ?? "Library Image"}
                        className="object-cover w-full h-full"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {!loading && !error && (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Unsplash
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {data.map((image) => (
                    <button
                      key={image.id}
                      onClick={() => editor?.addImage(image.urls.regular)}
                      className="relative w-full h-[150px] group hover:opacity-75 transition bg-muted rounded-xl overflow-hidden border"
                    >
                      <Image
                        fill
                        src={image.urls.small}
                        alt={image.alt_description || "Image"}
                        className="object-cover"
                      />
                      <Link
                        href={image.links.html}
                        target="_blank"
                        className="opacity-0 group-hover:opacity-100 absolute bottom-0 left-0 w-full text-[10px] truncate text-white bg-black/50 p-1 text-left"
                      >
                        {image.user.name}
                      </Link>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          {!loading && !error && data.length === 0 && (
            <div className="flex items-center justify-center h-[200px] text-muted-foreground">
              <p className="text-sm">
                No images found.
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
      <ToolSidebarClose onClick={onClose} />
    </aside>
  );
};
