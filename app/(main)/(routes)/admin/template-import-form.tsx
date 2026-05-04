"use client";

import { useState, useRef } from "react";
import JSZip from "jszip";
import { Upload, FileJson, Link as LinkIcon, CheckCircle, XCircle, BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { nanoid } from "nanoid";

import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { parseMarkdownToBlockNote } from "@/lib/template-utils";

// ─── Community Bookmark Presets ───────────────────────────────────────────────
const URL_PRESETS = [
  {
    id: "notion-starter",
    label: "Notion Starter Pack",
    icon: "📄",
    desc: "15 productivity templates (meetings, OKRs, journals, bug reports...)",
    count: 15,
    url: null as string | null, // use local lib instead
    localFn: async () => {
      const { templates } = await import("@/lib/templates");
      return templates.map(t => ({
        title: t.name,
        type: "notion",
        category: "General",
        thumbnailUrl: "",
        content: t.content,
      }));
    },
  },
  {
    id: "canvas-social",
    label: "Social Media Canvas Pack",
    icon: "📸",
    desc: "Pre-built Instagram, YouTube, Banner and Poster Fabric.js templates",
    count: 6,
    url: null as string | null,
    localFn: async () => {
      const sizes = [
        { id: "ig", label: "Instagram Post", w: 1080, h: 1080 },
        { id: "pres", label: "Presentation 16:9", w: 1920, h: 1080 },
        { id: "poster", label: "Portrait Poster", w: 794, h: 1123 },
        { id: "youtube", label: "YouTube Thumbnail", w: 1280, h: 720 },
        { id: "banner", label: "Wide Banner", w: 1200, h: 400 },
        { id: "square", label: "Square Card", w: 800, h: 800 },
      ];
      const palettes = [
        { bg: "#1e1e2e", text: "#cdd6f4", accent: "#cba6f7" },
        { bg: "#023e8a", text: "#ffffff", accent: "#48cae4" },
      ];
      return sizes.map((s, i) => {
        const p = palettes[i % palettes.length];
        const cx = s.w / 2, cy = s.h / 2;
        const obj = {
          version: "7.3.1",
          objects: [
            { type: "rect", version: "7.3.1", originX: "center", originY: "center", left: cx, top: cy, width: s.w, height: s.h, fill: p.bg, name: "clip", selectable: false, hasControls: false },
            { type: "textbox", version: "7.3.1", originX: "center", originY: "center", left: cx, top: cy, width: s.w * 0.7, text: s.label, fontSize: Math.round(s.h * 0.07), fontWeight: "bold", textAlign: "center", fill: p.text, fontFamily: "Arial" },
          ],
        };
        return { title: s.label, type: "canvas", category: "Social Media", thumbnailUrl: "", content: JSON.stringify(obj) };
      });
    },
  },
  {
    id: "board-starter",
    label: "Whiteboard Starter Kit",
    icon: "🗂️",
    desc: "Kanban, Brainstorm, Flowchart, Timeline, and Empty board templates",
    count: 5,
    url: null as string | null,
    localFn: async () => {
      const presets = [
        { id: "empty", label: "Empty Board", category: "Collaboration" },
        { id: "brainstorm", label: "Brainstorm Grid", category: "Ideation" },
        { id: "kanban", label: "Kanban Board", category: "Project Management" },
        { id: "flowchart", label: "Simple Flowchart", category: "Planning" },
        { id: "timeline", label: "Timeline", category: "Planning" },
      ];

      const makeId = () => Math.random().toString(36).slice(2, 8);
      const hexToRgb = (hex: string) => ({ r: parseInt(hex.slice(1, 3), 16), g: parseInt(hex.slice(3, 5), 16), b: parseInt(hex.slice(5, 7), 16) });

      return presets.map(p => {
        const items: Array<{ id: string; layer: any }> = [];
        if (p.id === "brainstorm") {
          const fills = ["#fde68a", "#a7f3d0", "#bfdbfe", "#fca5a5"];
          const labels = ["Problem Space", "Ideas", "Opportunities", "Actions"];
          [[100,100],[520,100],[100,380],[520,380]].forEach(([x, y], i) => {
            const id = makeId();
            items.push({ id, layer: { type: 4, x, y, width: 160, height: 120, fill: hexToRgb(fills[i]), value: labels[i] } });
          });
        } else if (p.id === "kanban") {
          ["To Do","In Progress","Done"].forEach((col, i) => {
            const x = 60 + i * 260;
            const bgId = makeId(); const txtId = makeId();
            items.push({ id: bgId, layer: { type: 1, x, y: 60, width: 240, height: 460, fill: hexToRgb(["#e0e7ff","#fef3c7","#d1fae5"][i]) } });
            items.push({ id: txtId, layer: { type: 5, x: x+10, y: 70, width: 220, height: 36, fill: hexToRgb("#1e1e1e"), value: col } });
            for (let j = 0; j < 3; j++) {
              const id = makeId();
              items.push({ id, layer: { type: 4, x: x+10, y: 120+j*130, width: 160, height: 120, fill: hexToRgb("#ffffff"), value: `Task ${j+1}` } });
            }
          });
        } else if (p.id === "flowchart") {
          ["Start","Process","Decision?","End"].forEach((label, i) => {
            const id = makeId();
            items.push({ id, layer: { type: 4, x: 300, y: 60+i*150, width: 160, height: 100, fill: hexToRgb("#e0e7ff"), value: label } });
          });
        } else if (p.id === "timeline") {
          ["Q1: Research","Q2: Build","Q3: Launch","Q4: Grow"].forEach((label, i) => {
            const id = makeId(); const lineId = makeId();
            items.push({ id, layer: { type: 4, x: 80+i*220, y: 200, width: 160, height: 100, fill: hexToRgb("#fde68a"), value: label } });
            items.push({ id: lineId, layer: { type: 1, x: 76+i*220, y: 195, width: 168, height: 4, fill: hexToRgb("#6366f1") } });
          });
        }
        const layers: Record<string, any> = {};
        const layerIds: string[] = [];
        for (const { id, layer } of items) { layers[id] = layer; layerIds.push(id); }
        return { title: p.label, type: "board", category: p.category, thumbnailUrl: "", content: JSON.stringify({ layers, layerIds }) };
      });
    },
  },
];

// ─── Category Select Helper ────────────────────────────────────────────────────
const CategorySelect = ({
  value,
  onChange,
  type,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  type?: string;
  disabled?: boolean;
}) => {
  const allCategories = useQuery((api as any).admin.getSystemSetting, { key: "template_categories" }) as string[] | null;
  const cats = allCategories ?? ["General", "Marketing", "Education", "Business", "Personal"];
  return (
    <select
      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      value={value}
      onChange={e => onChange(e.target.value)}
      disabled={disabled}
    >
      {cats.map(c => <option key={c} value={c}>{c}</option>)}
    </select>
  );
};

// ─── SVG → Fabric.js canvas JSON ──────────────────────────────────────────────
async function svgToCanvasJson(svgText: string, name: string): Promise<string> {
  const fabric = await import("fabric");
  
  try {
    const { objects, options } = await fabric.loadSVGFromString(svgText);
    
    const validObjects = objects.filter((o) => o !== null);
    
    if (validObjects.length === 0) {
      throw new Error("No SVG objects parsed");
    }

    const obj = fabric.util.groupSVGElements(validObjects as any[], options);
    obj.set({
      originX: "center",
      originY: "center",
      left: 540,
      top: 540,
      name: `svg_group_${name}`
    });

    const maxDim = Math.max(obj.width || 1, obj.height || 1);
    const scale = 800 / maxDim;
    obj.scale(scale);

    return JSON.stringify({
      version: "7.3.1",
      objects: [obj.toObject(["name"])]
    });
  } catch (error) {
    console.error("SVG import error:", error);
    const cx = 540, cy = 540;
    return JSON.stringify({
      version: "7.3.1",
      objects: [{ type: "rect", version: "7.3.1", originX: "center", originY: "center", left: cx, top: cy, width: 1080, height: 1080, fill: "#ffffff", name: "clip", selectable: false }]
    });
  }
}

interface TemplateCandidate {
  id: string;
  title: string;
  type: string;
  category: string;
  thumbnailUrl: string;
  content: string;
  include: boolean;
  status: "pending" | "success" | "error";
  errorMessage?: string;
}

export const TemplateImportForm = ({
  onClose,
  onComplete,
}: {
  onClose: () => void;
  onComplete: () => void;
}) => {
  const [activeTab, setActiveTab] = useState<"single" | "bulk">("single");
  const createTemplate = useMutation((api as any).admin.createSystemTemplate);

  // Single Import State
  const [singleData, setSingleData] = useState({ title: "", type: "notion", category: "", thumbnailUrl: "", content: "" });
  const [singleSourceTab, setSingleSourceTab] = useState<"paste" | "upload">("paste");

  // Bulk Import State
  const [bulkInputType, setBulkInputType] = useState<"zip" | "json" | "url">("zip");
  const [bulkUrl, setBulkUrl] = useState("");
  const [candidates, setCandidates] = useState<TemplateCandidate[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [loadingPresetId, setLoadingPresetId] = useState<string | null>(null);

  const handleSingleSubmit = async () => {
    if (!singleData.title.trim()) { toast.error("Title is required."); return; }
    if (!singleData.content.trim()) { toast.error("Content is required."); return; }
    if (singleData.type !== "notion") {
      try { JSON.parse(singleData.content); } catch { toast.error("Invalid JSON content."); return; }
    }
    try {
      await createTemplate({
        title: singleData.title, type: singleData.type, content: singleData.content,
        category: singleData.category || "General",
        thumbnailUrl: singleData.thumbnailUrl || undefined,
        icon: singleData.type === "canvas" ? "🎨" : singleData.type === "board" ? "🗂️" : "📄",
      });
      toast.success("Template imported successfully!");
      onComplete();
    } catch { toast.error("Failed to import template"); }
  };

  const handleSingleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      // auto-detect MD and convert
      if (file.name.endsWith(".md")) {
        setSingleData(prev => ({ ...prev, content: parseMarkdownToBlockNote(result), type: "notion" }));
        toast.success("Markdown parsed and converted to BlockNote format.");
      } else {
        setSingleData(prev => ({ ...prev, content: result }));
      }
    };
    reader.readAsText(file);
  };

  const parseJsonArray = (jsonString: string) => {
    try {
      const arr = JSON.parse(jsonString);
      if (!Array.isArray(arr)) throw new Error("Root is not an array");
      const c = arr.map((item: any) => ({
        id: nanoid(),
        title: item.title || "Untitled",
        type: item.type || "notion",
        category: item.category || "General",
        thumbnailUrl: item.thumbnailUrl || "",
        content: typeof item.content === "string" ? item.content : JSON.stringify(item.content),
        include: true,
        status: "pending" as const,
      }));
      setCandidates(c);
      toast.success(`Parsed ${c.length} templates`);
    } catch { toast.error("Failed to parse JSON array."); }
  };

  const handleFetchUrl = async () => {
    if (!bulkUrl) return;
    try {
      const res = await fetch(bulkUrl);
      if (!res.ok) throw new Error("Non-200 response");
      parseJsonArray(await res.text());
    } catch (e) { toast.error("Failed to fetch: " + (e as any).message); }
  };

  const handleLoadPreset = async (preset: typeof URL_PRESETS[0]) => {
    setLoadingPresetId(preset.id);
    try {
      let items: any[];
      if (preset.localFn) {
        items = await preset.localFn();
      } else {
        const res = await fetch(preset.url!);
        if (!res.ok) throw new Error("Non-200");
        items = await res.json();
      }
      const c: TemplateCandidate[] = items.map(item => ({
        id: nanoid(),
        title: item.title || "Untitled",
        type: item.type || "notion",
        category: item.category || "General",
        thumbnailUrl: item.thumbnailUrl || "",
        content: item.content,
        include: true,
        status: "pending" as const,
      }));
      setCandidates(c);
      setShowPresets(false);
      toast.success(`Loaded ${c.length} templates from "${preset.label}"`);
    } catch (e) {
      toast.error("Failed to load preset: " + (e as any).message);
    } finally {
      setLoadingPresetId(null);
    }
  };

  const handleZipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const zip = new JSZip();
      const loaded = await zip.loadAsync(file);
      const newCandidates: TemplateCandidate[] = [];

      for (const [path, zipObj] of Object.entries(loaded.files)) {
        if (zipObj.dir) continue;
        const parts = path.split("/");
        const folderCategory = parts.length > 1 ? parts[0] : "General";
        const name = parts[parts.length - 1];

        if (name.endsWith(".json")) {
          const content = await zipObj.async("string");
          newCandidates.push({
            id: nanoid(), title: name.replace(".json", ""),
            type: "notion", category: folderCategory, thumbnailUrl: "", content,
            include: true, status: "pending",
          });
        } else if (name.endsWith(".md")) {
          const raw = await zipObj.async("string");
          const content = parseMarkdownToBlockNote(raw);
          newCandidates.push({
            id: nanoid(), title: name.replace(".md", ""),
            type: "notion", category: folderCategory, thumbnailUrl: "", content,
            include: true, status: "pending",
          });
        } else if (name.toLowerCase().endsWith(".svg")) {
          const svgText = await zipObj.async("string");
          const content = await svgToCanvasJson(svgText, name.replace(".svg", ""));
          newCandidates.push({
            id: nanoid(), title: name.replace(".svg", ""),
            type: "canvas", category: folderCategory, thumbnailUrl: "", content,
            include: true, status: "pending",
          });
        }
      }

      if (newCandidates.length === 0) {
        toast.error("No .json, .md, or .svg files found in ZIP.");
        return;
      }
      setCandidates(newCandidates);
      const svgCount = newCandidates.filter(c => c.type === "canvas").length;
      const mdCount = newCandidates.filter(c => c.type === "notion").length;
      toast.success(
        `Found ${newCandidates.length} templates: ${mdCount} Notion, ${svgCount} Canvas (SVG)`
      );
    } catch { toast.error("Failed to read ZIP file."); }
  };

  const handleBulkImport = async () => {
    const toImport = candidates.filter(c => c.include);
    if (toImport.length === 0) return;
    setIsProcessing(true);
    let successCount = 0, failCount = 0;
    for (const c of toImport) {
      try {
        await createTemplate({
          title: c.title, type: c.type, content: c.content,
          category: c.category || "General",
          thumbnailUrl: c.thumbnailUrl || undefined,
          icon: c.type === "canvas" ? "🎨" : c.type === "board" ? "🗂️" : "📄",
        });
        successCount++;
        setCandidates(prev => prev.map(p => p.id === c.id ? { ...p, status: "success" } : p));
      } catch (err) {
        failCount++;
        setCandidates(prev => prev.map(p => p.id === c.id ? { ...p, status: "error", errorMessage: "Failed to create" } : p));
      }
    }
    setIsProcessing(false);
    toast.success(`Done: ${successCount} succeeded, ${failCount} failed.`);
    if (failCount === 0) setTimeout(onComplete, 1200);
  };

  return (
    <div className="bg-background border rounded-xl overflow-hidden shadow-lg mb-8 animate-in slide-in-from-top-4 duration-300">
      {/* Tabs */}
      <div className="flex items-center border-b">
        <button onClick={() => setActiveTab("single")} className={`flex-1 py-3 px-4 text-sm font-medium transition ${activeTab === "single" ? "bg-muted text-foreground border-b-2 border-primary" : "text-muted-foreground hover:bg-muted/50"}`}>
          Single Import
        </button>
        <button onClick={() => setActiveTab("bulk")} className={`flex-1 py-3 px-4 text-sm font-medium border-l transition ${activeTab === "bulk" ? "bg-muted text-foreground border-b-2 border-primary" : "text-muted-foreground hover:bg-muted/50"}`}>
          Bulk Import
        </button>
      </div>

      <div className="p-6">
        {/* ── Single Import ── */}
        {activeTab === "single" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Template Title <span className="text-red-500">*</span></Label>
                <Input value={singleData.title} onChange={e => setSingleData(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Daily Standup" />
              </div>
              <div className="space-y-2">
                <Label>Type <span className="text-red-500">*</span></Label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" value={singleData.type} onChange={e => setSingleData(p => ({ ...p, type: e.target.value }))}>
                  <option value="notion">Notion</option>
                  <option value="canvas">Canvas</option>
                  <option value="board">Whiteboard</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <CategorySelect
                  value={singleData.category || "General"}
                  onChange={v => setSingleData(p => ({ ...p, category: v }))}
                  type={singleData.type}
                />
              </div>
              <div className="space-y-2">
                <Label>Thumbnail URL</Label>
                <Input value={singleData.thumbnailUrl} onChange={e => setSingleData(p => ({ ...p, thumbnailUrl: e.target.value }))} placeholder="https://..." />
              </div>
            </div>
            {singleData.thumbnailUrl && (
              <div className="p-2 border rounded-md inline-block">
                <p className="text-xs text-muted-foreground mb-1 font-semibold uppercase">Preview</p>
                <img src={singleData.thumbnailUrl} alt="Preview" className="h-20 object-contain" onError={e => (e.currentTarget.style.display = "none")} />
              </div>
            )}

            <div className="border border-muted-foreground/20 rounded-xl overflow-hidden">
              <div className="flex bg-muted/30">
                {["paste", "upload"].map(tab => (
                  <button key={tab} onClick={() => setSingleSourceTab(tab as any)} className={`px-4 py-2 text-xs font-semibold uppercase transition ${singleSourceTab === tab ? "bg-background border-b-2 border-primary" : "text-muted-foreground hover:bg-muted"}`}>
                    {tab === "paste" ? "Paste JSON" : "Upload File"}
                  </button>
                ))}
              </div>
              <div className="p-4 bg-background">
                {singleSourceTab === "paste" ? (
                  <Textarea placeholder="Paste template JSON or BlockNote content array here..." className="font-mono text-xs min-h-[150px]" value={singleData.content} onChange={e => setSingleData(p => ({ ...p, content: e.target.value }))} />
                ) : (
                  <div className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 gap-2">
                    <p className="text-xs text-muted-foreground">Accepts <strong>.json</strong>, <strong>.md</strong> (auto-converted to BlockNote)</p>
                    <Input type="file" accept=".json,.md" onChange={handleSingleUpload} className="max-w-xs" />
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={onClose}>Cancel</Button>
              <Button onClick={handleSingleSubmit}>Import Template</Button>
            </div>
          </div>
        )}

        {/* ── Bulk Import ── */}
        {activeTab === "bulk" && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "zip", label: "Upload ZIP" },
                { id: "json", label: "JSON Array File" },
                { id: "url", label: "Import from URL" },
              ].map(b => (
                <Button key={b.id} variant={bulkInputType === b.id ? "default" : "outline"} onClick={() => setBulkInputType(b.id as any)} size="sm">
                  {b.label}
                </Button>
              ))}
            </div>

            {bulkInputType === "zip" && (
              <div className="border-2 border-dashed p-8 rounded-xl flex flex-col items-center justify-center gap-3">
                <Upload className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground text-center">
                  Drop a ZIP containing <code>.json</code>, <code>.md</code>, or <code>.svg</code> files.<br />
                  <span className="text-xs">Folder names become categories. SVGs auto-convert to Canvas templates.</span>
                </p>
                <Label htmlFor="zipUpload" className="cursor-pointer bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 text-sm">
                  Select ZIP Archive
                </Label>
                <Input id="zipUpload" type="file" className="hidden" accept=".zip" onChange={handleZipUpload} />
              </div>
            )}

            {bulkInputType === "json" && (
              <div className="border-2 border-dashed p-8 rounded-xl flex flex-col items-center justify-center gap-3">
                <FileJson className="h-8 w-8 text-muted-foreground" />
                <p className="text-xs text-muted-foreground">A JSON array of objects with <code>title</code>, <code>type</code>, <code>content</code>, <code>category</code> fields.</p>
                <Label htmlFor="jsonArrUpload" className="cursor-pointer bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 text-sm">
                  Select JSON File
                </Label>
                <Input id="jsonArrUpload" type="file" className="hidden" accept=".json" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = ev => parseJsonArray(ev.target?.result as string);
                  reader.readAsText(file);
                }} />
              </div>
            )}

            {bulkInputType === "url" && (
              <div className="space-y-4">
                <div className="flex gap-2 items-end">
                  <div className="flex-1 space-y-1.5">
                    <Label>URL endpoint returning a JSON array of templates</Label>
                    <Input value={bulkUrl} onChange={e => setBulkUrl(e.target.value)} placeholder="https://raw.githubusercontent.com/…/templates.json" />
                  </div>
                  <Button onClick={handleFetchUrl} disabled={!bulkUrl}><LinkIcon className="h-4 w-4 mr-2" />Fetch</Button>
                </div>

                {/* Community Presets Panel */}
                <div className="border rounded-xl overflow-hidden">
                  <button
                    onClick={() => setShowPresets(v => !v)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-muted/40 hover:bg-muted/70 transition text-sm font-medium"
                  >
                    <span className="flex items-center gap-2"><BookOpen className="h-4 w-4" /> Community Template Presets</span>
                    {showPresets ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  {showPresets && (
                    <div className="divide-y">
                      {URL_PRESETS.map(p => (
                        <div key={p.id} className="flex items-center gap-4 px-4 py-3 bg-background hover:bg-muted/20 transition">
                          <span className="text-2xl">{p.icon}</span>
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-sm">{p.label}</div>
                            <div className="text-xs text-muted-foreground">{p.desc}</div>
                          </div>
                          <span className="text-xs bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full whitespace-nowrap">{p.count} templates</span>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={loadingPresetId === p.id}
                            onClick={() => handleLoadPreset(p)}
                          >
                            {loadingPresetId === p.id ? "Loading…" : "Load"}
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Candidate Review Table */}
            {candidates.length > 0 && (
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-muted px-4 py-2 text-sm font-semibold flex items-center justify-between">
                  <span>Review Candidates ({candidates.length})</span>
                  <div className="flex items-center gap-3">
                    <button className="text-xs text-muted-foreground hover:text-foreground" onClick={() => setCandidates(p => p.map(c => ({ ...c, include: true })))}>Select All</button>
                    <button className="text-xs text-muted-foreground hover:text-foreground" onClick={() => setCandidates(p => p.map(c => ({ ...c, include: false })))}>Deselect All</button>
                    {isProcessing && <span className="animate-pulse text-primary text-xs">Importing…</span>}
                  </div>
                </div>
                <div className="overflow-x-auto max-h-72">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-muted/50 text-xs uppercase text-muted-foreground sticky top-0">
                      <tr>
                        <th className="px-3 py-2">✓</th>
                        <th className="px-3 py-2">St.</th>
                        <th className="px-3 py-2">Title</th>
                        <th className="px-3 py-2">Type</th>
                        <th className="px-3 py-2">Category</th>
                        <th className="px-3 py-2">Thumbnail URL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {candidates.map((c, idx) => (
                        <tr key={c.id} className={`border-b bg-background ${c.status === "success" ? "opacity-60" : ""}`}>
                          <td className="px-3 py-2">
                            <input type="checkbox" checked={c.include} disabled={isProcessing || c.status === "success"} onChange={e => setCandidates(prev => prev.map((p, i) => i === idx ? { ...p, include: e.target.checked } : p))} />
                          </td>
                          <td className="px-3 py-2 w-8">
                            {c.status === "pending" && <span className="text-muted-foreground text-xs">–</span>}
                            {c.status === "success" && <CheckCircle className="h-4 w-4 text-green-500" />}
                            {c.status === "error" && <span title={c.errorMessage}><XCircle className="h-4 w-4 text-red-500" /></span>}
                          </td>
                          <td className="px-3 py-2">
                            <Input className="h-7 text-xs shadow-none bg-transparent" value={c.title} disabled={isProcessing} onChange={e => setCandidates(prev => prev.map((p, i) => i === idx ? { ...p, title: e.target.value } : p))} />
                          </td>
                          <td className="px-3 py-2">
                            <select className="h-7 text-xs rounded border px-2 bg-transparent" value={c.type} disabled={isProcessing} onChange={e => setCandidates(prev => prev.map((p, i) => i === idx ? { ...p, type: e.target.value } : p))}>
                              <option value="notion">Notion</option>
                              <option value="canvas">Canvas</option>
                              <option value="board">Whiteboard</option>
                            </select>
                          </td>
                          <td className="px-3 py-2">
                            <CategorySelect
                              value={c.category || "General"}
                              onChange={v => setCandidates(prev => prev.map((p, i) => i === idx ? { ...p, category: v } : p))}
                              type={c.type}
                              disabled={isProcessing}
                            />
                          </td>
                          <td className="px-3 py-2">
                            <Input className="h-7 text-xs shadow-none bg-transparent" placeholder="URL…" value={c.thumbnailUrl} disabled={isProcessing} onChange={e => setCandidates(prev => prev.map((p, i) => i === idx ? { ...p, thumbnailUrl: e.target.value } : p))} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="p-4 bg-muted/20 border-t flex justify-between items-center">
                  <Button variant="ghost" onClick={onClose} disabled={isProcessing}>Cancel</Button>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground">{candidates.filter(c => c.include).length} / {candidates.length} selected</span>
                    <Button disabled={isProcessing || candidates.filter(c => c.include).length === 0} onClick={handleBulkImport}>
                      Confirm Import
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
