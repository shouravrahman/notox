"use client";

import { useState, useMemo } from "react";
import { useQuery } from "convex/react";
import { 
  Search, 
  Layout, 
  Star, 
  ChevronRight, 
  X, 
  LayoutTemplate,
  Star as StarIcon,
  Search as SearchIcon
} from "lucide-react";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TemplateGalleryProps {
  type: "notion" | "canvas" | "board";
  layout?: "full" | "compact";
  onSelect: (content: string) => void;
  onClose?: () => void;
}

export const TemplateGallery = ({ 
  type, 
  layout = "full",
  onSelect, 
  onClose 
}: TemplateGalleryProps) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const systemTemplates = useQuery((api as any).admin.getSystemTemplates, { type }) || [];
  const userTemplates = useQuery((api as any).templates.get, { type }) || [];

  const allTemplates = type === "notion" 
    ? [...systemTemplates, ...userTemplates] 
    : systemTemplates;

  const categories = useMemo(() => {
    const rawCategories = allTemplates.map((t: any) => t.category || "General");
    return ["All", ...Array.from(new Set(rawCategories))] as string[];
  }, [allTemplates]);

  const filteredTemplates = useMemo(() => {
    return allTemplates.filter((t: any) => {
      const matchCategory = selectedCategory === "All" || (t.category || "General") === selectedCategory;
      const matchSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [allTemplates, selectedCategory, searchQuery]);

  if (layout === "compact") {
    return (
      <div className="flex flex-col h-full bg-background overflow-hidden">
        <div className="p-4 border-b space-y-4">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input 
              type="text"
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-muted/30 border-none rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex w-max space-x-2 pb-2">
              {categories.map(c => (
                <Button 
                  key={c} 
                  variant={selectedCategory === c ? "default" : "outline"} 
                  size="sm" 
                  onClick={() => setSelectedCategory(c)}
                  className="rounded-full px-4 h-8 text-[11px] font-bold uppercase tracking-wider"
                >
                  {c}
                </Button>
              ))}
            </div>
          </ScrollArea>
        </div>
        <ScrollArea className="flex-1 p-4">
          {filteredTemplates.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center opacity-60">
              <SearchIcon className="h-8 w-8 mb-2" />
              <p className="text-xs font-medium">No templates found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 pb-10">
              {filteredTemplates.map((t: any) => (
                <button 
                  key={t._id} 
                  className="flex flex-col group border rounded-xl overflow-hidden text-left hover:border-primary transition"
                  onClick={() => {
                    onSelect(t.content);
                    onClose?.();
                  }}
                >
                  <div className="aspect-[4/3] bg-muted relative w-full overflow-hidden border-b">
                    {t.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={t.thumbnailUrl} alt={t.title} className="object-cover w-full h-full" />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full opacity-40 group-hover:opacity-60">
                        <span className="text-2xl mb-1">{t.icon || "📄"}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-2 w-full">
                    <h3 className="font-bold text-[10px] truncate">{t.title}</h3>
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    );
  }

  return (
    <div className="flex bg-background h-full overflow-hidden min-h-[500px]">
      {/* Categories Sidebar */}
      <div className="w-56 border-r bg-muted/20 flex flex-col p-4 space-y-2 overflow-y-auto shrink-0">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-2 mb-2">Categories</p>
        <div className="space-y-1">
          {categories.map(c => (
            <button
              key={c}
              onClick={() => setSelectedCategory(c)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition flex items-center justify-between group ${
                selectedCategory === c 
                  ? "bg-primary text-primary-foreground shadow-sm" 
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              <span className="truncate">{c}</span>
              {selectedCategory === c && <ChevronRight className="h-3 w-3 opacity-50" />}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="p-6 border-b flex items-center justify-between gap-x-4 bg-muted/10">
          <div className="relative flex-1 max-w-md">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input 
              type="text"
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-background border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        <ScrollArea className="flex-1 p-6">
          {filteredTemplates.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-3xl bg-muted/5 opacity-60">
              <div className="p-4 bg-muted rounded-full mb-4">
                <SearchIcon className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground font-medium text-center">No templates matching your criteria.</p>
              <Button variant="link" className="mt-2 text-primary" onClick={() => { setSelectedCategory("All"); setSearchQuery(""); }}>
                Clear all filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-12">
              {filteredTemplates.map((t: any) => (
                <button 
                  key={t._id} 
                  className="flex flex-col group border-2 border-transparent rounded-2xl overflow-hidden text-left hover:border-primary/50 hover:shadow-xl transition-all duration-300 bg-background"
                  onClick={() => {
                    onSelect(t.content);
                    onClose?.();
                  }}
                >
                  <div className="aspect-[4/3] bg-muted/30 flex items-center justify-center relative w-full overflow-hidden border-b-2 group-hover:bg-muted/50 transition">
                    {t.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={t.thumbnailUrl} alt={t.title} className="object-cover w-full h-full select-none" />
                    ) : (
                      <div className="flex flex-col items-center justify-center opacity-40 group-hover:opacity-60 transition">
                        <span className="text-4xl mb-2">{t.icon || "📄"}</span>
                        <Layout className="h-4 w-4 text-muted-foreground opacity-50" />
                      </div>
                    )}
                    {t.isFeatured && (
                      <div className="absolute top-2 left-2 bg-yellow-400 text-white p-1 rounded-full shadow-sm">
                        <StarIcon className="h-3 w-3 fill-white" />
                      </div>
                    )}
                  </div>
                  <div className="p-4 w-full relative">
                    <h3 className="font-bold text-sm truncate pr-2 group-hover:text-primary transition">{t.title}</h3>
                    <div className="flex items-center gap-x-1.5 mt-1">
                      <span className="text-[9px] uppercase font-bold text-muted-foreground/80 tracking-tight">
                        {t.category || "General"}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
};
