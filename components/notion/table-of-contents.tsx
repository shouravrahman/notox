"use client";

import { useEffect, useState } from "react";
import { BlockNoteEditor } from "@blocknote/core";
import { cn } from "@/lib/utils";

interface TableOfContentsProps {
  editor: BlockNoteEditor | null;
};

export const TableOfContents = ({
  editor,
}: TableOfContentsProps) => {
  const [headings, setHeadings] = useState<any[]>([]);

  useEffect(() => {
    if (!editor) return;

    const updateHeadings = () => {
      const allBlocks = editor.document;
      const headingBlocks = allBlocks.filter((block: any) => 
        block.type === "heading"
      );
      setHeadings(headingBlocks);
    };

    updateHeadings();
    
    // Subscribe to content changes
    editor.onEditorContentChange(() => {
      updateHeadings();
    });
  }, [editor]);

  if (headings.length === 0) {
    return (
      <div className="hidden lg:block w-64 shrink-0 px-4 py-8">
        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
          Table of Contents
        </p>
        <p className="text-xs text-muted-foreground italic">
          No headers found
        </p>
      </div>
    );
  }

  const scrollToHeading = (id: string) => {
    const element = document.querySelector(`[data-id="${id}"]`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="hidden lg:block w-64 shrink-0 px-4 py-8 sticky top-0 h-fit">
      <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
        Table of Contents
      </p>
      <nav className="space-y-1">
        {headings.map((heading) => (
          <button
            key={heading.id}
            onClick={() => scrollToHeading(heading.id)}
            className={cn(
              "block text-sm text-muted-foreground hover:text-foreground hover:underline transition truncate w-full text-left",
              heading.props.level === 1 && "font-semibold",
              heading.props.level === 2 && "pl-4",
              heading.props.level === 3 && "pl-8 text-xs",
            )}
          >
            {heading.content?.[0]?.text || "Untitled"}
          </button>
        ))}
      </nav>
    </div>
  );
};
