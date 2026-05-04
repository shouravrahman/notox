# Fullstack Notion Clone: Next.js 13, React, Convex, Tailwind | Full Course 2023

![Copy of Copy of Copy of Fullstack Twitter Clone (6)](https://github.com/AntonioErdeljac/notion-clone-tutorial/assets/23248726/66bcfca3-93bf-4aa4-950d-f98c020e1156)


This is a repository for Fullstack Notion Clone: Next.js 13, React, Convex, Tailwind | Full Course 2023

[VIDEO TUTORIAL](https://www.youtube.com/watch?v=ZbX4Ok9YX94)

Key Features:

- Real-time database  🔗 
- Notion-style editor 📝 
- Light and Dark mode 🌓
- Infinite children documents 🌲
- Trash can & soft delete 🗑️
- Authentication 🔐 
- File upload
- File deletion
- File replacement
- Icons for each document (changes in real-time) 🌠
- Expandable sidebar ➡️🔀⬅️
- Full mobile responsiveness 📱
- Publish your note to the web 🌐
- Fully collapsable sidebar ↕️
- Landing page 🛬
- Cover image of each document 🖼️
- Recover deleted files 🔄📄

### Prerequisites

**Node version 18.x.x**

### Cloning the repository

```shell
git clone https://github.com/AntonioErdeljac/notion-clone-tutorial.git
```

### Install packages

```shell
npm i
```

### Setup .env file

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Then edit `.env` with your actual keys:

```env
# Clerk Authentication (get from dashboard.clerk.com)
# Important: CLERK_DOMAIN must match your Clerk instance subdomain
CLERK_DOMAIN=https://your-subdomain.clerk.accounts.dev
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Convex (get from dashboard.convex.dev)
CONVEX_DEPLOYMENT=dev:team-project
NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud

# EdgeStore (file uploads - get from edgestore.dev)
EDGE_STORE_ACCESS_KEY=...
EDGE_STORE_SECRET_KEY=...
```

**Note:** The `CLERK_DOMAIN` variable is required if your Clerk instance uses a different subdomain than the default. The app will auto-detect from your publishable key, but explicitly setting it avoids issues.

### Troubleshooting Clerk Auth (404 on tokens/convex)

If you see a 404 error when authenticating:

1. **Verify your Clerk domain is correct** in `convex/auth.config.js` or via `CLERK_DOMAIN` env var
2. **Check that you have the Convex integration enabled** in your Clerk dashboard:
   - Go to [dashboard.clerk.com](https://dashboard.clerk.com) → Your workspace → **Integrations** → **Convex**
   - Ensure it's enabled (it adds the `/tokens/convex` endpoint)
3. **Make sure Convex has the same environment variables**:
   - **During development**: Convex automatically loads `.env` when you run `npx convex dev`
   - **For deployed Convex**: Go to [dashboard.convex.dev](https://dashboard.convex.dev/) → your deployment → **Settings** → **Environment Variables** → add them manually
   ```bash
   # View what Convex sees (dev mode only)
   npx convex dev --once
   ```
4. **Restart your dev server** after changing env vars:
   ```bash
   npm run dev
   ```
5. **Clear browser cookies** for your Clerk domain and try again

**Important**: The `CLERK_DOMAIN` variable is what connects Convex to your Clerk instance. Without it, Convex uses the hardcoded fallback (which is wrong for your instance).

### Setup Convex

```shell
npx convex dev

```

### Start the app

```shell
npm run dev
```
