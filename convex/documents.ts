import { v } from "convex/values";

import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

export const archive = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const existingDocument = await ctx.db.get(args.id);

    if (!existingDocument) {
      throw new Error("Not found");
    }

    if (existingDocument.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const recursiveArchive = async (documentId: Id<"documents">) => {
      const children = await ctx.db
        .query("documents")
        .withIndex("by_user_parent", (q) => (
          q
            .eq("userId", userId)
            .eq("parentDocument", documentId)
        ))
        .collect();

      for (const child of children) {
        await ctx.db.patch(child._id, {
          isArchived: true,
        });

        await recursiveArchive(child._id);
      }
    }

    const document = await ctx.db.patch(args.id, {
      isArchived: true,
    });

    recursiveArchive(args.id);

    return document;
  }
})

export const getSidebar = query({
  args: {
    parentDocument: v.optional(v.id("documents"))
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const documents = await ctx.db
      .query("documents")
      .withIndex("by_user_parent", (q) =>
        q
          .eq("userId", userId)
          .eq("parentDocument", args.parentDocument)
      )
      .filter((q) =>
        q.eq(q.field("isArchived"), false)
      )
      .order("asc")
      .collect();

    // Sort by position if available, else by creation time
    return documents.sort((a, b) => {
      if (a.position !== undefined && b.position !== undefined) {
        return a.position - b.position;
      }
      return 0;
    });

    return documents;
  },
});

export const getCollection = query({
  args: {
    type: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    let query = ctx.db
      .query("documents")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("isArchived"), false));

    if (args.type) {
      query = query.filter((q) => q.eq(q.field("type"), args.type));
    }

    const documents = await query.order("desc").collect();

    return documents;
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    content: v.optional(v.string()),
    icon: v.optional(v.string()),
    parentDocument: v.optional(v.id("documents")),
    type: v.optional(v.string()), // "text" | "board" | "canvas"
    canvaData: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const document = await ctx.db.insert("documents", {
      title: args.title,
      content: args.content,
      icon: args.icon,
      parentDocument: args.parentDocument,
      type: args.type || "text",
      isBoard: args.type === "board",
      userId,
      isArchived: false,
      isPublished: false,
      position: 0,
    });

    return document;
  }
});

export const duplicate = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const existingDocument = await ctx.db.get(args.id);

    if (!existingDocument) {
      throw new Error("Not found");
    }

    // Allow duplication if owner OR if published
    if (existingDocument.userId !== userId && !existingDocument.isPublished) {
      throw new Error("Unauthorized");
    }

    const document = await ctx.db.insert("documents", {
      title: existingDocument.userId === userId ? `${existingDocument.title} (Copy)` : `${existingDocument.title} (Remix)`,
      parentDocument: undefined, // Remixes should probably go to root
      userId,
      isArchived: false,
      isPublished: false,
      content: existingDocument.content,
      coverImage: existingDocument.coverImage,
      icon: existingDocument.icon,
      type: existingDocument.type,
      canvaData: existingDocument.canvaData,
      isBoard: existingDocument.isBoard,
    });

    return document;
  }
});

export const autoGenerateCanvas = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const existingDocument = await ctx.db.get(args.id);

    if (!existingDocument) {
      throw new Error("Not found");
    }

    if (existingDocument.userId !== userId) {
      throw new Error("Unauthorized");
    }

    // Basic logic to convert BlockNote content to Fabric.js JSON
    let textElements: any[] = [];
    let titleText = existingDocument.title;

    try {
      if (existingDocument.content) {
        const content = JSON.parse(existingDocument.content);
        // Extract text from the first few blocks
        const blocks = Array.isArray(content) ? content : [];
        textElements = blocks
          .filter((b: any) => b.type === "paragraph" || b.type === "heading")
          .slice(0, 5) // Limit to first 5 blocks for the design
          .map((b: any, index: number) => ({
            type: "textbox",
            version: "7.3.1",
            originX: "center",
            originY: "center",
            left: 450,
            top: 250 + (index * 60),
            width: 600,
            height: 50,
            fill: "#3F3F3F",
            text: b.content?.[0]?.text || "",
            fontSize: 24,
            fontFamily: "Arial",
            textAlign: "center",
          }));
      }
    } catch (e) {
      console.error("Failed to parse content for auto-generate", e);
    }

    const titleElement = {
      type: "textbox",
      version: "7.3.1",
      originX: "center",
      originY: "center",
      left: 450,
      top: 150,
      width: 700,
      height: 80,
      fill: "#000000",
      text: titleText,
      fontSize: 48,
      fontWeight: "bold",
      fontFamily: "Arial",
      textAlign: "center",
    };

    const fabricJson = {
      version: "7.3.1",
      objects: [
        {
          type: "rect",
          version: "7.3.1",
          originX: "center",
          originY: "center",
          left: 450,
          top: 450,
          width: 900,
          height: 900,
          fill: "white",
          stroke: null,
          strokeWidth: 1,
          name: "clip",
          selectable: false,
          hasControls: false,
        },
        titleElement,
        ...textElements
      ]
    };

    const document = await ctx.db.patch(args.id, {
      canvaData: JSON.stringify(fabricJson),
      type: "canvas",
      isBoard: false,
    });

    return document;
  }
});

