"use client";

import { useState, useCallback, useEffect } from "react";
import { useTheme } from "next-themes";
import {
  BlockNoteEditor,
  PartialBlock,
} from "@blocknote/core";
import { useCreateBlockNote, SuggestionMenuController } from "@blocknote/react";
// @ts-ignore
import { BlockNoteView } from "@blocknote/ariakit";
import "@blocknote/ariakit/style.css";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { LayoutTemplate } from "lucide-react";

import { useEdgeStore } from "@/lib/edgestore";
import { useTemplateModal } from "@/hooks/use-template-modal";

interface EditorProps {
  onChange: (value: string) => void;
  initialContent?: string;
  editable?: boolean;
  onEditorReady?: (editor: BlockNoteEditor) => void;
};

const Editor = ({
  onChange,
  initialContent,
  editable,
  onEditorReady,
}: EditorProps) => {
  const { resolvedTheme } = useTheme();
  const { edgestore } = useEdgeStore();
  const templateModal = useTemplateModal();
  
  const documents = useQuery((api as any).documents.getSearch) || [];

  const handleUpload = async (file: File) => {
    const response = await edgestore.publicFiles.upload({ 
      file
    });

    return response.url;
  };

  const initialBlocks = initialContent 
    ? (JSON.parse(initialContent) as PartialBlock[]) 
    : undefined;

  const editor = useCreateBlockNote({
    initialContent: initialBlocks,
    uploadFile: handleUpload,
  });

  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isEmpty, setIsEmpty] = useState(!initialContent);

  const calculateWordCount = useCallback(async () => {
    if (editor) {
      const markdown = await editor.blocksToMarkdownLossy(editor.document);
      const text = markdown.replace(/[#*`_=-]/g, "").trim();
      const words = text ? text.split(/\s+/).length : 0;
      const chars = text.length;
      setWordCount(words);
      setCharCount(chars);
    }
  }, [editor]);

  useEffect(() => {
    if (editor && onEditorReady) {
      onEditorReady(editor);
    }
  }, [editor, onEditorReady]);

  const handleChange = () => {
    const content = JSON.stringify(editor.document, null, 2);
    onChange(content);
    
    // Debounce expensive word count
    const timeout = setTimeout(() => {
      calculateWordCount();
      const text = editor.document
        .map((b: any) => b.content?.map((c: any) => c.text || "").join("") ?? "")
        .join("").trim();
      setIsEmpty(text.length === 0);
    }, 500);

    return () => clearTimeout(timeout);
  };

  useEffect(() => {
    calculateWordCount();
  }, [calculateWordCount, initialContent]);

  return (
    <div className="relative pb-10">
      <BlockNoteView
        editor={editor}
        theme={resolvedTheme === "dark" ? "dark" : "light"}
        editable={editable}
        onChange={handleChange}
      >
        <SuggestionMenuController
          triggerCharacter={"@"}
          getItems={async (query: string) => {
            const filtered = documents.filter((d: any) => 
               d.title?.toLowerCase().includes(query.toLowerCase())
            );

            return [
              ...filtered.map((d: any) => ({
                id: d._id,
                title: d.title,
                subtext: "Link to document",
                onItemClick: () => {
                  editor.insertBlocks(
                    [{ content: `@${d.title} ` }],
                    editor.getTextCursorPosition().block,
                    "after"
                  );
                },
              })),
            ];
          }}
        />
      </BlockNoteView>

      {/* Blank-state template prompt */}
      {isEmpty && editable !== false && (
        <div className="absolute top-12 left-0 right-0 flex flex-col items-center gap-2 pointer-events-none">
          <button
            className="pointer-events-auto flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground/60 hover:text-primary hover:bg-primary/5 rounded-xl border border-dashed border-muted-foreground/20 hover:border-primary/30 transition-all group"
            onClick={templateModal.onOpen}
          >
            <LayoutTemplate className="h-4 w-4 opacity-60 group-hover:opacity-100 transition" />
            <span>Start from a template</span>
          </button>
        </div>
      )}

      <div className="absolute bottom-[-10px] right-4 text-xs text-muted-foreground flex items-center gap-2">
        <span>{wordCount} words</span>
        <span>•</span>
        <span>{charCount} characters</span>
        <span>•</span>
        <span>{Math.max(1, Math.ceil(wordCount / 200))} min read</span>
      </div>
    </div>
  );
}

export default Editor;
