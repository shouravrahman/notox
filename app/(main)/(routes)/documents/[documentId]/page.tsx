"use client";

import { useMutation, useQuery } from "convex/react";
import dynamic from "next/dynamic";
import { useMemo } from "react";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Toolbar } from "@/components/toolbar";
import { Cover } from "@/components/cover";
import { Skeleton } from "@/components/ui/skeleton";
import { Canvas } from "@/components/whiteboard/canvas";
import { Button } from "@/components/ui/button";
import { TableOfContents } from "@/components/notion/table-of-contents";
import { Comments } from "@/components/notion/comments";
import { BlockNoteEditor } from "@blocknote/core";
import { cn } from "@/lib/utils";
import { useState } from "react";


interface DocumentIdPageProps {
  params: {
    documentId: Id<"documents">;
  };
};

const DocumentSkeleton = () => (
  <div>
    <Cover.Skeleton />
    <div className="md:max-w-3xl lg:max-w-4xl mx-auto mt-10">
      <div className="space-y-4 pl-8 pt-4">
        <Skeleton className="h-14 w-[50%]" />
        <Skeleton className="h-4 w-[80%]" />
        <Skeleton className="h-4 w-[40%]" />
        <Skeleton className="h-4 w-[60%]" />
      </div>
    </div>
  </div>
);

const Editor = dynamic(() => import("@/components/editor"), { ssr: false });
const DocumentCanvas = dynamic(() => import("@/components/canva/editor"), { ssr: false }) as any;

const DocumentIdPage = ({
  params
}: DocumentIdPageProps) => {
  const [editor, setEditor] = useState<BlockNoteEditor | null>(null);

  const document = useQuery(api.documents.getById, {
    documentId: params.documentId
  });

  const update = useMutation(api.documents.update);

  const [isSaving, setIsSaving] = useState(false);

  const onChange = (content: string) => {
    setIsSaving(true);
    update({
      id: params.documentId,
      content
    }).finally(() => {
      setTimeout(() => setIsSaving(false), 1000);
    });
  };

  if (document === undefined) {
    return <DocumentSkeleton />;
  }

  if (document === null) {
    return <div>Not found</div>
  }

  if (document.type === "board" || document.isBoard) {
    return (
      <div className="h-full">
        <Canvas 
          documentId={params.documentId} 
          initialContent={document.content}
        />
      </div>
    );
  }

  if (document.type === "canvas") {
    return (
      <div className="h-full">
        <DocumentCanvas initialData={document} />
      </div>
    );
  }

  return ( 
    <div className={cn(
      "min-h-screen",
      document.fontFamily === "serif" ? "font-serif" : document.fontFamily === "mono" ? "font-mono" : "font-sans"
    )}>
      <Cover url={document.coverImage} />
      <div className="flex flex-col lg:flex-row h-full">
        <TableOfContents editor={editor} />
        <div className="flex-1 overflow-y-auto">
          <div className={cn(
            "pb-40",
            document.isFullWidth ? "max-w-full px-4 md:px-10" : "md:max-w-3xl lg:max-w-4xl mx-auto"
          )}>
            <Toolbar initialData={document} isSaving={isSaving} />
            <Editor
              onChange={onChange}
              initialContent={document.content}
              onEditorReady={(editor) => setEditor(editor)}
            />
          </div>
        </div>
        <Comments />
      </div>
    </div>
  );
}

export default DocumentIdPage;