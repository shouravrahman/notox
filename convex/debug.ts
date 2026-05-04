import { query } from "./_generated/server";

export const debugEnv = query({
  args: {},
  handler: async (ctx) => {
    return {
      CLERK_FRONTEND_API_URL: process.env.CLERK_FRONTEND_API_URL,
      CLERK_DOMAIN: process.env.CLERK_DOMAIN,
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? "SET" : "NOT SET",
    };
  },
});
