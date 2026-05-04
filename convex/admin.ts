import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

import { ADMIN_EMAILS } from "../config/admin";

const checkAdmin = async (ctx: any) => {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Unauthorized");
  if (!ADMIN_EMAILS.includes(identity.email!)) {
    throw new Error("Unauthorized: You are not an admin");
  }
  return identity;
};

// ─── Promote any existing document to a global system template ───────────────
export const promoteDocumentToTemplate = mutation({
  args: {
    documentId: v.id("documents"),
    title: v.optional(v.string()),
    icon: v.optional(v.string()),
    category: v.optional(v.string()),
    isFeatured: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await checkAdmin(ctx);

    const doc = await ctx.db.get(args.documentId);
    if (!doc) throw new Error("Document not found");

    // Determine template type from document properties
    let type: string;
    let content: string;

    if (doc.isBoard) {
      // Whiteboard — not yet supported via this path (handled by whiteboard export)
      throw new Error("Use the Whiteboard export flow for board templates");
    } else if ((doc as any).canvaData) {
      type = "canvas";
      content = (doc as any).canvaData as string;
    } else {
      type = "notion";
      content = doc.content ?? "";
    }

    return await ctx.db.insert("systemTemplates", {
      title: args.title ?? doc.title,
      icon: args.icon ?? doc.icon ?? "📄",
      type,
      content,
      category: args.category,
      isFeatured: args.isFeatured ?? false,
    });
  },
});

// ─── Promote a whiteboard's current layer snapshot to a board template ────────
export const promoteWhiteboardTemplate = mutation({
  args: {
    title: v.string(),
    icon: v.optional(v.string()),
    layersJson: v.string(), // JSON.stringify of the layers & layerIds snapshot
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await checkAdmin(ctx);
    return await ctx.db.insert("systemTemplates", {
      title: args.title,
      icon: args.icon ?? "🗂️",
      type: "board",
      content: args.layersJson,
      category: args.category,
    });
  },
});

// ─── Apply a board template — wipe current layers, insert fresh ones ──────────
export const applyBoardTemplate = mutation({
  args: { templateId: v.id("systemTemplates") },
  handler: async (ctx, args) => {
    const template = await ctx.db.get(args.templateId);
    if (!template || template.type !== "board") throw new Error("Invalid board template");
    // Return the raw JSON for the client to apply via Liveblocks storage
    return template.content;
  },
});

export const createSystemTemplate = mutation({
  args: {
    title: v.string(),
    type: v.string(),
    content: v.string(),
    icon: v.optional(v.string()),
    category: v.optional(v.string()),
    isFeatured: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await checkAdmin(ctx);
    
    return await ctx.db.insert("systemTemplates", args);
  },
});

export const removeSystemTemplate = mutation({
  args: { id: v.id("systemTemplates") },
  handler: async (ctx, args) => {
    await checkAdmin(ctx);
    await ctx.db.delete(args.id);
  },
});

export const updateSystemTemplate = mutation({
  args: {
    id: v.id("systemTemplates"),
    title: v.optional(v.string()),
    category: v.optional(v.string()),
    isFeatured: v.optional(v.boolean()),
    thumbnailUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await checkAdmin(ctx);
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  }
});

export const getSystemTemplates = query({
  args: { type: v.optional(v.string()), appType: v.optional(v.string()) },
  handler: async (ctx, args) => {
    let templates;
    if (args.type) {
      templates = await ctx.db
        .query("systemTemplates")
        .withIndex("by_type", (q) => q.eq("type", args.type as string))
        .collect();
    } else {
      templates = await ctx.db.query("systemTemplates").collect();
    }
    // Further filter by appType if provided
    if (args.appType) {
      templates = templates.filter(t => (t as any).appType === args.appType);
    }
    return templates;
  },
});

// ─── Edit an existing system template by creating a Draft Document ────────────
export const createDraftFromTemplate = mutation({
  args: { templateId: v.id("systemTemplates") },
  handler: async (ctx, args) => {
    const identity = await checkAdmin(ctx);
    const template = await ctx.db.get(args.templateId);
    if (!template) throw new Error("Template not found");
    
    // Create a proxy document for editing
    const docId = await ctx.db.insert("documents", {
      title: `[Draft] ${template.title}`,
      userId: identity.subject, // Assign to the admin
      isArchived: false,
      isPublished: false,
      icon: template.icon,
      type: template.type === "canvas" ? "canvas" : undefined,
      isBoard: template.type === "board" ? true : undefined,
      content: template.type !== "canvas" ? template.content : undefined,
      canvaData: template.type === "canvas" ? template.content : undefined,
      templateDraftId: template._id,
    });

    return docId;
  },
});

// ─── Publish a modified Draft Document back over the System Template ──────────
export const updateSystemTemplateFromDraft = mutation({
  args: { 
    documentId: v.id("documents"),
    layersJson: v.optional(v.string()), // Used for whiteboards which store state in Liveblocks
  },
  handler: async (ctx, args) => {
    await checkAdmin(ctx);
    const doc = await ctx.db.get(args.documentId);
    if (!doc || !doc.templateDraftId) {
      throw new Error("Invalid draft document");
    }

    let contentToUpdate: string = "";
    if (doc.isBoard) {
      if (!args.layersJson) throw new Error("Missing layers for board template");
      contentToUpdate = args.layersJson;
    } else if (doc.type === "canvas") {
      contentToUpdate = (doc as any).canvaData || "";
    } else {
      contentToUpdate = doc.content || "";
    }

    // Update the system template
    await ctx.db.patch(doc.templateDraftId, {
      content: contentToUpdate,
    });

    // Clean up the draft document so it doesn't clutter the workspace
    await ctx.db.delete(doc._id);
  },
});

export const createAsset = mutation({
  args: {
    name: v.string(),
    url: v.string(),
    type: v.string(),
    category: v.string(),
  },
  handler: async (ctx, args) => {
    await checkAdmin(ctx);
    return await ctx.db.insert("assets", args);
  },
});

export const getAssets = query({
  args: { category: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (args.category) {
      return await ctx.db
        .query("assets")
        .withIndex("by_category", (q) => q.eq("category", args.category as string))
        .collect();
    }
    return await ctx.db.query("assets").collect();
  },
});

export const removeAsset = mutation({
  args: { id: v.id("assets") },
  handler: async (ctx, args) => {
    await checkAdmin(ctx);
    await ctx.db.delete(args.id);
  },
});

// ─── System Settings (key-value store for global config) ─────────────────────

export const getSystemSetting = query({
  args: { key: v.string() },
  handler: async (ctx, args) => {
    const setting = await ctx.db
      .query("systemSettings")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .first();
    return setting ? JSON.parse(setting.value) : null;
  },
});

export const setSystemSetting = mutation({
  args: { key: v.string(), value: v.string() },
  handler: async (ctx, args) => {
    await checkAdmin(ctx);
    const existing = await ctx.db
      .query("systemSettings")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, { value: args.value });
    } else {
      await ctx.db.insert("systemSettings", { key: args.key, value: args.value });
    }
  },
});
