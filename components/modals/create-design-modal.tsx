"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { 
  Search, X, Layout, Presentation, Palette, Plus, 
  Sparkles, Monitor, Image, Video, FileText, ChevronRight
} from "lucide-react";
import { toast } from "sonner";

import { 
  Dialog, 
  DialogContent, 
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCreateDesign } from "@/hooks/use-create-design";
import { api } from "@/convex/_generated/api";
import { cn } from "@/lib/utils";

export const CreateDesignModal = () => {
  const router = useRouter();
  const createDesign = useCreateDesign();
  const [search, setSearch] = useState("");
  const [activeType, setActiveType] = useState<"all" | "canvas" | "board" | "notion">("all");

  const create = useMutation(api.documents.create);
  
  // Data from Convex
  const templates = useQuery(api.admin.getSystemTemplates, { 
    type: activeType === "all" ? undefined : activeType as any 
  }) as any[];
  
  const canvasSizes = useQuery(api.admin.getSystemSetting, { key: "canvas_sizes" }) as any[] | null;
  const categories = useQuery(api.admin.getSystemSetting, { key: "template_categories" }) as string[] | null;

  const filteredTemplates = useMemo(() => {
    if (!templates) return [];
    return templates.filter(t => 
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.category?.toLowerCase().includes(search.toLowerCase())
    );
  }, [templates, search]);

  const handleSelectTemplate = async (template: any) => {
    const promise = create({ 
      title: template.title, 
      type: template.type,
      content: template.content,
      icon: template.icon
    }).then((documentId) => {
      createDesign.onClose();
      router.push(`/documents/${documentId}`);
    });

    toast.promise(promise, {
      loading: "Creating from template...",
      success: "Ready!",
      error: "Failed to create."
    });
  };

  const handleCreateEmpty = async (type: string, title: string, content?: string) => {
    const promise = create({ 
      title: title || "Untitled", 
      type,
      content
    }).then((documentId) => {
      createDesign.onClose();
      router.push(`/documents/${documentId}`);
    });

    toast.promise(promise, {
      loading: `Creating ${type}...`,
      success: "Created!",
      error: "Failed."
    });
  };

  return (
    <Dialog open={createDesign.isOpen} onOpenChange={createDesign.onClose}>
      <DialogContent className="max-w-[1200px] w-[95vw] h-[90vh] md:h-[85vh] p-0 overflow-hidden flex flex-col gap-0 border-none shadow-2xl rounded-3xl">
        <DialogHeader className="p-8 pb-6 border-b bg-muted/20 relative">
          <div className="flex flex-col gap-y-4">
            <div className="flex items-center gap-x-3">
              <div className="p-2.5 bg-primary/10 rounded-2xl">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold tracking-tight">
                  Design Hub
                </DialogTitle>
                <p className="text-sm text-muted-foreground mt-0.5">Start a fresh project or pick a professional template.</p>
              </div>
            </div>
            
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="relative group flex-1 w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input 
                  placeholder="Search templates, sizes, categories..." 
                  className="pl-12 h-14 text-base rounded-2xl border-none ring-1 ring-input focus-visible:ring-2 focus-visible:ring-primary transition-all bg-background"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="flex items-center gap-2 bg-muted/50 p-1.5 rounded-2xl w-full md:w-auto">
                 {(["all", "canvas", "board", "notion"] as const).map(type => (
                   <Button
                     key={type}
                     size="sm"
                     variant={activeType === type ? "default" : "ghost"}
                     onClick={() => setActiveType(type)}
                     className={cn(
                       "rounded-xl px-4 h-10 capitalize font-semibold transition-all",
                       activeType === type ? "shadow-sm" : "text-muted-foreground hover:text-foreground"
                     )}
                   >
                     {type === "canvas" && <Palette className="h-4 w-4 mr-2" />}
                     {type === "board" && <Presentation className="h-4 w-4 mr-2" />}
                     {type === "notion" && <Layout className="h-4 w-4 mr-2" />}
                     {type}
                   </Button>
                 ))}
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-8 space-y-12 bg-background">
          {/* Suggested Sizes (only if canvas is active or all) */}
          {(activeType === "all" || activeType === "canvas") && !search && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground/70">Suggested Sizes</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
                {(canvasSizes || [
                  { id: "insta", label: "Instagram Post", w: 1080, h: 1080, icon: <Image className="h-6 w-6" /> },
                  { id: "slide", label: "Presentation", w: 1920, h: 1080, icon: <Monitor className="h-6 w-6" /> },
                  { id: "yt", label: "YouTube Thumb", w: 1280, h: 720, icon: <Video className="h-6 w-6" /> },
                ]).slice(0, 6).map((s: any) => (
                  <button 
                    key={s.id}
                    onClick={() => handleCreateEmpty("canvas", s.label, JSON.stringify({ width: s.w, height: s.h, layers: [] }))}
                    className="flex flex-col items-center justify-center p-6 rounded-[2rem] border-2 border-transparent hover:border-primary hover:bg-primary/[0.03] transition-all group bg-muted/30"
                  >
                    <div className="p-4 rounded-2xl bg-background shadow-sm border group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 mb-4">
                      {typeof s.icon === 'string' ? <span className="text-3xl">{s.icon}</span> : (s.icon || <Palette className="h-7 w-7" />)}
                    </div>
                    <span className="text-sm font-bold text-center leading-tight line-clamp-1 group-hover:text-primary transition-colors">{s.label}</span>
                    <span className="text-[11px] text-muted-foreground mt-1.5 font-medium">{s.w} × {s.h}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* New Empty Options */}
          {!search && (
            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground/70">Empty Canvas</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <Button 
                  variant="outline" 
                  className="h-24 rounded-[1.5rem] justify-start px-8 group hover:border-blue-500/50 hover:bg-blue-50/50 dark:hover:bg-blue-950/20 transition-all border-dashed"
                  onClick={() => handleCreateEmpty("text", "Untitled Note")}
                >
                  <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 mr-5 group-hover:scale-110 transition-transform">
                    <FileText className="h-7 w-7" />
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-base">Blank Document</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Notion-style documentation</p>
                  </div>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-24 rounded-[1.5rem] justify-start px-8 group hover:border-orange-500/50 hover:bg-orange-50/50 dark:hover:bg-orange-950/20 transition-all border-dashed"
                  onClick={() => handleCreateEmpty("board", "Untitled Board")}
                >
                  <div className="p-3 rounded-xl bg-orange-100 dark:bg-orange-900/30 text-orange-600 mr-5 group-hover:scale-110 transition-transform">
                    <Presentation className="h-7 w-7" />
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-base">Blank Board</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Endless creative whiteboard</p>
                  </div>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-24 rounded-[1.5rem] justify-start px-8 group hover:border-purple-500/50 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 transition-all border-dashed"
                  onClick={() => handleCreateEmpty("canvas", "Untitled Design")}
                >
                  <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 mr-5 group-hover:scale-110 transition-transform">
                    <Palette className="h-7 w-7" />
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-base">Custom Design</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Fabric.js creative canvas</p>
                  </div>
                </Button>
              </div>
            </div>
          )}

          {/* Templates Grid */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground/70">
                {search ? `Found ${filteredTemplates?.length || 0} templates for "${search}"` : "Recommended Templates"}
              </h3>
              {!search && (
                <Button variant="ghost" size="sm" className="h-auto p-2 font-bold text-primary hover:bg-primary/10 rounded-xl">
                  Explorer All <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {filteredTemplates?.map((template: any) => (
                <div 
                  key={template._id} 
                  onClick={() => handleSelectTemplate(template)}
                  className="group cursor-pointer flex flex-col"
                >
                  <div className="aspect-[4/3] rounded-[1.5rem] border-2 border-transparent group-hover:border-primary group-hover:shadow-xl transition-all bg-muted/50 relative overflow-hidden flex items-center justify-center">
                    {template.thumbnailUrl ? (
                      <img src={template.thumbnailUrl} alt={template.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    ) : (
                      <div className="flex flex-col items-center gap-3 opacity-30 group-hover:opacity-100 transition-opacity">
                         <span className="text-5xl transform group-hover:scale-110 transition-transform">{template.icon || "📄"}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                       <div className="bg-white/90 dark:bg-black/90 p-3 rounded-2xl opacity-0 group-hover:opacity-100 scale-50 group-hover:scale-100 transition-all shadow-xl">
                         <Plus className="text-primary h-6 w-6" />
                       </div>
                    </div>
                  </div>
                  <div className="mt-3.5 px-1">
                    <p className="text-sm font-bold truncate group-hover:text-primary transition-colors">{template.title}</p>
                    <div className="flex items-center gap-x-2 mt-1">
                      <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter bg-muted px-2 py-0.5 rounded-md">
                        {template.category || template.type}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              
              {filteredTemplates?.length === 0 && (
                <div className="col-span-full py-20 text-center border-2 border-dashed rounded-[2.5rem] bg-muted/10">
                   <div className="p-4 bg-background rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center border shadow-sm">
                      <Search className="h-8 w-8 text-muted-foreground/40" />
                   </div>
                   <p className="text-muted-foreground font-medium">No templates found matching your search.</p>
                   <Button variant="link" onClick={() => setSearch("")} className="mt-2 text-primary">Clear search</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
