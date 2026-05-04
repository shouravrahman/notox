import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  documents: defineTable({
    title: v.string(),
    userId: v.string(),
    isArchived: v.boolean(),
    parentDocument: v.optional(v.id("documents")),
    content: v.optional(v.string()),
    coverImage: v.optional(v.string()),
    icon: v.optional(v.string()),
    isPublished: v.boolean(),
    type: v.optional(v.string()),
    isBoard: v.optional(v.boolean()),
    canvaData: v.optional(v.string()),
    position: v.optional(v.number()),
    fontFamily: v.optional(v.string()),
    isFullWidth: v.optional(v.boolean()),
    templateDraftId: v.optional(v.id("systemTemplates")),
  })
  .index("by_user", ["userId"])
  .index("by_user_parent", ["userId", "parentDocument"])
  .searchIndex("search_title", {
    searchField: "title",
    filterFields: ["userId"],
  }),
  userTemplates: defineTable({
    title: v.string(),
    content: v.string(),
    icon: v.optional(v.string()),
    userId: v.string(),
    type: v.string(),
    thumbnailUrl: v.optional(v.string()),
  })
  .index("by_user", ["userId"]),
  systemTemplates: defineTable({
    title: v.string(),
    type: v.string(), // "notion" | "board" | "canvas"
    content: v.string(),
    icon: v.optional(v.string()),
    category: v.optional(v.string()),
    appType: v.optional(v.string()), // "notion" | "canva" | "miro"
    isFeatured: v.optional(v.boolean()),
    thumbnailUrl: v.optional(v.string()),
  })
  .index("by_type", ["type"])
  .index("by_app_type", ["appType"]),
  
  shapeCategories: defineTable({
    name: v.string(),
    appType: v.string(), // "notion" | "canva" | "miro"
    parentId: v.optional(v.id("shapeCategories")),
    order: v.optional(v.number()),
  })
  .index("by_app_type", ["appType"]),

  shapes: defineTable({
    name: v.string(),
    categoryId: v.id("shapeCategories"),
    svgData: v.string(),
    defaultWidth: v.number(),
    defaultHeight: v.number(),
    order: v.optional(v.number()),
  })
  .index("by_category", ["categoryId"]),

  assets: defineTable({
    name: v.string(),
    url: v.string(),
    type: v.string(), // "svg" | "image"
    category: v.string(),
  })
  .index("by_category", ["category"]),
  systemSettings: defineTable({
    key: v.string(),
    value: v.string(), // JSON string for complexity
  })
  .index("by_key", ["key"]),
  profiles: defineTable({
    userId: v.string(),
    username: v.string(),
    bio: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  })
  .index("by_user", ["userId"])
  .index("by_username", ["username"]),
});
