"use client";

import { useState } from "react";
import { CiFileOn } from "react-icons/ci";
import { BsCloudCheck, BsCloudSlash } from "react-icons/bs";
import { 
  ChevronDown, 
  Download, 
  Loader, 
  MousePointerClick, 
  Redo2, 
  Undo2,
  ShieldCheck,
  LayoutTemplate,
} from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { toast } from "sonner";

import { ActiveTool, Editor } from "./types";
import { Logo } from "./logo";
import { Title } from "@/app/(main)/_components/title";
import { Publish } from "@/app/(main)/_components/publish";
import { Menu } from "@/app/(main)/_components/menu";
import { Doc } from "@/convex/_generated/dataModel";
import { api } from "@/convex/_generated/api";
import { useAdmin } from "@/hooks/use-admin";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { Hint } from "@/components/hint";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface NavbarProps {
  initialData: Doc<"documents">;
  editor: Editor | undefined;
  activeTool: ActiveTool;
  onChangeActiveTool: (tool: ActiveTool) => void;
  isPending?: boolean;
  isError?: boolean;
};

export const Navbar = ({
  initialData,
  editor,
  activeTool,
  onChangeActiveTool,
  isPending,
  isError,
}: NavbarProps) => {
  const { isAdmin } = useAdmin();
  const promoteTemplate = useMutation((api as any).admin.promoteDocumentToTemplate);
  const updateSystemTemplateFromDraft = useMutation((api as any).admin.updateSystemTemplateFromDraft);
  const router = useRouter();

  const isDraftTemplate = !!(initialData as any).templateDraftId;

  const onHandleTemplateUpload = () => {
    if (isDraftTemplate) {
      const promise = updateSystemTemplateFromDraft({ documentId: initialData._id })
        .then(() => router.push("/admin"));
      toast.promise(promise, { loading: "Publishing template...", success: "Global Template updated!", error: "Failed to publish." });
    } else {
      const promise = promoteTemplate({ documentId: initialData._id });
      toast.promise(promise, {
        loading: "Saving canvas as global template...",
        success: "Published to the global Template Gallery!",
        error: "Could not save. Make sure the document has been saved first."
      });
    }
  };

  return (
    <nav className="w-full flex items-center p-4 h-[68px] gap-x-4 border-b lg:pl-[34px]">
      <Logo />
      <Title initialData={initialData} />
      <div className="flex items-center gap-x-1 h-full ml-4">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="ghost">
              File
              <ChevronDown className="size-4 ml-2" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-60">
            <DropdownMenuItem
              onClick={() => {}}
              className="flex items-center gap-x-2"
            >
              <CiFileOn className="size-8" />
              <div>
                <p>Open</p>
                <p className="text-xs text-muted-foreground">
                  Open a JSON file (Coming Soon)
                </p>
              </div>
            </DropdownMenuItem>
            {isAdmin && (
              <DropdownMenuItem
                onClick={onHandleTemplateUpload}
                className="flex items-center gap-x-2 text-primary"
              >
                <ShieldCheck className="size-5" />
                <div>
                  <p>{isDraftTemplate ? "Update Global Template" : "Save as Global Template"}</p>
                  <p className="text-xs text-muted-foreground">
                    {isDraftTemplate ? "Publish changes to gallery" : "Publish to admin Template Gallery"}
                  </p>
                </div>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        <Separator orientation="vertical" className="mx-2" />
        <Hint label="Select" side="bottom" sideOffset={10}>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onChangeActiveTool("select")}
            className={cn(activeTool === "select" && "bg-accent")}
          >
            <MousePointerClick className="size-4" />
          </Button>
        </Hint>
        <Hint label="Undo" side="bottom" sideOffset={10}>
          <Button
            disabled={!editor?.canUndo()}
            variant="ghost"
            size="icon"
            onClick={() => editor?.onUndo()}
          >
            <Undo2 className="size-4" />
          </Button>
        </Hint>
        <Hint label="Redo" side="bottom" sideOffset={10}>
          <Button
            disabled={!editor?.canRedo()}
            variant="ghost"
            size="icon"
            onClick={() => editor?.onRedo()}
          >
            <Redo2 className="size-4" />
          </Button>
        </Hint>
        <Separator orientation="vertical" className="mx-2" />
        {isPending && ( 
          <div className="flex items-center gap-x-2">
            <Loader className="size-4 animate-spin text-muted-foreground" />
            <div className="text-xs text-muted-foreground">
              Saving...
            </div>
          </div>
        )}
        {!isPending && isError && ( 
          <div className="flex items-center gap-x-2">
            <BsCloudSlash className="size-[20px] text-muted-foreground" />
            <div className="text-xs text-muted-foreground">
              Failed to save
            </div>
          </div>
        )}
        {!isPending && !isError && ( 
          <div className="flex items-center gap-x-2">
            <BsCloudCheck className="size-[20px] text-muted-foreground" />
            <div className="text-xs text-muted-foreground">
              Saved
            </div>
          </div>
        )}
        <div className="ml-auto flex items-center gap-x-4">
          <Publish initialData={initialData} />
          <Menu documentId={initialData._id} />
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="ghost">
                Export
                <Download className="size-4 ml-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-60">
              <DropdownMenuItem
                className="flex items-center gap-x-2"
                onClick={() => editor?.saveJson()}
              >
                <CiFileOn className="size-8" />
                <div>
                  <p>JSON</p>
                  <p className="text-xs text-muted-foreground">
                    Save for later editing
                  </p>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem
                className="flex items-center gap-x-2"
                onClick={() => editor?.savePng()}
              >
                <CiFileOn className="size-8" />
                <div>
                  <p>PNG</p>
                  <p className="text-xs text-muted-foreground">
                    Best for sharing on the web
                  </p>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem
                className="flex items-center gap-x-2"
                onClick={() => editor?.saveJpg()}
              >
                <CiFileOn className="size-8" />
                <div>
                  <p>JPG</p>
                  <p className="text-xs text-muted-foreground">
                    Best for printing
                  </p>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem
                className="flex items-center gap-x-2"
                onClick={() => editor?.saveSvg()}
              >
                <CiFileOn className="size-8" />
                <div>
                  <p>SVG</p>
                  <p className="text-xs text-muted-foreground">
                    Best for editing in vector software
                  </p>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <UserButton afterSignOutUrl="/" />
        </div>
      </div>
    </nav>
  );
};
