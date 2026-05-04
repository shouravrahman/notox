import { v } from "convex/values";
import { mutation, internalMutation, query } from "./_generated/server";
import { Id } from "./_generated/dataModel";
import { templates as notionTemplates } from "../lib/templates";

// Advanced Premium Hiring Template (Canva-Grade)
const createHiringPremiumJson = (
  role: string = "GRAPHIC DESIGNER",
  email: string = "hello@reallygreatsite.com",
) => JSON.stringify({
  version: "5.3.0",
  objects: [
    // Background with Linear Gradient (Purple/Blue vibe)
    {
      type: "rect", left: 0, top: 0, width: 1200, height: 1600,
      fill: {
        type: "linear",
        coords: { x1: 0, y1: 0, x2: 1200, y2: 1600 },
        colorStops: [
          { offset: 0, color: "#d8b4fe" },
          { offset: 0.5, color: "#818cf8" },
          { offset: 1, color: "#4f46e5" }
        ]
      },
      selectable: false,
    },
    // Top Left Logo Placeholder
    {
        type: "textbox", left: 100, top: 80, width: 200,
        text: "FAUGET\nGRAPH", fontSize: 24, fontWeight: "bold", fill: "#ffffff"
    },
    // Top Right Handle
    {
        type: "textbox", left: 800, top: 80, width: 300,
        text: "@reallygreatsite", fontSize: 22, fontWeight: "500", fill: "#ffffff", textAlign: "right"
    },
    // MAIN TEXT: WE'RE
    {
      type: "textbox", left: 300, top: 400, width: 600,
      text: "WE'RE", fontSize: 120, fontWeight: "900", fontFamily: "Outfit",
      fill: "#ffffff", textAlign: "center", charSpacing: 100
    },
    // MAIN TEXT: HIRING (Slightly offset and larger)
    {
      type: "textbox", left: 100, top: 520, width: 1000,
      text: "HIRING", fontSize: 180, fontWeight: "900", fontFamily: "Outfit",
      fill: "#ffffff", textAlign: "center", shadow: { color: "rgba(0,0,0,0.1)", blur: 30 }
    },
    // Stylized Role (Script font)
    {
      type: "textbox", left: 100, top: 720, width: 1000,
      text: role, fontSize: 80, fontFamily: "Pacifico",
      fill: "#1e1b4b", textAlign: "center"
    },
    // Sparkles
    { type: "circle", left: 250, top: 350, radius: 10, fill: "#ffffff" },
    { type: "circle", left: 950, top: 750, radius: 15, fill: "#ffffff" },
    { type: "rect", left: 300, top: 850, width: 4, height: 20, fill: "#ffffff" },
    
    // Bottom Info
    {
      type: "textbox", left: 100, top: 1350, width: 1000,
      text: `Send your CV at:\n${email}`,
      fontSize: 24, fontFamily: "Inter", fontWeight: "italic",
      fill: "#ffffff", textAlign: "center"
    }
  ],
  background: "#f1f5f9"
});

// Standard premium generator with gradient support
const createDrawingJson = (title: string, subtitle: string, color: string = "#3b82f6", accent: string = "#10b981") => JSON.stringify({
  version: "5.3.0",
  objects: [
    {
      type: "rect", left: 0, top: 0, width: 1200, height: 1200,
      fill: {
        type: "linear",
        coords: { x1: 0, y1: 0, x2: 1200, y2: 1200 },
        colorStops: [
          { offset: 0, color: "#ffffff" },
          { offset: 1, color: "#f1f5f9" }
        ]
      },
      selectable: false,
    },
    {
      type: "rect", left: 100, top: 100, width: 1000, height: 800,
      fill: "#ffffff", shadow: { color: "rgba(0,0,0,0.1)", blur: 40 },
      rx: 40, ry: 40,
    },
    {
      type: "textbox",
      left: 150, top: 220, width: 700,
      text: title.toUpperCase(),
      fontSize: 80, fontWeight: "900", fontFamily: "Outfit",
      fill: color, lineHeight: 1,
    },
    {
      type: "textbox",
      left: 150, top: 400, width: 600,
      text: subtitle,
      fontSize: 32, fontWeight: "500", fontFamily: "Inter",
      fill: "#475569",
    },
    {
      type: "rect", left: 150, top: 550, width: 300, height: 70,
      fill: accent, rx: 15, ry: 15,
    },
    {
      type: "textbox", left: 200, top: 570, width: 200,
      text: "JOIN NOW", fontSize: 24, fontWeight: "bold", fill: "#ffffff", textAlign: "center"
    }
  ]
});

