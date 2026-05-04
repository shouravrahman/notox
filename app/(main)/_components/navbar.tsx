"use client";

import { useQuery } from "convex/react";
import { useParams } from "next/navigation";
import { MenuIcon, Printer, Share } from "lucide-react";
import { toast } from "sonner";
import { BlockNoteEditor } from "@blocknote/core";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Title } from "./title";
import { Banner } from "./banner";
import { Menu } from "./menu";
import { Publish } from "./publish";
import { ModeToggle } from "@/components/mode-toggle";
import { useOrigin } from "@/hooks/use-origin";
import { Button } from "@/components/ui/button";

interface NavbarProps {
  isCollapsed: boolean;
  onResetWidth: () => void;
};

export const Navbar = ({
  isCollapsed,
  onResetWidth
}: NavbarProps) => {
  const params = useParams();
  const origin = useOrigin();

  const document = useQuery(api.documents.getById, {
    documentId: params.documentId as Id<"documents">,
  });

  if (document === undefined) {
    return (
      <nav className="bg-background dark:bg-background px-3 py-2 w-full flex items-center justify-between">
        <Title.Skeleton />
        <div className="flex items-center gap-x-2">
          <Menu.Skeleton />
        </div>
      </nav>
    )
  }

  if (document === null || document.type === "board" || document.isBoard || document.type === "canvas") {
    return null;
  }

  const exportToDocs = async (format: "md" | "html") => {
    if (!document?.content) return;
    try {
      const parsed = JSON.parse(document.content);
      const tempEditor = BlockNoteEditor.create();
      let output = "";
      if (format === "md") {
        output = await tempEditor.blocksToMarkdownLossy(parsed);
      } else {
        output = await tempEditor.blocksToHTMLLossy(parsed);
      }
      const blob = new Blob([output], { type: format === "md" ? "text/markdown" : "text/html" });
      const url = URL.createObjectURL(blob);
      const a = window.document.createElement("a");
      a.href = url;
      a.download = `${document.title}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported smoothly to ${format.toUpperCase()}!`);
    } catch (e) {
      toast.error("Failed to export.");
    }
  };

  return (
    <>
      <nav className="bg-background dark:bg-background px-3 py-2 w-full flex items-center gap-x-4 print:hidden">
        {isCollapsed && (
          <MenuIcon
            role="button"
            aria-label="Open sidebar drawer"
            onClick={onResetWidth}
            className="h-6 w-6 shrink-0 text-muted-foreground"
          />
        )}
        <div className="flex items-center justify-between w-full overflow-hidden">
          <Title initialData={document} />
          <div className="flex items-center justify-end overflow-x-auto gap-x-2 shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="ghost" title="Export format options" aria-label="Export document menus">
                  <Printer className="h-4 w-4 shrink-0 sm:mr-2" aria-hidden="true" />
                  <span className="hidden sm:inline">Export</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => window.print()}>
                  Export to PDF (Print)
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => exportToDocs("md")}>
                  Export to Markdown (.md)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportToDocs("html")}>
                  Export to HTML
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {document.isPublished && (
              <Button size="sm" variant="ghost" aria-label="Share document link" onClick={() => {
                navigator.clipboard.writeText(`${origin}/preview/${document._id}`);
                toast.success("Link copied to clipboard!");
              }}>
                <Share className="h-4 w-4 shrink-0 sm:mr-2" aria-hidden="true" />
                <span className="hidden sm:inline">Share</span>
              </Button>
            )}
            <Publish initialData={document} />
            <Menu documentId={document._id} />
            <ModeToggle />
          </div>
        </div>
      </nav>
      {document.isArchived && (
        <Banner documentId={document._id} />
      )}
    </>
  )
}