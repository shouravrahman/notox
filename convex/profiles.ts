import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

export const upsertProfile = mutation({
  args: {
    username: v.string(),
    bio: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const existingProfile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    // Check if username is taken by someone else
    const usernameOwner = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", args.username.toLowerCase()))
      .unique();

    if (usernameOwner && usernameOwner.userId !== userId) {
      throw new Error("Username already taken");
    }

    if (existingProfile) {
      return await ctx.db.patch(existingProfile._id, {
        username: args.username.toLowerCase().trim(),
        bio: args.bio,
        avatarUrl: args.avatarUrl,
      });
    }

    return await ctx.db.insert("profiles", {
      userId,
      username: args.username.toLowerCase().trim(),
      bio: args.bio,
      avatarUrl: args.avatarUrl,
    });
  },
});

export const getProfileByUserId = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      return null;
    }

    const userId = identity.subject;

    return await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
  },
});

export const getByUsername = query({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", args.username.toLowerCase()))
      .unique();

    if (!profile) {
      return null;
    }

    const publishedDocuments = await ctx.db
      .query("documents")
      .withIndex("by_user", (q) => q.eq("userId", profile.userId))
      .filter((q) => 
        q.and(
          q.eq(q.field("isPublished"), true),
          q.eq(q.field("isArchived"), false)
        )
      )
      .order("desc")
      .collect();

    return {
      profile,
      documents: publishedDocuments,
    };
  },
});

export const checkUsername = query({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", args.username.toLowerCase()))
      .unique();

    return !profile;
  },
});
