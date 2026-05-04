"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { useTemplateModal } from "@/hooks/use-template-modal";
import { api } from "@/convex/_generated/api";
import { TemplateGallery } from "@/components/template-gallery";

export const TemplateModal = () => {
  const router = useRouter();
  const templateModal = useTemplateModal();
  const createDocument = useMutation(api.documents.create);
  const [isInjecting, setIsInjecting] = useState(false);

  const onApply = (content: string) => {
    setIsInjecting(true);
    const promise = createDocument({ title: "New Document", content, icon: "📄" })
      .then((documentId) => {
        templateModal.onClose();
        router.push(`/documents/${documentId}`);
      })
      .finally(() => setIsInjecting(false));

    toast.promise(promise, {
      loading: `Generating template...`,
      success: "Template generated!",
      error: "Failed to generate template."
    });
  };

  return (
    <Dialog open={templateModal.isOpen} onOpenChange={templateModal.onClose}>
      <DialogContent className="max-w-5xl h-[85vh] p-4 bg-transparent border-none shadow-none flex flex-col">
         {/* Removing the padding and border so the TemplateGallery takes the whole focus */}
         <TemplateGallery type="notion" onSelect={onApply} onClose={templateModal.onClose} />
      </DialogContent>
    </Dialog>
  );
};
