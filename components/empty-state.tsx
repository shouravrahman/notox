import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  title: string;
  description?: string;
  buttonText?: string;
  onClick?: () => void;
  icon?: React.ReactNode;
  size?: "sm" | "lg";
}

export const EmptyState = ({
  title,
  description,
  buttonText,
  onClick,
  icon,
  size = "lg"
}: EmptyStateProps) => {
  if (size === "sm") {
    return (
      <div className="hidden last:flex py-4 flex-col items-center justify-center text-center space-y-2 opacity-70">
        {icon}
        <p className="text-xs text-muted-foreground pb-2">{title}</p>
      </div>
    );
  }

  return (
    <div className="col-span-full py-24 flex flex-col items-center justify-center text-center space-y-8 border-2 border-dashed border-input/20 rounded-[3rem] w-full bg-secondary/[0.03] backdrop-blur-[2px]">
      <div className="h-20 w-20 rounded-3xl bg-background/60 shadow-xl border border-input/20 flex items-center justify-center rotate-3 animate-pulse">
        {icon || <Search className="h-10 w-10 text-muted-foreground/30" />}
      </div>
      <div className="max-w-md space-y-2">
        <p className="font-bold text-2xl tracking-tight leading-tight">{title}</p>
        {description && <p className="text-muted-foreground/60 leading-relaxed">{description}</p>}
      </div>
      {buttonText && onClick && (
        <Button 
          variant="outline" 
          onClick={onClick}
          className="h-12 px-8 rounded-2xl font-bold transition-all hover:bg-primary hover:text-primary-foreground hover:shadow-xl hover:shadow-primary/10 active:scale-95"
        >
          {buttonText}
        </Button>
      )}
    </div>
  );
};