export const getTrash = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const documents = await ctx.db
      .query("documents")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.eq(q.field("isArchived"), true),
      )
      .order("desc")
      .collect();

    return documents;
  }
});

export const restore = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const existingDocument = await ctx.db.get(args.id);

    if (!existingDocument) {
      throw new Error("Not found");
    }

    if (existingDocument.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const recursiveRestore = async (documentId: Id<"documents">) => {
      const children = await ctx.db
        .query("documents")
        .withIndex("by_user_parent", (q) => (
          q
            .eq("userId", userId)
            .eq("parentDocument", documentId)
        ))
        .collect();

      for (const child of children) {
        await ctx.db.patch(child._id, {
          isArchived: false,
        });

        await recursiveRestore(child._id);
      }
    }

    const options: Partial<Doc<"documents">> = {
      isArchived: false,
    };

    if (existingDocument.parentDocument) {
      const parent = await ctx.db.get(existingDocument.parentDocument);
      if (parent?.isArchived) {
        options.parentDocument = undefined;
      }
    }

    const document = await ctx.db.patch(args.id, options);

    recursiveRestore(args.id);

    return document;
  }
});

export const remove = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const existingDocument = await ctx.db.get(args.id);

    if (!existingDocument) {
      throw new Error("Not found");
    }

    if (existingDocument.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const document = await ctx.db.delete(args.id);

    return document;
  }
});

export const getSearch = query({
  args: {
    search: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    if (args.search) {
      const documents = await ctx.db
        .query("documents")
        .withSearchIndex("search_title", (q) =>
          q.search("title", args.search!)
           .eq("userId", userId)
        )
        .filter((q) => q.eq(q.field("isArchived"), false))
        .take(50); // limit search results naturally
      return documents;
    }

    const documents = await ctx.db
      .query("documents")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.eq(q.field("isArchived"), false),
      )
      .order("desc")
      // Naturally limit empty search queries to recent 20 rather than ALL docs
      .take(20)

    return documents;
  }
});

export const getById = query({
  args: { documentId: v.id("documents") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    const document = await ctx.db.get(args.documentId);

    if (!document) {
      throw new Error("Not found");
    }

    if (document.isPublished && !document.isArchived) {
      return document;
    }

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    if (document.userId !== userId) {
      throw new Error("Unauthorized");
    }

    return document;
  }
});

export const getByIdInternal = query({
  args: { 
    documentId: v.id("documents"),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const document = await ctx.db.get(args.documentId);

    if (!document) {
      return null;
    }

    if (document.userId !== args.userId) {
      return null;
    }

    return document;
  }
});

export const update = mutation({
  args: {
    id: v.id("documents"),
    title: v.optional(v.string()),
    content: v.optional(v.string()),
    coverImage: v.optional(v.string()),
    icon: v.optional(v.string()),
    isPublished: v.optional(v.boolean()),
    type: v.optional(v.string()),
    isBoard: v.optional(v.boolean()),
    canvaData: v.optional(v.string()),
    parentDocument: v.optional(v.id("documents")),
    position: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Unauthenticated");
    }

    const userId = identity.subject;

    const { id, ...rest } = args;

    const existingDocument = await ctx.db.get(args.id);

    if (!existingDocument) {
      throw new Error("Not found");
    }

    if (existingDocument.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const document = await ctx.db.patch(args.id, {
      ...rest,
      ...(args.type ? { isBoard: args.type === "board" } : {}),
      ...(args.isBoard !== undefined ? { type: args.isBoard ? "board" : "text" } : {}),
    });

    return document;
  },
});

export const reorder = mutation({
  args: {
    id: v.id("documents"),
    destinationParentDocument: v.optional(v.id("documents")),
    destinationPosition: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Unauthenticated");
    }

    const userId = identity.subject;

    const existingDocument = await ctx.db.get(args.id);

    if (!existingDocument) {
      throw new Error("Not found");
    }

    if (existingDocument.userId !== userId) {
      throw new Error("Unauthorized");
    }

    // Get all siblings in the destination
    const siblings = await ctx.db
      .query("documents")
      .withIndex("by_user_parent", (q) =>
        q
          .eq("userId", userId)
          .eq("parentDocument", args.destinationParentDocument)
      )
      .filter((q) => q.eq(q.field("isArchived"), false))
      .collect();

    // If we're moving the item, we might need to adjust positions of others
    // But for now, we'll just set the new position and parent
    await ctx.db.patch(args.id, {
      parentDocument: args.destinationParentDocument,
      position: args.destinationPosition,
    });

    return true;
  },
});

export const removeIcon = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Unauthenticated");
    }

    const userId = identity.subject;

    const existingDocument = await ctx.db.get(args.id);

    if (!existingDocument) {
      throw new Error("Not found");
    }

    if (existingDocument.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const document = await ctx.db.patch(args.id, {
      icon: undefined
    });

    return document;
  }
});

export const removeCoverImage = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Unauthenticated");
    }

    const userId = identity.subject;

    const existingDocument = await ctx.db.get(args.id);

    if (!existingDocument) {
      throw new Error("Not found");
    }

    if (existingDocument.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const document = await ctx.db.patch(args.id, {
      coverImage: undefined,
    });

    return document;
  }
});
