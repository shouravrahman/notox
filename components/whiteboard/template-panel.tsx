import { TemplateGallery } from "@/components/template-gallery";

interface TemplatePanelProps {
  onSelect: (layersJson: string) => void;
}

export const TemplatePanel = ({ onSelect }: TemplatePanelProps) => {
  return (
    <div className="h-[450px] w-full flex flex-col overflow-hidden px-2 pb-2">
      <TemplateGallery type="board" onSelect={onSelect} />
    </div>
  );
};
