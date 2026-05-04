import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { templates } from "../lib/templates";

// ----------------- USER TEMPLATES -----------------

export const create = mutation({
  args: {
    title: v.string(),
    content: v.string(),
    icon: v.optional(v.string()),
    type: v.string(),
    thumbnailUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    
    return await ctx.db.insert("userTemplates", {
      title: args.title,
      content: args.content,
      icon: args.icon,
      type: args.type,
      thumbnailUrl: args.thumbnailUrl,
      userId: identity.subject,
    });
  }
});

export const get = query({
  args: { type: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    let userTpls = await ctx.db
      .query("userTemplates")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .order("desc")
      .collect();

    if (args.type) {
      userTpls = userTpls.filter((t) => t.type === args.type);
    }
    return userTpls;
  }
});

export const remove = mutation({
  args: { id: v.id("userTemplates") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Not found");
    if (existing.userId !== identity.subject) throw new Error("Unauthorized");

    return await ctx.db.delete(args.id);
  }
});

// ----------------- SYSTEM TEMPLATES -----------------

export const getSystemTemplates = query({
  args: { type: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated"); // Req 8

    if (args.type) {
      const typeStr = args.type;
      return await ctx.db
        .query("systemTemplates")
        .withIndex("by_type", (q) => q.eq("type", typeStr))
        .order("desc")
        .collect();
    }
    
    return await ctx.db.query("systemTemplates").order("desc").collect();
  }
});

export const createSystemTemplate = mutation({
  args: {
    title: v.string(),
    type: v.string(),
    content: v.string(),
    icon: v.optional(v.string()),
    category: v.optional(v.string()),
    thumbnailUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    
    return await ctx.db.insert("systemTemplates", {
      ...args,
      isFeatured: false,
    });
  }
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
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  }
});

export const removeSystemTemplate = mutation({
  args: { id: v.id("systemTemplates") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    await ctx.db.delete(args.id);
  }
});

// ----------------- MIGRATION -----------------

export const seedNotionTemplates = mutation({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    let inserted = 0;
    for (const t of templates) {
      const existing = await ctx.db
        .query("systemTemplates")
        .filter((q) => q.eq(q.field("title"), t.name))
        .first();

      if (!existing) {
        await ctx.db.insert("systemTemplates", {
          title: t.name,
          type: "notion",
          content: t.content,
          icon: t.icon,
          category: "General",
          isFeatured: false,
        });
        inserted++;
      }
    }
    return `Seeded ${inserted} notion templates.`;
  }
});
