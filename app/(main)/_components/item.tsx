"use client";

import { 
  ChevronDown, 
  ChevronRight, 
  LucideIcon,
  MoreHorizontal,
  Plus,
  Trash
} from "lucide-react";
import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useUser } from "@clerk/nextjs";
import { Copy, PlusSquare, Pencil } from "lucide-react";

import { Id } from "@/convex/_generated/dataModel";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/convex/_generated/api";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { useRef, useState } from "react";
import { Hint } from "@/components/hint";

interface ItemProps {
  id?: Id<"documents">;
  documentIcon?: string;
  active?: boolean;
  expanded?: boolean;
  isSearch?: boolean;
  level?: number;
  onExpand?: () => void;
  label: string;
  onClick?: () => void;
  icon: LucideIcon;
  lastEditedAt?: number;
  position?: number;
  parentDocumentId?: Id<"documents">;
  type?: "text" | "board" | "canvas";
  isCollapsed?: boolean;
};

export const Item = ({
  id,
  label,
  onClick,
  icon: Icon,
  active,
  documentIcon,
  isSearch,
  level = 0,
  onExpand,
  expanded,
  parentDocumentId,
  type,
  isCollapsed,
  lastEditedAt,
  position,
}: ItemProps) => {
  const { user } = useUser();
  const router = useRouter();
  const create = useMutation(api.documents.create);
  const reorder = useMutation(api.documents.reorder);
  const update = useMutation(api.documents.update);
  const archive = useMutation(api.documents.archive);
  const duplicate = useMutation(api.documents.duplicate);

  const onArchive = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    event.stopPropagation();
    if (!id) return;
    const promise = archive({ id })
      .then(() => router.push("/documents"))

    toast.promise(promise, {
      loading: "Moving to trash...",
      success: "Note moved to trash!",
      error: "Failed to archive note."
    });
  };

  const onCopy = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    event.stopPropagation();
    if (!id) return;
    
    // Copy the document URL
    const url = `${window.location.origin}/documents/${id}`;
    navigator.clipboard.writeText(url);
    toast.success("Link copied to clipboard!");
  };

  const onDuplicate = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    event.stopPropagation();
    if (!id) return;

    const promise = duplicate({ id })
      .then((documentId) => {
        router.push(`/documents/${documentId}`);
      });

    toast.promise(promise, {
      loading: "Duplicating note...",
      success: "Note duplicated!",
      error: "Failed to duplicate note."
    });
  };

  const handleExpand = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    event.stopPropagation();
    onExpand?.();
  };

  const onCreate = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    event.stopPropagation();
    if (!id) return;
    const promise = create({ title: "Untitled Sub-page", parentDocument: id })
      .then((documentId) => {
        if (!expanded) {
          onExpand?.();
        }
        router.push(`/documents/${documentId}`);
      });

    toast.promise(promise, {
      loading: "Creating a new note...",
      success: "New note created!",
      error: "Failed to create a new note."
    });
  };

  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(label);
  const inputRef = useRef<HTMLInputElement>(null);

  const onRename = (event: React.MouseEvent<HTMLSpanElement, MouseEvent>) => {
    event.stopPropagation();
    if (!id) return;
    setIsEditing(true);
    setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(0, inputRef.current.value.length);
    }, 0);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      onSave();
    } else if (event.key === "Escape") {
      setIsEditing(false);
      setValue(label);
    }
  };

  const onSave = () => {
    if (!id || !value.trim()) return;
    setIsEditing(false);
    
    const promise = update({ id, title: value })
      .finally(() => setIsEditing(false));

    toast.promise(promise, {
      loading: "Renaming...",
      success: "Note renamed!",
      error: "Failed to rename."
    });
  };

  const onDragStart = (event: React.DragEvent<HTMLDivElement>) => {
    if (!id) return;
    event.dataTransfer.setData("documentId", id);
  };

  const onDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const onDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const sourceId = event.dataTransfer.getData("documentId") as Id<"documents">;
    
    if (!id || !sourceId || sourceId === id) return;

    // Detect if drop is in top 25%, middle 50%, or bottom 25% for reordering
    const rect = event.currentTarget.getBoundingClientRect();
    const y = event.clientY - rect.top;
    
    let promise;
    if (y < rect.height * 0.25) {
      // Reorder Before
      promise = reorder({ 
        id: sourceId, 
        destinationParentDocument: parentDocumentId, 
        destinationPosition: (position || 0) 
      });
    } else if (y > rect.height * 0.75) {
      // Reorder After
      promise = reorder({ 
        id: sourceId, 
        destinationParentDocument: parentDocumentId, 
        destinationPosition: (position || 0) + 1 
      });
    } else {
      // Nest
      promise = update({ id: sourceId, parentDocument: id });
    }

    toast.promise(promise, {
      loading: "Moving note...",
      success: "Note moved!",
      error: "Failed to move note."
    });
  };

  const ChevronIcon = expanded ? ChevronDown : ChevronRight;

  return (
    <div
      onClick={onClick}
      onDoubleClick={onRename}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      draggable={!!id}
      role="button"
      style={{ 
        paddingLeft: level ? `${(level * 12) + 12}px` : "12px"
      }}
      className={cn(
        "group relative min-h-[32px] text-sm py-1.5 pr-3 w-full flex items-center text-muted-foreground/80 font-medium transition-all rounded-xl mx-1 w-[calc(100%-8px)]",
        active && "bg-primary/10 text-primary shadow-sm shadow-primary/5",
        !active && "hover:bg-primary/5 hover:text-muted-foreground",
        isCollapsed && "justify-center p-1.5 px-0 h-10 w-10 mx-auto"
      )}
    >
      {!!id && !isCollapsed && (
        <div
          role="button"
          className="h-full rounded-sm hover:bg-neutral-300 dark:hover:bg-neutral-600 mr-1"
          onClick={handleExpand}
        >
          <ChevronIcon
            className="h-4 w-4 shrink-0 text-muted-foreground/50"
          />
        </div>
      )}
      {documentIcon ? (
        <div className={cn("shrink-0 mr-2 text-[18px]", isCollapsed && "mr-0")}>
          {documentIcon}
        </div>
      ) : (
        <Icon 
          className={cn(
            "shrink-0 h-[18px] w-[18px] mr-2 text-muted-foreground/40 transition-colors group-hover:text-primary/60",
            active && "text-primary/80",
            isCollapsed && "mr-0 h-5 w-5"
          )}
        />
      )}
      {(!isCollapsed && !isEditing) && (
        <span className="truncate min-w-0" title={label}>
          {label}
        </span>
      )}
      {(!isCollapsed && isEditing) && (
        <input
          ref={inputRef}
          onClick={(e) => e.stopPropagation()}
          onBlur={onSave}
          onKeyDown={onKeyDown}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-full bg-transparent border-none outline-none focus:ring-0 w-full"
        />
      )}
      {isSearch && !isCollapsed && (
        <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
          <span className="text-xs">⌘</span>K
        </kbd>
      )}
      {!!id && !isCollapsed && (
        <div className="absolute right-1 top-1/2 -translate-y-1/2 hidden group-hover:flex items-center gap-x-0.5 bg-secondary/90 dark:bg-neutral-800/90 backdrop-blur-sm rounded-md px-1 py-0.5 shadow-sm">
          <Hint label="Rename" side="bottom" sideOffset={10}>
            <div
              role="button"
              onClick={onRename}
              className="h-full rounded-sm hover:bg-neutral-300 dark:hover:bg-neutral-600 p-1 transition"
            >
              <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          </Hint>
          <Hint label="Add a sub-page" side="bottom" sideOffset={10}>
            <div
              role="button"
              onClick={onCreate}
              className="h-full rounded-sm hover:bg-neutral-300 dark:hover:bg-neutral-600 p-1 transition"
            >
              <Plus className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          </Hint>
          <Hint label="Delete" side="bottom" sideOffset={10}>
            <div
              role="button"
              onClick={onArchive}
              className="h-full rounded-sm hover:bg-neutral-300 dark:hover:bg-neutral-600 p-1 transition"
            >
              <Trash className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          </Hint>
          <DropdownMenu>
            <DropdownMenuTrigger
              onClick={(e) => e.stopPropagation()}
              asChild
            >
              <div
                role="button"
                className="h-full rounded-sm hover:bg-neutral-300 dark:hover:bg-neutral-600 p-1 transition"
              >
                <MoreHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-60"
              align="start"
              side="right"
              forceMount
            >
              <DropdownMenuItem onClick={onCopy}>
                <Copy className="h-4 w-4 mr-2" />
                Copy link
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDuplicate}>
                <PlusSquare className="h-4 w-4 mr-2" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onArchive}>
                <Trash className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <div className="text-xs text-muted-foreground p-2">
                Last edited by: {user?.fullName}
                {lastEditedAt && (
                   <div className="mt-1 font-medium">
                     At: {new Date(lastEditedAt).toLocaleString()}
                   </div>
                )}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </div>
  );
};


Item.Skeleton = function ItemSkeleton({ level }: { level?: number }) {
  return (
    <div
      style={{
        paddingLeft: level ? `${(level * 12) + 25}px` : "12px"
      }}
      className="flex gap-x-2 py-[3px]"
    >
      <Skeleton className="h-4 w-4" />
      <Skeleton className="h-4 w-[30%]" />
    </div>
  )
}