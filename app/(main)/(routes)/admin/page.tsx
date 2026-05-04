"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { 
  Wand2, Image, Check, Sparkles, ImagePlus, X, Settings, Layout, FileText, Loader, 
  Plus, Trash, Presentation, Settings2, Package, Type as FontIcon, Star, Copy, 
  Pencil, X as XIcon, Image as ImageTabsIcon, Image as ImageIcon, Eye, ChevronRight,
  ShieldAlert, Smartphone, GitFork, Table as TableIcon, Clock, Columns, CheckCircle2
} from "lucide-react";

import { useEdgeStore } from "@/lib/edgestore";
import { SingleImageDropzone } from "@/components/single-image-dropzone";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdmin } from "@/hooks/use-admin";
import { cn } from "@/lib/utils";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { TemplateImportForm } from "./template-import-form";
import { TemplateGenerator } from "./template-generator";
import { ThumbnailCapturer } from "./_components/thumbnail-capturer";

type PanelMode = "none" | "import" | "generate";

const AdminPage = () => {
  const router = useRouter();
  const { isAdmin, isLoading } = useAdmin();

  useEffect(() => {
    if (!isLoading && !isAdmin) router.push("/documents");
  }, [isAdmin, isLoading, router]);

  const [activeSection, setActiveSection] = useState<"templates-notion" | "templates-board" | "templates-canvas" | "assets" | "fonts" | "settings">("templates-notion");
  const [templateType, setTemplateType] = useState<"notion" | "board" | "canvas">("notion");
  
  useEffect(() => {
    if (activeSection === "templates-notion") setTemplateType("notion");
    if (activeSection === "templates-board") setTemplateType("board");
    if (activeSection === "templates-canvas") setTemplateType("canvas");
  }, [activeSection]);

  const [newFont, setNewFont] = useState("");
  const [panelMode, setPanelMode] = useState<PanelMode>("none");
  const [selectedSize, setSelectedSize] = useState("all");
  const [previewTemplate, setPreviewTemplate] = useState<any | null>(null);

  // Asset Form
  const [isAddingAsset, setIsAddingAsset] = useState(false);
  const [assetFile, setAssetFile] = useState<File>();
  const [assetForm, setAssetForm] = useState({ name: "", category: "sticker" as "sticker" | "element" | "icon" });
  const [isSaving, setIsSaving] = useState(false);
  
  // EdgeStore
  const { edgestore } = useEdgeStore();

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("");

  const templates = useQuery((api as any).admin.getSystemTemplates, { type: templateType }) as any[];
  const notionCount = useQuery((api as any).admin.getSystemTemplates, { type: "notion" }) as any[];
  const boardCount = useQuery((api as any).admin.getSystemTemplates, { type: "board" }) as any[];
  const canvasCount = useQuery((api as any).admin.getSystemTemplates, { type: "canvas" }) as any[];
  const assets = useQuery((api as any).admin.getAssets) as any[];
  const customFonts = useQuery((api as any).admin.getSystemSetting, { key: "custom_fonts" }) as string[] | null;
  const dbCategories = useQuery((api as any).admin.getSystemSetting, { key: "template_categories" }) as any[] | null;
  const dbSizes = useQuery((api as any).admin.getSystemSetting, { key: "canvas_sizes" }) as any[] | null;
  const dbPalettes = useQuery((api as any).admin.getSystemSetting, { key: "canvas_palettes" }) as any[] | null;
  const dbBoardFeatures = useQuery((api as any).admin.getSystemSetting, { key: "board_feature_flags" }) as Record<string, boolean> | null;

  const createTemplate = useMutation((api as any).admin.createSystemTemplate);
  const updateTemplate = useMutation((api as any).admin.updateSystemTemplate);
  const removeTemplate = useMutation((api as any).admin.removeSystemTemplate);
  const createDraftFromTemplate = useMutation((api as any).admin.createDraftFromTemplate);
  const createAsset = useMutation((api as any).admin.createAsset);
  const removeAsset = useMutation((api as any).admin.removeAsset);
  const setSetting = useMutation((api as any).admin.setSystemSetting);

   // local setting builder states
  const dbAssetCategories = useQuery((api as any).admin.getSystemSetting, { key: "asset_categories" }) as string[] | null;
  const [newCat, setNewCat] = useState("");
  const [newCatAppType, setNewCatAppType] = useState<"notion" | "canva" | "miro">("miro");
  const [newAssetCat, setNewAssetCat] = useState("");
  const [newSize, setNewSize] = useState({ id: "", label: "", w: 1080, h: 1080, icon: "✨" });
  const [newPalette, setNewPalette] = useState({ id: "", label: "", bg: "#000000", text: "#ffffff", accent: "#ff006e" });
  
  // Shape management
  const [shapeFilterApp, setShapeFilterApp] = useState<"miro" | "canva" | "notion">("miro");
  const shapeCategories = useQuery(api.shapes.getCategories, { appType: shapeFilterApp });
  const createCategory = useMutation(api.shapes.createCategory);
  const removeCategory = useMutation(api.shapes.deleteCategory);
  const createShape = useMutation(api.shapes.createShape);

  const [selectedShapeCategory, setSelectedShapeCategory] = useState<Id<"shapeCategories"> | null>(null);
  const shapesInCategory = useQuery(api.shapes.getShapes, selectedShapeCategory ? { categoryId: selectedShapeCategory } : "skip" as any);

  const [isAddingShape, setIsAddingShape] = useState(false);
  const [newShape, setNewShape] = useState({ name: "", svgData: "", defaultWidth: 100, defaultHeight: 100 });
  
  // filtering/selection
  const [selectedAssetCategory, setSelectedAssetCategory] = useState("all");
  const [uploadCategory, setUploadCategory] = useState("photo");

  const countBadge = (count: any[] | null | undefined) =>
    count == null ? null : (
      <span className="ml-1.5 bg-primary/15 text-primary text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
        {count.length}
      </span>
    );

  const onAddFont = () => {
    const name = newFont.trim();
    if (!name) return;
    const current = customFonts ?? [];
    if (current.includes(name)) { toast.error("Font already in list"); return; }
    toast.promise(setSetting({ key: "custom_fonts", value: JSON.stringify([...current, name]) }), { loading: "Adding…", success: "Font added!", error: "Failed." });
    setNewFont("");
  };

  const onRemoveFont = (font: string) => {
    const updated = (customFonts ?? []).filter(f => f !== font);
    toast.promise(setSetting({ key: "custom_fonts", value: JSON.stringify(updated) }), { loading: "Removing…", success: "Removed!", error: "Failed." });
  };

  const onRemoveTemplate = (id: Id<"systemTemplates">) => {
    toast.promise(removeTemplate({ id }), { loading: "Removing…", success: "Removed!", error: "Failed." });
  };

  const onDuplicateTemplate = (tpl: any) => {
    toast.promise(
      createTemplate({ title: `${tpl.title} (copy)`, type: tpl.type, content: tpl.content, icon: tpl.icon, category: tpl.category }),
      { loading: "Duplicating…", success: "Duplicated!", error: "Failed." }
    );
  };

  const startEdit = (tpl: any) => {
    setEditingId(tpl._id);
    setEditTitle(tpl.title);
    setEditCategory(tpl.category ?? "");
  };

  const saveEdit = (id: Id<"systemTemplates">) => {
    toast.promise(updateTemplate({ id, title: editTitle, category: editCategory || undefined }), { loading: "Saving…", success: "Saved!", error: "Failed." });
    setEditingId(null);
  };

  if (isLoading) return (
    <div className="h-full flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
    </div>
  );
  if (!isAdmin) return null;

  return (
    <div className="h-full bg-background dark:bg-[#1f1f1f] flex flex-col overflow-hidden">
      {/* Top Header */}
      <div className="flex items-center justify-between px-8 py-5 border-b bg-muted/20">
        <div className="flex items-center gap-x-4">
          <div className="p-2.5 bg-primary/10 rounded-xl">
            <ShieldAlert className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Super Admin Panel</h1>
            <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">NotoX Global Control</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => router.push("/documents")}>
            <Layout className="h-4 w-4 mr-2" />
            Go to App
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Nav */}
        <div className="w-72 border-r bg-muted/10 flex flex-col overflow-y-auto print:hidden">
          <div className="p-6 space-y-8">
            {/* Templates Section */}
            <div className="space-y-2.5">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-2 mb-2">Editor Templates</p>
              {[
                { id: "templates-notion", label: "Notion Documents", icon: FileText, count: notionCount },
                { id: "templates-board", label: "Miro Whiteboards", icon: Presentation, count: boardCount },
                { id: "templates-canvas", label: "Canva Designs", icon: Layout, count: canvasCount },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id as any)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all group",
                    activeSection === item.id 
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                      : "text-muted-foreground hover:bg-muted"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className={cn("h-4 w-4", activeSection === item.id ? "text-primary-foreground" : "text-muted-foreground")} />
                    <span>{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {countBadge(item.count)}
                    {activeSection === item.id && <ChevronRight className="h-3 w-3 opacity-50" />}
                  </div>
                </button>
              ))}
            </div>

            {/* Assets Section */}
            <div className="space-y-2.5">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-2 mb-2">Global Library</p>
              <button
                  onClick={() => setActiveSection("assets")}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all group",
                    activeSection === "assets" 
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                      : "text-muted-foreground hover:bg-muted"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Package className={cn("h-4 w-4", activeSection === "assets" ? "text-primary-foreground" : "text-muted-foreground")} />
                    <span>Graphics Library</span>
                  </div>
                  {activeSection === "assets" && <ChevronRight className="h-3 w-3 opacity-50" />}
              </button>
            </div>

            {/* System Section */}
            <div className="space-y-2.5">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-2 mb-2">System Config</p>
              {[
                { id: "fonts", label: "Font Activator", icon: FontIcon },
                { id: "dynamic-shapes", label: "Dynamic Elements", icon: GitFork },
                { id: "settings", label: "Visual Options", icon: Settings2 },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id as any)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all group",
                    activeSection === item.id 
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                      : "text-muted-foreground hover:bg-muted"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className={cn("h-4 w-4", activeSection === item.id ? "text-primary-foreground" : "text-muted-foreground")} />
                    <span>{item.label}</span>
                  </div>
                  {activeSection === item.id && <ChevronRight className="h-3 w-3 opacity-50" />}
                </button>
              ))}
            </div>
          </div>
          
          <div className="mt-auto p-6">
             <div className="bg-primary/5 rounded-2xl p-4 border border-primary/10">
                <p className="text-[10px] font-bold text-primary uppercase mb-1">Admin Status</p>
                <div className="flex items-center gap-2">
                   <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                   <p className="text-xs font-semibold">Active Session</p>
                </div>
             </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto bg-background/50">
          <main className="max-w-6xl mx-auto py-10 px-10">

        {/* ── Templates Section ── */}
        {activeSection.startsWith("templates") && (
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header + Action bar */}
            <div className="flex items-center justify-between pb-6 border-b">
              <div>
                 <h2 className="text-3xl font-bold tracking-tight capitalize">
                   {templateType === "notion" ? "Notion Documents" : templateType === "board" ? "Miro Whiteboards" : "Canva Designs"}
                 </h2>
                 <p className="text-muted-foreground mt-1 text-sm">
                   Manage and generate {templateType} templates for the creative hub.
                 </p>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant={panelMode === "generate" ? "default" : "outline"}
                  onClick={() => setPanelMode(m => m === "generate" ? "none" : "generate")}
                  className="gap-2 h-11 px-6 rounded-xl font-bold shadow-sm"
                >
                  <Wand2 className="h-4 w-4" />
                  {panelMode === "generate" ? "Close Generator" : "Generate Template"}
                </Button>
                <Button
                  variant={panelMode === "import" ? "default" : "outline"}
                  onClick={() => setPanelMode(m => m === "import" ? "none" : "import")}
                  className="gap-2 h-11 px-6 rounded-xl font-bold shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  {panelMode === "import" ? "Close Import" : "Import"}
                </Button>
              </div>
            </div>

            {/* Panels */}
            {panelMode === "generate" && (
              <TemplateGenerator 
                onClose={() => setPanelMode("none")} 
                onComplete={() => setPanelMode("none")} 
                initialType={templateType}
              />
            )}
            {panelMode === "import" && (
              <TemplateImportForm onClose={() => setPanelMode("none")} onComplete={() => setPanelMode("none")} />
            )}

            {/* Visual Fidelity Tool - Only show for Canvas */}
            <ThumbnailCapturer templates={templates} type={templateType} />

            {/* Template cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates?.map((template: any) => (
                <div key={template._id} className="group relative border rounded-xl overflow-hidden bg-background hover:border-primary/50 hover:shadow-md transition-all">
                  {/* Thumbnail strip */}
                  <div 
                    className="h-24 bg-muted flex items-center justify-center border-b relative overflow-hidden cursor-pointer group/thumb"
                    onClick={() => {
                      const promise = createDraftFromTemplate({ templateId: template._id }).then((id: string) => router.push(`/documents/${id}`));
                      toast.promise(promise, { loading: "Opening editor...", success: "Editor loaded!", error: "Failed to open editor." });
                    }}
                  >
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 transition flex items-center justify-center z-10">
                      <p className="text-white text-xs font-bold font-sans tracking-wide">Edit Design</p>
                    </div>
                    {template.thumbnailUrl ? (
                      <img src={template.thumbnailUrl} alt={template.title} className="object-cover w-full h-full" onError={e => (e.currentTarget.style.display = "none")} />
                    ) : (
                      <span className="text-4xl opacity-60">{template.icon || "📄"}</span>
                    )}
                    {template.isFeatured && (
                      <Star className="absolute top-2 left-2 h-4 w-4 fill-yellow-400 text-yellow-400 z-20" />
                    )}
                  </div>

                  {/* Card body */}
                  <div className="p-3">
                    {editingId === template._id ? (
                      <div className="space-y-2">
                        <Input value={editTitle} onChange={e => setEditTitle(e.target.value)} className="h-7 text-sm" autoFocus />
                        <Input value={editCategory} onChange={e => setEditCategory(e.target.value)} placeholder="Category" className="h-7 text-xs" />
                        <div className="flex gap-1">
                          <Button size="sm" className="h-6 text-xs px-2" onClick={() => saveEdit(template._id)}><Check className="h-3 w-3 mr-1" />Save</Button>
                          <Button size="sm" variant="ghost" className="h-6 text-xs px-2" onClick={() => setEditingId(null)}><XIcon className="h-3 w-3 mr-1" />Cancel</Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 className="font-semibold text-sm truncate">{template.title}</h3>
                        <p className="text-[10px] text-muted-foreground uppercase mt-0.5">{template.category || template.type}</p>
                      </>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex gap-1 transition-all z-20">
                    <Button size="icon" variant="secondary" className="h-7 w-7" title="Preview" onClick={(e) => {
                      e.stopPropagation();
                      setPreviewTemplate(template);
                    }}>
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="icon" variant="secondary" className="h-7 w-7" title="Rename" onClick={(e) => {
                      e.stopPropagation();
                      startEdit(template);
                    }}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="icon" variant="secondary" className="h-7 w-7 text-yellow-500" title="Toggle Featured" onClick={(e) => {
                      e.stopPropagation();
                      toast.promise(updateTemplate({ id: template._id, isFeatured: !template.isFeatured }), { loading: "Updating…", success: "Updated!", error: "Failed." });
                    }}>
                      <Star className={`h-3.5 w-3.5 ${template.isFeatured ? "fill-yellow-400" : ""}`} />
                    </Button>
                    <Button size="icon" variant="secondary" className="h-7 w-7" title="Duplicate" onClick={(e) => {
                      e.stopPropagation();
                      onDuplicateTemplate(template);
                    }}>
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="icon" variant="destructive" className="h-7 w-7" title="Delete" onClick={(e) => {
                      e.stopPropagation();
                      onRemoveTemplate(template._id);
                    }}>
                      <Trash className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}

              {templates?.length === 0 && (
                <div className="col-span-full border-2 border-dashed rounded-xl p-12 text-center">
                  <p className="text-muted-foreground text-sm">No templates found for this category.</p>
                  <p className="text-xs text-muted-foreground mt-1">Use <strong>Generate</strong> or <strong>Import</strong> to add templates.</p>
                </div>
              )}
            </div>

            <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
              <DialogContent className="max-w-4xl p-0 border-none bg-transparent shadow-none">
                <div className="relative rounded-2xl overflow-hidden bg-background border shadow-2xl flex flex-col max-h-[85vh]">
                   <div className="p-4 border-b flex items-center justify-between bg-muted/30">
                     <div className="flex items-center gap-2">
                       <span className="text-2xl">{previewTemplate?.icon}</span>
                       <div>
                         <h2 className="font-bold text-lg">{previewTemplate?.title}</h2>
                         <p className="text-xs text-muted-foreground uppercase">{previewTemplate?.type} • {previewTemplate?.category || "Uncategorized"}</p>
                       </div>
                     </div>
                     <Button 
                       onClick={() => {
                         const promise = createDraftFromTemplate({ templateId: previewTemplate._id }).then((id: string) => router.push(`/documents/${id}`));
                         toast.promise(promise, { loading: "Opening editor...", success: "Editor loaded!", error: "Failed to open editor." });
                         setPreviewTemplate(null);
                       }}
                       className="gap-2"
                     >
                       <Pencil className="h-4 w-4" />
                       Edit Design
                     </Button>
                   </div>
                   <div className="flex-1 overflow-auto flex items-center justify-center p-12 bg-neutral-100/50 dark:bg-neutral-900/50">
                     {previewTemplate?.thumbnailUrl ? (
                        <img src={previewTemplate.thumbnailUrl} alt="Preview" className="max-h-full w-auto object-contain shadow-2xl border rounded-lg bg-white" />
                     ) : (
                        <div className="flex flex-col items-center opacity-50">
                           <Eye className="h-24 w-24 mb-4" />
                           <p>No visual preview available.</p>
                           <p className="text-xs">Click Edit Design to open in the live editor.</p>
                        </div>
                     )}
                   </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        )}

        {/* ── Assets Section ── */}
        {activeSection === "assets" && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between pb-6 border-b">
              <div>
                <h2 className="text-3xl font-bold tracking-tight flex items-center ">Graphics Library</h2>
                <p className="text-sm text-muted-foreground mt-1">Manage stickers, shapes, and elements available globally in the editor.</p>
              </div>
              <Button onClick={() => setIsAddingAsset(!isAddingAsset)} variant={isAddingAsset ? "outline" : "default"} className="h-11 px-6 rounded-xl font-bold shadow-sm">
                {isAddingAsset ? "Cancel" : <><Plus className="h-4 w-4 mr-2" />Add Asset</>}
              </Button>
            </div>

            {isAddingAsset && (
              <div className="p-6 border-2 border-primary/20 rounded-2xl bg-primary/5 grid grid-cols-1 md:grid-cols-12 gap-6 animate-in slide-in-from-top-4 duration-300">
                <div className="md:col-span-8 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <label className="text-xs font-bold uppercase text-muted-foreground">Asset Name</label>
                       <Input placeholder="e.g. 3D Shape" value={assetForm.name} onChange={e => setAssetForm(prev => ({ ...prev, name: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-muted-foreground">Category</label>
                      <select 
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" 
                        value={assetForm.category} 
                        onChange={e => setAssetForm(prev => ({ ...prev, category: e.target.value as any }))}
                      >
                        {(dbAssetCategories ?? ["photo", "sticker", "element", "icon"]).map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <Button 
                    className="w-full font-bold" 
                    disabled={!assetForm.name || !assetFile || isSaving} 
                    onClick={async () => {
                      setIsSaving(true);
                      toast.loading("Uploading asset...", { id: "asset-upload" });
                      try {
                        let uploadedUrl = "";
                        if (assetFile) {
                          const res = await edgestore.publicFiles.upload({ file: assetFile });
                          uploadedUrl = res.url;
                        }
                        await createAsset({ ...assetForm, url: uploadedUrl, type: "image" });
                        toast.success("Asset added to library!", { id: "asset-upload" });
                        setIsAddingAsset(false);
                        setAssetForm({ name: "", category: (dbAssetCategories?.[0] || "sticker") as any });
                        setAssetFile(undefined);
                      } catch {
                        toast.error("Failed to add asset.", { id: "asset-upload" });
                      } finally {
                        setIsSaving(false);
                      }
                    }}
                  >
                    {isSaving ? "Uploading..." : "Confirm & Save Asset"}
                  </Button>
                </div>
                <div className="md:col-span-4 flex flex-col items-center justify-center p-4">
                  <p className="text-[10px] font-bold uppercase text-muted-foreground mb-4">Preview & Upload</p>
                  <SingleImageDropzone
                    width={200}
                    height={200}
                    value={assetFile}
                    onChange={(file) => setAssetFile(file)}
                  />
                </div>
              </div>
            )}

            <div className="flex gap-2 pb-4 overflow-x-auto no-scrollbar">
              <Button 
                variant={selectedAssetCategory === "all" ? "default" : "outline"} 
                size="sm" 
                onClick={() => setSelectedAssetCategory("all")}
                className="rounded-full"
              >All</Button>
              {(dbAssetCategories ?? ["photo", "sticker", "element", "icon"]).map(c => (
                <Button 
                  key={c}
                  variant={selectedAssetCategory === c ? "default" : "outline"} 
                  size="sm" 
                  onClick={() => setSelectedAssetCategory(c)}
                  className="capitalize rounded-full"
                >{c}</Button>
              ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 pb-10">
              {assets?.filter(a => selectedAssetCategory === "all" || a.category === selectedAssetCategory).map((asset: any) => (
                <div key={asset._id} className="group relative border rounded-xl p-2 bg-background hover:border-primary/50 transition shadow-sm overflow-hidden flex flex-col">
                  <div className="aspect-square relative flex items-center justify-center bg-muted/30 rounded-lg mb-2 p-4">
                    <img src={asset.url} alt={asset.name} className="max-h-full max-w-full object-contain group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="px-1">
                    <p className="text-xs font-bold truncate">{asset.name}</p>
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">{asset.category}</p>
                  </div>
                  <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 flex gap-1">
                    <Button size="icon" variant="destructive" className="h-7 w-7 shadow-lg" onClick={() => toast.promise(removeAsset({ id: asset._id }), { loading: "Removing…", success: "Removed!", error: "Failed" })}>
                      <Trash className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
              {assets?.filter(a => selectedAssetCategory === "all" || a.category === selectedAssetCategory).length === 0 && (
                <div className="col-span-full border-2 border-dashed rounded-3xl p-20 text-center bg-muted/5">
                  <Package className="h-10 w-10 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="text-muted-foreground font-medium">No assets found in this category.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Fonts Section ── */}
        {activeSection === "fonts" && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="pb-6 border-b">
              <h2 className="text-3xl font-bold tracking-tight flex items-center mb-1">Font Activator</h2>
              <p className="text-sm text-muted-foreground">Activate beautiful typography to expand the NotoX Canvas editor.</p>
            </div>
            <div className="flex gap-x-2 bg-muted/30 p-4 border rounded-xl items-center justify-between">
               <div>
                  <p className="text-sm font-bold">Can't find a font?</p>
                  <p className="text-[10px] text-muted-foreground">Type the exact Google Font name here.</p>
               </div>
               <div className="flex gap-2">
                 <Input placeholder="e.g. Comic Neue" value={newFont} onChange={e => setNewFont(e.target.value)} onKeyDown={e => e.key === "Enter" && onAddFont()} className="max-w-xs bg-background" />
                 <Button onClick={onAddFont} disabled={!newFont.trim()}><Plus className="h-4 w-4 mr-2" />Add</Button>
               </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array.from(new Set([
                "Inter", "Roboto", "Playfair Display", "Montserrat", "Lato", "Poppins", 
                "Oswald", "Raleway", "Merriweather", "Nunito", "Dancing Script", "Pacifico",
                "Outfit", "Plus Jakarta Sans", "Space Grotesk", "Syne", "Bebas Neue", "Lobster",
                ...(customFonts ?? [])
              ])).map(font => {
                const isActive = customFonts?.includes(font);
                return (
                <div key={font} className={`group relative border-2 rounded-xl overflow-hidden transition flex flex-col ${isActive ? "border-primary shadow-sm bg-primary/5" : "border-border bg-background hover:border-primary/40 opacity-80"}`}>
                  <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${font.replace(/ /g, "+")}&display=swap`} />
                  <div className="p-4 flex-1 flex flex-col items-center justify-center min-h-[90px] border-b border-border/50">
                    <span style={{ fontFamily: font }} className="text-2xl text-center break-words w-full">{font.substring(0, 3)}</span>
                    <span className="text-[9px] text-muted-foreground mt-2 font-mono truncate max-w-[80px]" title={font}>{font}</span>
                  </div>
                  <div className="p-2 flex items-center justify-center bg-background">
                    {isActive ? (
                       <Button size="sm" variant="ghost" className="h-7 w-full text-[10px] font-bold text-destructive hover:bg-destructive/10" onClick={() => onRemoveFont(font)}>
                         Deactivate
                       </Button>
                    ) : (
                       <Button size="sm" variant="secondary" className="h-7 w-full text-[10px] font-bold text-primary hover:bg-primary/20" onClick={() => { setNewFont(font); setTimeout(onAddFont, 0); }}>
                         Activate
                       </Button>
                    )}
                  </div>
                </div>
              )})}
            </div>
          </div>
        )}


        {/* ── Settings Section ── */}
        {activeSection === "settings" && (
          <div className="space-y-10 animate-in fade-in duration-500">
            <div className="pb-6 border-b">
              <h2 className="text-3xl font-bold tracking-tight flex items-center mb-1">Visual Options</h2>
              <p className="text-sm text-muted-foreground">Manage dynamic application configurations powered by Convex.</p>
            </div>
            
            {/* Template Categories */}
            <div className="p-6 border-2 rounded-xl bg-background shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base flex items-center"><Layout className="h-4 w-4 mr-1.5" />Template Categories</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Define category options available in the Template Generators and editors.</p>
                </div>
              </div>
              <div className="flex gap-2 max-w-sm">
                <Input placeholder="e.g. Social Media" value={newCat} onChange={e => setNewCat(e.target.value)} />
                <Button onClick={() => {
                  if(!newCat) return;
                  const newCats = [...(dbCategories ?? []), newCat];
                  toast.promise(setSetting({ key: "template_categories", value: JSON.stringify(newCats) }), { loading: "Saving", success: "Added!" });
                  setNewCat("");
                }}><Plus className="h-4 w-4 mr-1"/>Add</Button>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {(dbCategories ?? []).map((cat, i) => (
                  <span key={i} className="px-3 py-1 bg-muted border rounded-full text-sm font-medium flex items-center gap-1.5 group">
                    {cat}
                    <XIcon className="h-3 w-3 text-muted-foreground cursor-pointer hover:text-destructive transition opacity-0 group-hover:opacity-100" 
                      onClick={() => {
                         const n = dbCategories?.filter(c => c !== cat) ?? [];
                         toast.promise(setSetting({ key: "template_categories", value: JSON.stringify(n) }), { loading: "Removing", success: "Removed!" });
                      }}
                    />
                  </span>
                ))}
              </div>
            </div>

            {/* Asset Categories */}
            <div className="p-6 border-2 rounded-xl bg-background shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base flex items-center"><ImageIcon className="h-4 w-4 mr-1.5" />Asset Categories</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Define categories for stickers, shapes, and photos (e.g. 3D, Graphics, Shapes).</p>
                </div>
              </div>
              <div className="flex gap-2 max-w-sm">
                <Input placeholder="e.g. 3D Graphics" value={newAssetCat} onChange={e => setNewAssetCat(e.target.value)} />
                <Button onClick={() => {
                  if(!newAssetCat) return;
                  const newCats = [...(dbAssetCategories ?? []), newAssetCat];
                  toast.promise(setSetting({ key: "asset_categories", value: JSON.stringify(newCats) }), { loading: "Saving", success: "Added!" });
                  setNewAssetCat("");
                }}><Plus className="h-4 w-4 mr-1"/>Add</Button>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {(dbAssetCategories ?? ["photo", "sticker", "element", "icon"]).map((cat, i) => (
                  <span key={i} className="px-3 py-1 bg-muted border rounded-full text-sm font-medium flex items-center gap-1.5 group">
                    {cat}
                    <XIcon className="h-3 w-3 text-muted-foreground cursor-pointer hover:text-destructive transition opacity-0 group-hover:opacity-100" 
                      onClick={() => {
                         const n = (dbAssetCategories ?? ["photo", "sticker", "element", "icon"]).filter(c => c !== cat);
                         toast.promise(setSetting({ key: "asset_categories", value: JSON.stringify(n) }), { loading: "Removing", success: "Removed!" });
                      }}
                    />
                  </span>
                ))}
              </div>
            </div>

            {/* Canvas Sizes */}
            <div className="p-6 border-2 rounded-xl bg-background shadow-sm space-y-4">
              <div>
                <h3 className="font-bold text-base flex items-center"><Presentation className="h-4 w-4 mr-1.5" />Canvas Pre-set Sizes</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Control the standard array of sizes shown in the Canva generator.</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-2 bg-muted/50 p-4 rounded-xl border">
                <Input placeholder="ID (slug)" value={newSize.id} onChange={e => setNewSize(prev => ({ ...prev, id: e.target.value }))} className="bg-background"/>
                <Input placeholder="Label" value={newSize.label} onChange={e => setNewSize(prev => ({ ...prev, label: e.target.value }))} className="col-span-2 bg-background"/>
                <Input type="number" placeholder="Width" value={newSize.w} onChange={e => setNewSize(prev => ({ ...prev, w: Number(e.target.value) }))} className="bg-background"/>
                <Input type="number" placeholder="Height" value={newSize.h} onChange={e => setNewSize(prev => ({ ...prev, h: Number(e.target.value) }))} className="bg-background"/>
                <Button className="w-full" onClick={() => {
                   if (!newSize.id) return toast.error("ID needed");
                   const arr = [...(dbSizes ?? []), newSize];
                   toast.promise(setSetting({ key: "canvas_sizes", value: JSON.stringify(arr) }), { loading:"Saving", success:"Added Size!" });
                }}><Plus className="h-4 w-4"/></Button>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                {(dbSizes ?? []).map((s: any) => (
                  <div key={s.id} className="border p-3 rounded-lg flex items-center justify-between bg-primary/5">
                    <div>
                      <p className="font-bold text-xs uppercase">{s.label}</p>
                      <p className="text-[10px] text-muted-foreground">{s.w}x{s.h} • {s.id}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => {
                      const arr = dbSizes?.filter(sz => sz.id !== s.id);
                      toast.promise(setSetting({ key: "canvas_sizes", value: JSON.stringify(arr) }), { loading:"Saving", success:"Removed Size!" });
                    }}>
                      <Trash className="h-3 w-3"/>
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Colors */}
            <div className="p-6 border-2 rounded-xl bg-background shadow-sm space-y-4">
              <div>
                <h3 className="font-bold text-base flex items-center"><Star className="h-4 w-4 mr-1.5" />Color Palettes</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Control the color generation themes for NotoX Canvas.</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-2 bg-muted/50 p-4 rounded-xl border">
                <Input placeholder="ID" value={newPalette.id} onChange={e => setNewPalette(prev => ({ ...prev, id: e.target.value}))} />
                <Input placeholder="Label" value={newPalette.label} onChange={e => setNewPalette(prev => ({ ...prev, label: e.target.value}))} />
                <Input type="color" className="h-9 w-full px-1" value={newPalette.bg} onChange={e => setNewPalette(prev => ({ ...prev, bg: e.target.value}))} title="Background" />
                <Input type="color" className="h-9 w-full px-1" value={newPalette.text} onChange={e => setNewPalette(prev => ({ ...prev, text: e.target.value}))} title="Text" />
                <Input type="color" className="h-9 w-full px-1" value={newPalette.accent} onChange={e => setNewPalette(prev => ({ ...prev, accent: e.target.value}))} title="Accent" />
                <Button className="w-full" onClick={() => {
                   if (!newPalette.id) return toast.error("ID needed");
                   const arr = [...(dbPalettes ?? []), newPalette];
                   toast.promise(setSetting({ key: "canvas_palettes", value: JSON.stringify(arr) }), { loading:"Saving", success:"Added Palette!" });
                }}><Plus className="h-4 w-4"/></Button>
              </div>
               <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
                {(dbPalettes ?? []).map((p: any) => (
                  <div key={p.id} className="relative rounded-lg h-16 border flex flex-col justify-end p-2 overflow-hidden group" style={{ background: p.bg }}>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                    <p className="text-[10px] font-bold z-10 break-words" style={{ color: p.text }}>{p.label}</p>
                    <div className="absolute top-1 left-1 w-2 h-2 rounded-full" style={{ background: p.accent }}></div>
                    <Button variant="ghost" size="icon" className="h-5 w-5 absolute top-1 right-1 opacity-0 group-hover:opacity-100 bg-black/40 hover:bg-destructive/80 text-white" onClick={() => {
                      const arr = dbPalettes?.filter(pz => pz.id !== p.id);
                      toast.promise(setSetting({ key: "canvas_palettes", value: JSON.stringify(arr) }), { loading:"Saving", success:"Removed Palette!" });
                    }}>
                      <Trash className="h-3 w-3"/>
                    </Button>
                  </div>
                ))}
              </div>
            </div>
            {/* Whiteboard Features */}
            <div className="p-6 border-2 rounded-xl bg-background shadow-sm space-y-6 mt-10">
              <div>
                <h3 className="font-bold text-base flex items-center"><Presentation className="h-4 w-4 mr-1.5" />Board Feature Flags</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Toggle advanced board capabilities for the Whiteboard editor.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { id: "prototype", label: "Prototype", icon: Smartphone },
                  { id: "diagram", label: "Diagramming", icon: GitFork },
                  { id: "table", label: "Tables", icon: TableIcon },
                  { id: "timeline", label: "Timeline", icon: Clock },
                  { id: "kanban", label: "Kanban", icon: Columns },
                  { id: "doc", label: "Doc", icon: FileText },
                  { id: "slide", label: "Slides", icon: Presentation },
                ].map((feature) => {
                  const isEnabled = dbBoardFeatures?.[feature.id] ?? true;
                  return (
                    <div 
                      key={feature.id} 
                      className={cn(
                        "flex items-center justify-between p-4 rounded-xl border-2 transition-all cursor-pointer group",
                        isEnabled ? "border-primary/40 bg-primary/5 shadow-sm" : "border-muted bg-muted/20 opacity-70 hover:opacity-100"
                      )}
                      onClick={() => {
                        const updated = { ...(dbBoardFeatures ?? {}), [feature.id]: !isEnabled };
                        toast.promise(
                          setSetting({ key: "board_feature_flags", value: JSON.stringify(updated) }), 
                          { loading: "Updating...", success: `${feature.label} ${!isEnabled ? "Enabled" : "Disabled"}`, error: "Failed" }
                        );
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "p-2 rounded-lg",
                          isEnabled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                        )}>
                          <feature.icon className="h-4 w-4" />
                        </div>
                        <span className="font-bold text-sm">{feature.label}</span>
                      </div>
                      <div className={cn(
                        "h-6 w-6 rounded-full flex items-center justify-center transition-all border-2",
                        isEnabled ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground/30"
                      )}>
                        {isEnabled && <CheckCircle2 className="h-3.5 w-3.5" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* ── Dynamic Asset Library Section ── */}
        {activeSection === "dynamic-shapes" && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="pb-6 border-b">
              <h2 className="text-3xl font-bold tracking-tight flex items-center mb-1 text-primary">Dynamic Asset Library</h2>
              <p className="text-sm text-muted-foreground">Manage searchable SVG shapes and elements across all editors (Miro, Canva, Notion).</p>
              
              <div className="flex gap-2 mt-6">
                {[
                  { id: "miro", label: "Miro Board", icon: Presentation },
                  { id: "canva", label: "Canva Design", icon: Layout },
                  { id: "notion", label: "Notion Docs", icon: FileText },
                ].map(app => (
                  <Button
                    key={app.id}
                    variant={shapeFilterApp === app.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setShapeFilterApp(app.id as any);
                      setSelectedShapeCategory(null);
                    }}
                    className="rounded-full gap-2 px-4 shadow-sm"
                  >
                    <app.icon className="h-4 w-4" />
                    {app.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="p-6 border-2 rounded-xl bg-background shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base flex items-center"><GitFork className="h-4 w-4 mr-1.5" />Shape Categories</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Organize shapes by world or application context.</p>
                </div>
              </div>
              
              <div className="flex gap-2 items-end">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Category Name</Label>
                  <Input 
                    placeholder="e.g. Google Cloud" 
                    value={newCat} 
                    onChange={e => setNewCat(e.target.value)} 
                    className="max-w-[200px]"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">App Context</Label>
                  <select 
                    value={newCatAppType} 
                    onChange={e => setNewCatAppType(e.target.value as any)}
                    className="h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="miro">Miro (Board)</option>
                    <option value="canva">Canva (Design)</option>
                    <option value="notion">Notion (Docs)</option>
                  </select>
                </div>
                <Button onClick={() => {
                    if (!newCat) return;
                    const promise = createCategory({ name: newCat, appType: newCatAppType });
                    toast.promise(promise, { loading: "Saving...", success: "Category Added!", error: "Failed" });
                    setNewCat("");
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Category
                </Button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
                {shapeCategories?.map(cat => (
                  <div 
                    key={cat._id} 
                    onClick={() => setSelectedShapeCategory(cat._id as any)}
                    className={cn(
                      "p-4 border rounded-xl flex flex-col gap-y-2 group relative cursor-pointer hover:border-primary transition-all",
                      selectedShapeCategory === cat._id ? "bg-primary/5 border-primary ring-1 ring-primary" : "bg-muted/20"
                    )}
                  >
                    <span className="font-bold text-sm tracking-tight">{cat.name}</span>
                    <span className="text-[10px] uppercase font-bold text-primary leading-none">{cat.appType}</span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-destructive hover:bg-destructive/10"
                      onClick={(e) => {
                        e.stopPropagation();
                        toast.promise(removeCategory({ id: cat._id as any }), { loading: "Deleting...", success: "Deleted!", error: "Failed" });
                      }}
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {selectedShapeCategory && (
              <div className="p-6 border-2 rounded-xl bg-background shadow-sm space-y-6">
                <div className="flex items-center justify-between pb-4 border-b">
                  <div>
                    <h3 className="font-bold text-base flex items-center">
                      Shapes in <span className="text-primary ml-1.5">{shapeCategories?.find(c => c._id === selectedShapeCategory)?.name}</span>
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Manage individual shape assets in this category.</p>
                  </div>
                  <Button onClick={() => setIsAddingShape(true)} variant="default" size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Register New Shape
                  </Button>
                </div>

                <div className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-8 gap-4">
                  {shapesInCategory?.map(shape => (
                    <div key={shape._id} className="group relative aspect-square border rounded-xl bg-muted/5 flex items-center justify-center p-3 hover:border-primary transition-all">
                       <div className="w-full h-full flex items-center justify-center opacity-70 group-hover:opacity-100 transition-opacity">
                          <svg
                            viewBox={`0 0 ${shape.defaultWidth} ${shape.defaultHeight}`}
                            className="w-full h-full text-foreground fill-none stroke-current"
                            dangerouslySetInnerHTML={{ __html: shape.svgData }}
                          />
                       </div>
                       <p className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[10px] font-bold text-muted-foreground truncate w-[90%] text-center">
                         {shape.name}
                       </p>
                       <Button 
                        variant="destructive" 
                        size="icon" 
                        className="h-6 w-6 absolute -top-2 -right-2 rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-md"
                        onClick={() => toast.promise(api.shapes.deleteShape({ id: shape._id } as any), { loading: "Deleting...", success: "Deleted", error: "Failed" })}
                       >
                         <Trash className="h-3 w-3" />
                       </Button>
                    </div>
                  ))}
                  {shapesInCategory?.length === 0 && (
                    <div className="col-span-full py-8 text-center text-muted-foreground">
                      <p className="text-sm">No shapes found in this category.</p>
                      <Button variant="link" size="sm" onClick={() => setIsAddingShape(true)}>Add your first shape</Button>
                    </div>
                  )}
                </div>
              </div>
            )}

            <Dialog open={isAddingShape} onOpenChange={setIsAddingShape}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Register New Shape</DialogTitle>
                  <DialogDescription>
                    Add a custom SVG-based shape to the global library.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-1.5">
                    <Label>Shape Name</Label>
                    <Input 
                      placeholder="e.g. Cloud Icon" 
                      value={newShape.name}
                      onChange={e => setNewShape(s => ({ ...s, name: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>SVG Data (Inner HTML)</Label>
                    <textarea 
                      className="w-full h-32 p-3 text-xs font-mono border rounded-md focus:outline-primary bg-muted/20"
                      placeholder='<rect x="0" y="0" width="100" height="100" rx="10" />'
                      value={newShape.svgData}
                      onChange={e => setNewShape(s => ({ ...s, svgData: e.target.value }))}
                    />
                    <p className="text-[10px] text-muted-foreground italic">Provide the SVG elements only, no &lt;svg&gt; wrapper tag.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Default Width</Label>
                      <Input 
                        type="number"
                        value={newShape.defaultWidth}
                        onChange={e => setNewShape(s => ({ ...s, defaultWidth: parseInt(e.target.value) }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Default Height</Label>
                      <Input 
                        type="number"
                        value={newShape.defaultHeight}
                        onChange={e => setNewShape(s => ({ ...s, defaultHeight: parseInt(e.target.value) }))}
                      />
                    </div>
                  </div>
                  <Button 
                    className="w-full h-11 font-bold rounded-xl"
                    onClick={() => {
                      if (!newShape.name || !newShape.svgData) return;
                      const promise = createShape({
                        ...newShape,
                        categoryId: selectedShapeCategory as any,
                      });
                      toast.promise(promise, {
                        loading: "Registering shape...",
                        success: "Shape registered successfully!",
                        error: "Failed to register shape."
                      });
                      setIsAddingShape(false);
                      setNewShape({ name: "", svgData: "", defaultWidth: 100, defaultHeight: 100 });
                    }}
                  >
                    Register Shape
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
