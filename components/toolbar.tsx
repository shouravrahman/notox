"use client";

import { ElementRef, useRef, useState } from "react";
import { ImageIcon, Layout, Smile, X, Presentation, Loader } from "lucide-react";
import { BsCloudCheck } from "react-icons/bs";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import TextareaAutosize from "react-textarea-autosize";
import { useRouter } from "next/navigation";

import { useCoverImage } from "@/hooks/use-cover-image";
import { Doc } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";

import { IconPicker } from "./icon-picker";

interface ToolbarProps {
  initialData: Doc<"documents">;
  preview?: boolean;
  isSaving?: boolean;
};

export const Toolbar = ({
  initialData,
  preview,
  isSaving
}: ToolbarProps) => {
  const inputRef = useRef<ElementRef<"textarea">>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialData.title);

  const update = useMutation(api.documents.update);
  const removeIcon = useMutation(api.documents.removeIcon);
  const autoGenerateCanvas = useMutation(api.documents.autoGenerateCanvas);
  const updateSystemTemplateFromDraft = useMutation((api as any).admin.updateSystemTemplateFromDraft);
  const router = useRouter();

  const coverImage = useCoverImage();

  const enableInput = () => {
    if (preview) return;

    setIsEditing(true);
    setTimeout(() => {
      setValue(initialData.title);
      inputRef.current?.focus();
    }, 0);
  };

  const disableInput = () => setIsEditing(false);

  const onInput = (value: string) => {
    setValue(value);
    update({
      id: initialData._id,
      title: value || "Untitled"
    });
  };

  const onKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === "Enter") {
      event.preventDefault();
      disableInput();
    }
  };

  const onIconSelect = (icon: string) => {
    update({
      id: initialData._id,
      icon,
    });
  };

  const onRemoveIcon = () => {
    removeIcon({
      id: initialData._id
    })
  }

  return (
    <div className="pl-[54px] group relative">
      {!preview && isSaving !== undefined && (
        <div className="absolute right-0 top-6 flex items-center gap-x-2 text-xs text-muted-foreground">
          {isSaving ? (
            <>
              <Loader className="size-4 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <BsCloudCheck className="size-4" />
              <span>Saved</span>
            </>
          )}
          {!(initialData as any).isArchived && (initialData as any).templateDraftId && (
            <Button
              onClick={() => {
                const promise = updateSystemTemplateFromDraft({ documentId: initialData._id })
                  .then(() => router.push("/admin"));
                toast.promise(promise, { loading: "Publishing template...", success: "Global Template updated!", error: "Failed to publish." });
              }}
              size="sm"
              className="ml-4 h-7 text-xs bg-primary text-primary-foreground font-bold rounded-full px-4"
            >
              Update Global Template
            </Button>
          )}
        </div>
      )}
      {!!initialData.icon && !preview && (
        <div className="flex items-center gap-x-2 group/icon pt-6">
          <IconPicker onChange={onIconSelect}>
            <p className="text-6xl hover:opacity-75 transition">
              {initialData.icon}
            </p>
          </IconPicker>
          <Button
            onClick={onRemoveIcon}
            className="rounded-full opacity-0 group-hover/icon:opacity-100 transition text-muted-foreground text-xs"
            variant="outline"
            size="icon"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
      {!!initialData.icon && preview && (
        <p className="text-6xl pt-6">
          {initialData.icon}
        </p>
      )}
      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-x-1 py-4">
        {!initialData.icon && !preview && (
          <IconPicker asChild onChange={onIconSelect}>
            <Button
              className="text-muted-foreground text-xs"
              variant="outline"
              size="sm"
            >
              <Smile className="h-4 w-4 mr-2" />
              Add icon
            </Button>
          </IconPicker>
        )}
        {!initialData.coverImage && !preview && (
          <Button
            onClick={coverImage.onOpen}
            className="text-muted-foreground text-xs"
            variant="outline"
            size="sm"
          >
            <ImageIcon className="h-4 w-4 mr-2" />
            Add cover
          </Button>
        )}
        {!preview && (
          <Button
            onClick={() => update({ id: initialData._id, isBoard: !initialData.isBoard } as any)}
            className="text-muted-foreground text-xs"
            variant="outline"
            size="sm"
          >
            <Presentation className="h-4 w-4 mr-2" />
            {initialData.isBoard ? "Switch to Editor" : "Switch to Board"}
          </Button>
        )}
        {!preview && (
          <Button
            onClick={() => update({ 
              id: initialData._id, 
              type: initialData.type === "canvas" ? "text" : "canvas" 
            } as any)}
            className="text-muted-foreground text-xs"
            variant="outline"
            size="sm"
          >
            <Layout className="h-4 w-4 mr-2" />
            {initialData.type === "canvas" ? "Exit Design" : "Design"}
          </Button>
        )}
        {!preview && initialData.type !== "canvas" && (
           <Button
            onClick={() => {
              const promise = autoGenerateCanvas({ id: initialData._id });
              toast.promise(promise, {
                loading: "Generating magic design...",
                success: "Magic design created!",
                error: "Failed to generate design."
              });
            }}
            className="text-muted-foreground text-xs"
            variant="outline"
            size="sm"
          >
            <Smile className="h-4 w-4 mr-2" />
            Magic Design
          </Button>
        )}
      </div>
      {isEditing && !preview ? (
        <TextareaAutosize
          ref={inputRef}
          onBlur={disableInput}
          onKeyDown={onKeyDown}
          value={value}
          onChange={(e) => onInput(e.target.value)}
          className="text-5xl bg-transparent font-bold break-words outline-none text-[#3F3F3F] dark:text-[#CFCFCF] resize-none"
        />
      ) : (
        <div
          onDoubleClick={enableInput}
          className="pb-[11.5px] text-5xl font-bold break-words outline-none text-[#3F3F3F] dark:text-[#CFCFCF]"
        >
          {initialData.title}
        </div>
      )}
    </div>
  )
}