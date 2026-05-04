"use client";

import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { 
  MoreHorizontal, 
  Trash, 
  LayoutTemplate, 
  Type, 
  Expand, 
  Settings2,
  ShieldCheck,
  Printer,
} from "lucide-react";

import { Id } from "@/convex/_generated/dataModel";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdmin } from "@/hooks/use-admin";

interface MenuProps {
  documentId: Id<"documents">;
};

export const Menu = ({
  documentId
}: MenuProps) => {
  const router = useRouter();
  const { user } = useUser();
  const { isAdmin } = useAdmin();

  const archive = useMutation(api.documents.archive);
  const update = useMutation(api.documents.update);
  const saveTemplate = useMutation(api.templates.create);
  const promoteTemplate = useMutation((api as any).admin.promoteDocumentToTemplate);
  const document = useQuery(api.documents.getById, { documentId });

  const onArchive = () => {
    const promise = archive({ id: documentId })

    toast.promise(promise, {
      loading: "Moving to trash...",
      success: "Note moved to trash!",
      error: "Failed to archive note."
    });

    router.push("/documents");
  };

  const onSaveTemplate = () => {
    if (!document || !document.content) {
      toast.error("Document is empty!");
      return;
    }
    const promise = saveTemplate({
      title: document.title,
      icon: document.icon,
      content: document.content,
      type: document.type || "text"
    });

    toast.promise(promise, {
      loading: "Saving template...",
      success: "Saved to your custom templates!",
      error: "Failed to save."
    });
  };

  const onPromoteToGlobalTemplate = () => {
    const promise = promoteTemplate({ documentId });
    toast.promise(promise, {
      loading: "Saving as global template...",
      success: "Published to the global Template Gallery!",
      error: "Failed to promote template. Make sure the document has content."
    });
  };

  const onUpdate = (updates: any) => {
    update({
      id: documentId,
      ...updates
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="ghost">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        className="w-60" 
        align="end" 
        alignOffset={8} 
        forceMount
      >
        <DropdownMenuItem onClick={onSaveTemplate}>
          <LayoutTemplate className="h-4 w-4 mr-2" />
          Save as Template
        </DropdownMenuItem>
        {isAdmin && (
          <DropdownMenuItem onClick={onPromoteToGlobalTemplate} className="text-primary">
            <ShieldCheck className="h-4 w-4 mr-2" />
            Save as Global Template
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Page Settings
        </DropdownMenuLabel>
        <DropdownMenuCheckboxItem
          checked={document?.isFullWidth}
          onCheckedChange={(checked) => onUpdate({ isFullWidth: checked })}
        >
          <Expand className="h-4 w-4 mr-2" />
          Full Width
        </DropdownMenuCheckboxItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Type className="h-4 w-4 mr-2" />
            Font Family
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup 
              value={document?.fontFamily || "sans"} 
              onValueChange={(value) => onUpdate({ fontFamily: value })}
            >
              <DropdownMenuRadioItem value="sans">Sans-serif</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="serif">Serif</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="mono">Mono</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => window.print()}>
          <Printer className="h-4 w-4 mr-2" />
          Print / Export to PDF
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onArchive}>
          <Trash className="h-4 w-4 mr-2" />
          Delete
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <div className="text-xs text-muted-foreground p-2">
          Last edited by: {user?.fullName}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

Menu.Skeleton = function MenuSkeleton() {
  return (
    <Skeleton className="h-10 w-10" />
  )
}