"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { 
  FileIcon, 
  MoreVertical, 
  Share2, 
  Trash2, 
  ExternalLink,
  Presentation,
  FileText,
  Palette
} from "lucide-react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface DocumentCardProps {
  id: Id<"documents">;
  title: string;
  type: "text" | "board" | "canvas";
  createdAt: number;
  icon?: string;
}

export const DocumentCard = ({
  id,
  title,
  type,
  createdAt,
  icon
}: DocumentCardProps) => {
  const router = useRouter();
  const remove = useMutation(api.documents.remove);

  const onRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    const promise = remove({ id });

    toast.promise(promise, {
      loading: "Moving to trash...",
      success: "Note moved to trash!",
      error: "Failed to move to trash."
    });
  };

  const onClick = () => {
    router.push(`/documents/${id}`);
  };

  const itemTypeIcon = {
    "text": FileText,
    "board": Presentation,
    "canvas": Palette
  }[type] || FileIcon;

  const TypeIcon = itemTypeIcon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -5 }}
      onClick={onClick}
      className="group relative flex flex-col justify-between h-[280px] rounded-[2rem] border border-input/20 bg-background/50 hover:bg-background/80 backdrop-blur-md cursor-pointer transition-all duration-300 shadow-sm hover:shadow-2xl hover:shadow-primary/5 active:scale-[0.98] overflow-hidden"
    >
      {/* Preview Section */}
      <div className="relative flex-1 bg-secondary/30 overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
            {type === "board" ? (
                <div className="relative w-full h-full p-6">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10" />
                    <div className="relative w-full h-full rounded-2xl border border-input/20 bg-background/40 backdrop-blur-sm flex items-center justify-center flex-col gap-y-3">
                        <TypeIcon className="h-10 w-10 text-primary/40 group-hover:text-primary/60 transition-colors" />
                        <div className="space-y-1 text-center">
                           <div className="h-1.5 w-12 bg-primary/10 rounded-full mx-auto" />
                           <div className="h-1.5 w-8 bg-primary/5 rounded-full mx-auto" />
                        </div>
                    </div>
                </div>
            ) : (
                <TypeIcon className="h-12 w-12 text-muted-foreground/20 group-hover:text-primary/20 transition-colors" />
            )}
        </div>
        
        {/* Floating Actions */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-x-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-9 w-9 rounded-full bg-background/60 shadow-sm opacity-0 group-hover:opacity-100 backdrop-blur-md border border-input/20 transition-all hover:bg-background"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 bg-background/95 backdrop-blur-xl border-input/20 shadow-2xl">
                <DropdownMenuItem onClick={onClick} className="rounded-xl gap-x-2 py-2.5">
                  <ExternalLink className="h-4 w-4" />
                  Open {type === "board" ? "Whiteboard" : "Document"}
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-xl gap-x-2 py-2.5">
                  <Share2 className="h-4 w-4" />
                  Share Link
                </DropdownMenuItem>
                <DropdownMenuSeparator className="my-1 bg-input/10" />
                <DropdownMenuItem 
                  onClick={onRemove}
                  className="rounded-xl gap-x-2 py-2.5 text-destructive focus:text-destructive focus:bg-destructive/5"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
        </div>

        {/* Type Badge */}
        <div className="absolute bottom-4 left-4 z-20">
            <div className="px-3 py-1 rounded-full bg-background/60 backdrop-blur-md border border-input/20 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 shadow-sm flex items-center gap-x-1.5">
                <div className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    type === "board" ? "bg-amber-400" : type === "canvas" ? "bg-indigo-400" : "bg-emerald-400"
                )} />
                {type}
            </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="p-6 pt-5 bg-background space-y-2">
        <div className="flex items-center gap-x-2">
            {icon ? (
                <span className="text-xl shrink-0">{icon}</span>
            ) : null}
            <h3 className="font-bold text-lg leading-tight truncate group-hover:text-primary transition-colors">
              {title}
            </h3>
        </div>
        <div className="flex items-center gap-x-2 text-[11px] font-medium text-muted-foreground/40">
           <span>Edited {formatDistanceToNow(createdAt)} ago</span>
           <span>•</span>
           <div className="flex -space-x-2 overflow-hidden py-0.5">
              {[1, 2].map((i) => (
                <div key={i} className="inline-block h-5 w-5 rounded-full border-2 border-background bg-secondary/80 flex items-center justify-center text-[8px] font-bold">
                    U
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* Decorative Border Glow */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </motion.div>
  );
};
