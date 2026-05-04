import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Id } from "./_generated/dataModel";

// Queries
export const getCategories = query({
  args: { appType: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (args.appType) {
      return await ctx.db
        .query("shapeCategories")
        .withIndex("by_app_type", (q) => q.eq("appType", args.appType!))
        .collect();
    }
    return await ctx.db.query("shapeCategories").collect();
  },
});

export const getShapes = query({
  args: { categoryId: v.id("shapeCategories") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("shapes")
      .withIndex("by_category", (q) => q.eq("categoryId", args.categoryId))
      .collect();
  },
});

// Mutations
export const createCategory = mutation({
  args: { 
    name: v.string(), 
    appType: v.string(),
    parentId: v.optional(v.id("shapeCategories")),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("shapeCategories", {
      name: args.name,
      appType: args.appType,
      parentId: args.parentId,
      order: args.order,
    });
  },
});

export const updateCategory = mutation({
  args: { 
    id: v.id("shapeCategories"),
    name: v.optional(v.string()), 
    order: v.optional(v.number()),
    parentId: v.optional(v.id("shapeCategories")),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

export const deleteCategory = mutation({
  args: { id: v.id("shapeCategories") },
  handler: async (ctx, args) => {
    const shapes = await ctx.db
      .query("shapes")
      .withIndex("by_category", (q) => q.eq("categoryId", args.id))
      .collect();
    
    for (const shape of shapes) {
      await ctx.db.delete(shape._id);
    }
    
    await ctx.db.delete(args.id);
  },
});

export const createShape = mutation({
  args: {
    name: v.string(),
    categoryId: v.id("shapeCategories"),
    svgData: v.string(),
    defaultWidth: v.number(),
    defaultHeight: v.number(),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("shapes", args);
  },
});

export const updateShape = mutation({
  args: {
    id: v.id("shapes"),
    name: v.optional(v.string()),
    svgData: v.optional(v.string()),
    defaultWidth: v.optional(v.number()),
    defaultHeight: v.optional(v.number()),
    order: v.optional(v.number()),
    categoryId: v.optional(v.id("shapeCategories")),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

export const deleteShape = mutation({
  args: { id: v.id("shapes") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
export const deduplicateMiroCategories = mutation({
  args: {},
  handler: async (ctx) => {
    const categories = await ctx.db
      .query("shapeCategories")
      .withIndex("by_app_type", (q) => q.eq("appType", "miro"))
      .collect();
    
    const seen = new Map<string, Id<"shapeCategories">>();
    for (const cat of categories) {
      if (seen.has(cat.name)) {
        const originalId = seen.get(cat.name)!;
        // Move all shapes from duplicate to original
        const shapes = await ctx.db
          .query("shapes")
          .withIndex("by_category", (q) => q.eq("categoryId", cat._id))
          .collect();
        
        for (const shape of shapes) {
          await ctx.db.patch(shape._id, { categoryId: originalId });
        }
        
        // Delete the duplicate category
        await ctx.db.delete(cat._id);
      } else {
        seen.set(cat.name, cat._id);
      }
    }
  },
});
