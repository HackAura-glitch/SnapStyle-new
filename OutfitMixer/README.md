# OutfitMixer

**Your wardrobe. Your style. Endless combinations.**

OutfitMixer is a React + TypeScript wardrobe and outfit-planning application designed around a fashion-editorial, collage-first interface.

## Current build status

This ZIP is a **working foundation / Phase 1 starter**, not a claim that every feature in the 30-section master specification is finished.

Included now:
- Responsive six-section navigation and editorial design system.
- Wardrobe upload UI with immediate preview.
- Wardrobe grid and collage layouts.
- Search, category filters and favourites.
- Edit, availability status and delete flows.
- Local outfit-combination engine using actual saved wardrobe item records.
- Outfit saving and Discover Aesthetics starter screens.
- Weekly planner interface.
- Supabase client wiring and email/password authentication.
- SQL schema with Row Level Security and private image bucket policies.
- Secure Edge Function scaffold for AI/background-removal integration.
- Demo mode so the interface can be explored before connecting Supabase.

Not yet complete:
- Actual AI vision classification and automatic background removal.
- Full persistence of every module (planner, preferences, wishlist, analytics).
- Weather API and travel packing assistant.
- Duplicate-image detection and advanced recommendation history.
- Production account deletion workflow and end-to-end testing.

## Requirements

- Node.js 20 or newer
- npm
- A Supabase project for cloud accounts and persistent storage (optional for local preview)

## Run locally

1. Extract the ZIP.
2. Open the `OutfitMixer` folder in VS Code.
3. Open the integrated terminal.
4. Run:

   ```bash
   npm install
   cp .env.example .env
   npm run dev
   ```

5. Open the local URL printed by Vite (usually `http://localhost:5173`).

Without Supabase environment variables, the app runs in preview mode. Preview data is in memory and is not permanent.

## Connect Supabase

1. Create a Supabase project.
2. In the Supabase SQL Editor, run `supabase/migrations/0001_initial_schema.sql`.
3. Copy the project URL and anon/public key into `.env`:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```

4. Restart the Vite dev server.
5. Enable email authentication in Supabase Auth.
6. Confirm that the `wardrobe-images` private storage bucket and policies exist (the migration creates them).

The anon key is intended for browser use only when Row Level Security is correctly configured. Never put a Supabase service-role key in this app.

## AI and background removal

The Edge Function scaffold is at `supabase/functions/process-clothing/`.

Provider credentials must be stored as Supabase Edge Function secrets, not in `.env` or frontend code. Example:

```bash
supabase secrets set OPENAI_API_KEY=your_key
supabase secrets set REMOVEBG_API_KEY=your_key
supabase functions deploy process-clothing
```

The current Edge Function deliberately does **not** claim that processing works just because keys exist. Provider adapters and real image upload/download handling still need implementation and testing before enabling automatic processing.

For a no-per-image-credit direction, a self-hosted open-source background-removal model can be evaluated later. It still needs compute/hosting resources; it is not automatically free at scale.

## Build

```bash
npm run typecheck
npm run build
```

## Security notes

- Wardrobe storage is private.
- Storage paths begin with the authenticated user's UUID.
- RLS policies restrict rows to their owner.
- Never share API keys in screenshots or chat.
- Add rate limits and provider usage limits before making a public deployment.