// Basic Liveblocks (Miro-like) JSON generator
const createBoardJson = (nodesCount: number = 3) => {
  const layers: Record<string, any> = {};
  const layerIds: string[] = [];

  for (let i = 0; i < nodesCount; i++) {
    const id = `node-${i}`;
    layers[id] = {
      type: 1, // RECTANGLE
      x: 100 + i * 250,
      y: 100,
      height: 100,
      width: 200,
      fill: { r: 59, g: 130, b: 246 },
    };
    layerIds.push(id);
  }

  return JSON.stringify({ layers, layerIds });
};

export const runIntelligentSeed = mutation({
  args: {},
  handler: async (ctx) => {
    // 0. Clear existing templates and assets to ensure a clean state
    const existingTemplates = await ctx.db.query("systemTemplates").collect();
    for (const t of existingTemplates) await ctx.db.delete(t._id);
    
    const existingAssets = await ctx.db.query("assets").collect();
    for (const a of existingAssets) await ctx.db.delete(a._id);

    // 1. Seed Global Settings
    const settings = [
      {
        key: "custom_fonts",
        value: JSON.stringify(["Inter", "Montserrat", "Poppins", "Playfair Display", "Outfit", "Pacifico", "Dancing Script"])
      },
      {
        key: "template_categories",
        value: JSON.stringify(["Social Media", "Marketing", "Business", "Education", "Personal"])
      },
      {
        key: "asset_categories",
        value: JSON.stringify(["photo", "sticker", "element", "icon", "background"])
      },
      {
        key: "canvas_sizes",
        value: JSON.stringify([
          { id: "insta_post", label: "Instagram Post", w: 1080, h: 1080, icon: "📸" },
          { id: "yt_thumb", label: "YouTube Thumbnail", w: 1280, h: 720, icon: "📺" },
          { id: "presentation", label: "Presentation", w: 1920, h: 1080, icon: "📊" },
          { id: "a4_doc", label: "A4 Document", w: 2480, h: 3508, icon: "📄" },
          { id: "linkedin_banner", label: "LinkedIn Banner", w: 1584, h: 396, icon: "💼" },
        ])
      },
      {
        key: "canvas_palettes",
        value: JSON.stringify([
          { id: "minimal", label: "Minimalist", bg: "#FFFFFF", text: "#000000", accent: "#71717a" },
          { id: "vibrant", label: "Vibrant", bg: "#7c3aed", text: "#FFFFFF", accent: "#f43f5e" },
          { id: "corporate", label: "Corporate", bg: "#1e293b", text: "#FFFFFF", accent: "#3b82f6" },
          { id: "pastel", label: "Soft Pastel", bg: "#fdf4ff", text: "#3b0764", accent: "#d8b4fe" },
          { id: "modern_dark", label: "Midnight", bg: "#020617", text: "#f8fafc", accent: "#38bdf8" },
        ])
      }
    ];

    for (const s of settings) {
      const existing = await ctx.db
        .query("systemSettings")
        .withIndex("by_key", (q) => q.eq("key", s.key))
        .first();
      if (existing) {
        await ctx.db.patch(existing._id, { value: s.value });
      } else {
        await ctx.db.insert("systemSettings", s);
      }
    }

    // 2. Seed Templates (25 Total)
    const templateData = [
      // SOCIAL MEDIA
      { title: "We're Hiring - Graphic Designer", type: "canvas", content: createHiringPremiumJson("Graphic Designer", "creative@notox.ai"), icon: "🎨", category: "Social Media", isFeatured: true },
      { title: "Facebook Event Banner", type: "canvas", content: createDrawingJson("Tech Connect 2024", "The ultimate networking event for makers.", "#4f46e5", "#818cf8"), icon: "📅", category: "Social Media" },
      { title: "Content Strategy Board", type: "board", content: createBoardJson(5), icon: "🧩", category: "Social Media" },
      { title: "Twitter Thread Draft", type: "notion", content: notionTemplates.find(t => t.id === "content-calendar")?.content || "", icon: "🐦", category: "Social Media" },
      { title: "Summer Sale Story", type: "canvas", content: createDrawingJson("SUMMER VIBES", "Unlock exclusive rewards this month.", "#f43f5e", "#fb7185"), icon: "☀️", category: "Social Media" },

      // MARKETING
      { title: "Brand New Launch", type: "canvas", content: createDrawingJson("NOTOX HUB", "Designing the future of collaborative work.", "#0f172a", "#334155"), icon: "🚀", category: "Marketing", isFeatured: true },
      { title: "Product Launch Roadmap", type: "board", content: createBoardJson(4), icon: "🚀", category: "Marketing" },
      { title: "Email Newsletter Layout", type: "canvas", content: createDrawingJson("The Weekly Insight", "Expert tips for modern creative teams.", "#059669", "#10b981"), icon: "📧", category: "Marketing" },
      { title: "Marketing Campaign Tracker", type: "notion", content: notionTemplates.find(t => t.id === "okr-tracker")?.content || "", icon: "📊", category: "Marketing" },
      { title: "Google Ad Campaign", type: "canvas", content: createDrawingJson("SCALE YOUR TEAM", "On-demand creative resources for startups.", "#2563eb", "#3b82f6"), icon: "🔍", category: "Marketing" },

      // BUSINESS
      { title: "Meeting Minutes", type: "notion", content: notionTemplates.find(t => t.id === "meeting-notes")?.content || "", icon: "🤝", category: "Business", isFeatured: true },
      { title: "Project Timeline", type: "board", content: createBoardJson(6), icon: "⏳", category: "Business" },
      { title: "Quarterly Performance", type: "canvas", content: createDrawingJson("Q4 RESULTS", "Breaking down our targets and achievements.", "#111827", "#374151"), icon: "📈", category: "Business" },
      { title: "Business Strategy Plan", type: "board", content: createBoardJson(9), icon: "🏢", category: "Business" },
      { title: "Employee Onboarding Hub", type: "notion", content: notionTemplates.find(t => t.id === "project-plan")?.content || "", icon: "🏁", category: "Business" },

      // EDUCATION
      { title: "We're Hiring - Educator", type: "canvas", content: createHiringPremiumJson("Course Instructor", "academy@notox.ai"), icon: "🎓", category: "Education", isFeatured: true },
      { title: "Concept Mind Map", type: "board", content: createBoardJson(3), icon: "🧠", category: "Education", isFeatured: true },
      { title: "Modern Science Infographic", type: "canvas", content: createDrawingJson("THE FUTURE", "Exploring next-gen spatial computing.", "#7c3aed", "#a78bfa"), icon: "🧪", category: "Education" },
      { title: "Study Group Planner", type: "board", content: createBoardJson(4), icon: "👥", category: "Education" },
      { title: "Research Thesis Template", type: "notion", content: notionTemplates.find(t => t.id === "competitive-analysis")?.content || "", icon: "🎓", category: "Education" },

      // PERSONAL
      { title: "Daily Journal 2024", type: "notion", content: notionTemplates.find(t => t.id === "personal-journal")?.content || "", icon: "📖", category: "Personal", isFeatured: true },
      { title: "Travel Guide: SEOUL", type: "canvas", content: createDrawingJson("VISIT SEOUL", "The ultimate checklist for your next trip.", "#0ea5e9", "#7dd3fc"), icon: "🇰🇷", category: "Personal" },
      { title: "Vision Board 2024", type: "board", content: createBoardJson(5), icon: "🌌", category: "Personal" },
      { title: "Recipe Master Collection", type: "notion", content: notionTemplates.find(t => t.id === "crm-contact")?.content || "", icon: "🍳", category: "Personal" },
      { title: "We're Hiring - Creator", type: "canvas", content: createHiringPremiumJson("Content Creator", "vibe@notox.ai"), icon: "✨", category: "Personal" },
    ];

    for (const t of templateData) {
       await ctx.db.insert("systemTemplates", t);
    }

    // 3. Seed Assets (10 Total - Using reliable Unsplash placeholders for Graphics/Stickers)
    const assets = [
       { name: "3D Sphere Illustration", url: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=400", type: "image", category: "element" },
       { name: "Abstract Shape", url: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=400", type: "image", category: "sticker" },
       { name: "Geometric Pattern", url: "https://images.unsplash.com/photo-1550684303-34e85b9e5900?auto=format&fit=crop&q=80&w=400", type: "image", category: "background" },
       { name: "Neon Icon", url: "https://images.unsplash.com/photo-1516245834210-c4c142787335?auto=format&fit=crop&q=80&w=400", type: "image", category: "icon" },
       { name: "Decorative border", url: "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&q=80&w=400", type: "image", category: "element" },
       { name: "Stock: Desk Setup", url: "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&q=80&w=1000", type: "image", category: "photo" },
       { name: "Stock: Nature Peak", url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=1000", type: "image", category: "photo" },
       { name: "Stock: Minimal Room", url: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&q=80&w=1000", type: "image", category: "photo" },
       { name: "Stock: Coffee Time", url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=1000", type: "image", category: "photo" },
       { name: "Stock: Abstract Architecture", url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1000", type: "image", category: "photo" },
    ];

    for (const a of assets) {
      await ctx.db.insert("assets", a);
    }

    return { success: true, message: "Intelligent seed completed with 25 templates and global settings." };
  },
});

export const seedMiroData = mutation({
  args: {},
  handler: async (ctx) => {
    // 1. Clear existing Miro categories and their shapes
    const existingMiroCats = await ctx.db
      .query("shapeCategories")
      .withIndex("by_app_type", (q) => q.eq("appType", "miro"))
      .collect();
    
    for (const cat of existingMiroCats) {
      const shapes = await ctx.db
        .query("shapes")
        .withIndex("by_category", (q) => q.eq("categoryId", cat._id))
        .collect();
      for (const s of shapes) await ctx.db.delete(s._id);
      await ctx.db.delete(cat._id);
    }

    // 2. Clear existing Miro system templates
    const miroTemplates = await ctx.db
      .query("systemTemplates")
      .withIndex("by_app_type", (q) => q.eq("appType", "miro"))
      .collect();
    for (const t of miroTemplates) await ctx.db.delete(t._id);

    // 3. Define Categories
    const categories = [
      "Basic Shapes", "Flowchart", "Callouts", "My Shapes", "AWS", "UML", 
      "VMware", "Azure", "BPMN", "Salesforce", "Value Stream Mapping", 
      "Data Flow", "Google Cloud", "Cisco", "ERD", "Kubernetes"
    ];

    const catIds: Record<string, Id<"shapeCategories">> = {};
    for (let i = 0; i < categories.length; i++) {
       const id = await ctx.db.insert("shapeCategories", {
         name: categories[i],
         appType: "miro",
         order: i,
       });
       catIds[categories[i]] = id;
    }

    // 4. Seed Basic Shapes
    const basicShapes = [
      { name: "Rectangle", svg: '<rect x="0" y="0" width="100" height="80" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 80 },
      { name: "Circle", svg: '<circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
      { name: "Triangle", svg: '<path d="M 50 5 L 95 95 L 5 95 Z" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
      { name: "Diamond", svg: '<path d="M 50 5 L 95 50 L 50 95 L 5 50 Z" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
      { name: "Post-it", svg: '<rect x="5" y="5" width="90" height="90" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
      { name: "Star", svg: '<path d="M 50 5 L 61 35 L 95 35 L 67 55 L 78 85 L 50 65 L 22 85 L 33 55 L 5 35 L 39 35 Z" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
    ];

    for (const s of basicShapes) {
      await ctx.db.insert("shapes", {
        name: s.name,
        categoryId: catIds["Basic Shapes"],
        svgData: s.svg,
        defaultWidth: s.w,
        defaultHeight: s.h,
      });
    }

    // 5. Seed Flowchart Shapes (Enhanced)
    const flowchartShapes = [
      { name: "Process", svg: '<rect x="5" y="10" width="90" height="60" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 80 },
      { name: "Decision", svg: '<path d="M 50 5 L 95 40 L 50 75 L 5 40 Z" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 80 },
      { name: "Terminator", svg: '<rect x="10" y="20" width="80" height="40" rx="20" ry="20" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 80 },
      { name: "Data", svg: '<path d="M 20 15 L 95 15 L 80 65 L 5 65 Z" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 80 },
      { name: "Document", svg: '<path d="M 10 10 L 90 10 L 90 60 C 70 50 30 70 10 60 Z" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 80 },
      { name: "Delay", svg: '<path d="M 10 15 L 70 15 C 85 15 85 65 70 65 L 10 65 Z" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 80 },
      { name: "Display", svg: '<path d="M 10 40 L 25 15 L 85 15 C 95 15 95 65 85 65 L 25 65 Z" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 80 },
    ];

    for (const s of flowchartShapes) {
      await ctx.db.insert("shapes", {
        name: s.name,
        categoryId: catIds["Flowchart"],
        svgData: s.svg,
        defaultWidth: s.w,
        defaultHeight: s.h,
      });
    }

    // 6. Seed BPMN Shapes
    const bpmnShapes = [
      { name: "Start Event", svg: '<circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
      { name: "End Event", svg: '<circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="5" />', w: 100, h: 100 },
      { name: "Task", svg: '<rect x="10" y="20" width="80" height="60" rx="10" ry="10" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
      { name: "Exclusive Gateway", svg: '<path d="M 50 15 L 85 50 L 50 85 L 15 50 Z" fill="none" stroke="currentColor" stroke-width="2" /><path d="M 35 35 L 65 65 M 65 35 L 35 65" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
      { name: "Parallel Gateway", svg: '<path d="M 50 15 L 85 50 L 50 85 L 15 50 Z" fill="none" stroke="currentColor" stroke-width="2" /><path d="M 50 30 L 50 70 M 30 50 L 70 50" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
    ];

    for (const s of bpmnShapes) {
      await ctx.db.insert("shapes", {
        name: s.name,
        categoryId: catIds["BPMN"],
        svgData: s.svg,
        defaultWidth: s.w,
        defaultHeight: s.h,
      });
    }

    // 7. Seed UML Shapes
    const umlShapes = [
      { name: "Class", svg: '<rect x="5" y="5" width="90" height="90" fill="none" stroke="currentColor" stroke-width="2" /><line x1="5" y1="30" x2="95" y2="30" stroke="currentColor" stroke-width="2" /><line x1="5" y1="65" x2="95" y2="65" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
      { name: "Note", svg: '<path d="M 5 5 L 75 5 L 95 25 L 95 95 L 5 95 Z M 75 5 L 75 25 L 95 25" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
      { name: "Interface", svg: '<circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="2" /><text x="50" y="55" font-size="8" text-anchor="middle" fill="currentColor">«interface»</text>', w: 100, h: 100 },
      { name: "Actor", svg: '<circle cx="50" cy="25" r="15" fill="none" stroke="currentColor" stroke-width="2" /><path d="M 50 40 L 50 75 M 50 50 L 25 45 M 50 50 L 75 45 M 50 75 L 30 95 M 50 75 L 70 95" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
    ];

    for (const s of umlShapes) {
      await ctx.db.insert("shapes", {
        name: s.name,
        categoryId: catIds["UML"],
        svgData: s.svg,
        defaultWidth: s.w,
        defaultHeight: s.h,
      });
    }

    // 8. Seed Data Flow Shapes
    const dataFlowShapes = [
      { name: "Process", svg: '<circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
      { name: "Data Store", svg: '<path d="M 15 15 L 95 15 M 15 85 L 95 85" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
      { name: "External Entity", svg: '<rect x="10" y="20" width="80" height="60" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
    ];

    for (const s of dataFlowShapes) {
      await ctx.db.insert("shapes", {
        name: s.name,
        categoryId: catIds["Data Flow"],
        svgData: s.svg,
        defaultWidth: s.w,
        defaultHeight: s.h,
      });
    }

    // 9. Seed Sample Templates
    const templates = [
      { title: "User Signup Flow", category: "Flowchart", type: "board", icon: "👤" },
      { title: "Inventory Management BPMN", category: "BPMN", type: "board", icon: "📦" },
      { title: "E-commerce System UML", category: "UML", type: "board", icon: "🛒" },
      { title: "Network Architecture Diagram", category: "AWS", type: "board", icon: "🌩️" },
    ];

    for (const t of templates) {
      await ctx.db.insert("systemTemplates", {
        ...t,
        appType: "miro",
        content: createBoardJson(5),
      });
    }

    // 10. Seed Arrows & Connectors
    const arrowCategoryName = "Arrows & Connectors";
    let arrowCatId = catIds[arrowCategoryName];
    
    if (!arrowCatId) {
      arrowCatId = await ctx.db.insert("shapeCategories", { 
        name: arrowCategoryName, 
        appType: "miro", 
        order: categories.length 
      });
    }

    const arrowShapes = [
      { name: "Right Arrow", svg: '<path d="M 5 50 L 95 50 M 75 30 L 95 50 L 75 70" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
      { name: "Left Arrow", svg: '<path d="M 95 50 L 5 50 M 25 30 L 5 50 L 25 70" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
      { name: "Bidirectional Arrow", svg: '<path d="M 5 50 L 95 50 M 25 30 L 5 50 L 25 70 M 75 30 L 95 50 L 75 70" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
      { name: "Bent Arrow", svg: '<path d="M 10 10 L 10 80 L 90 80 M 70 60 L 90 80 L 70 100" fill="none" stroke="currentColor" stroke-width="2" />', w: 100, h: 100 },
    ];

    for (const s of arrowShapes) {
      await ctx.db.insert("shapes", {
        name: s.name,
        categoryId: arrowCatId,
        svgData: s.svg,
        defaultWidth: s.w,
        defaultHeight: s.h,
      });
    }

    return { success: true, message: "Miro full seed completed with all requested categories." };
  },
});
